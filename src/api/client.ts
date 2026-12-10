import axios, { AxiosError, type InternalAxiosRequestConfig } from "axios";
import { useAuthStore } from "@/stores/authStore";
import type { ErrorResponse, TokenResponse } from "@/types/api";

export const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8080";

/** 인증이 필요한 모든 요청에 쓰는 인스턴스 */
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

/** 토큰 재발급 전용 인스턴스 (인터셉터가 없어 재귀 호출을 막는다) */
const refreshClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
  timeout: 15_000,
});

// ── 요청 인터셉터: Access Token 첨부 ─────────────────────────
api.interceptors.request.use((config) => {
  const token = useAuthStore.getState().accessToken;
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// ── 응답 인터셉터: 401이면 토큰 재발급 후 재시도 ─────────────
type RetryConfig = InternalAxiosRequestConfig & { _retry?: boolean };

/** 동시에 여러 요청이 401을 받아도 재발급은 한 번만 */
let refreshPromise: Promise<string> | null = null;

async function refreshAccessToken(): Promise<string> {
  const { refreshToken, setTokens } = useAuthStore.getState();
  if (!refreshToken) throw new Error("refresh token 없음");

  const { data } = await refreshClient.post<TokenResponse>(
    "/api/v1/auth/refresh",
    { refreshToken },
  );
  setTokens(data);
  return data.access_token;
}

/** 재발급 실패 시 호출되는 콜백 (라우터 이동은 앱에서 주입) */
let onAuthFailure: () => void = () => {};
export function setAuthFailureHandler(handler: () => void) {
  onAuthFailure = handler;
}

api.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const original = error.config as RetryConfig | undefined;
    const isAuthCall = original?.url?.startsWith("/api/v1/auth/");

    if (
      error.response?.status !== 401 ||
      !original ||
      original._retry ||
      isAuthCall
    ) {
      return Promise.reject(error);
    }

    original._retry = true;
    try {
      refreshPromise ??= refreshAccessToken().finally(() => {
        refreshPromise = null;
      });
      const newToken = await refreshPromise;
      original.headers.Authorization = `Bearer ${newToken}`;
      return api(original);
    } catch (refreshError) {
      useAuthStore.getState().clear();
      onAuthFailure();
      return Promise.reject(refreshError);
    }
  },
);

/** 서버 ErrorResponse 등에서 사용자에게 보여줄 메시지를 꺼낸다 */
export function getErrorMessage(error: unknown): string {
  if (axios.isAxiosError<ErrorResponse>(error)) {
    const message = error.response?.data?.message;
    if (message) return message;
    if (!error.response) return "서버에 연결할 수 없습니다. 네트워크를 확인하세요.";
    if (error.response.status >= 500) return "서버 오류가 발생했습니다. 잠시 후 다시 시도하세요.";
  }
  if (error instanceof Error) return error.message;
  return "알 수 없는 오류가 발생했습니다.";
}

export function getErrorStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined;
}
