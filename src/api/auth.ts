import { api } from "./client";
import type { AuthRequest, TokenResponse } from "@/types/api";

export const authApi = {
  signup: (body: AuthRequest) =>
    api.post<Record<string, unknown>>("/api/v1/auth/signup", body).then((r) => r.data),

  login: (body: AuthRequest) =>
    api.post<TokenResponse>("/api/v1/auth/login", body).then((r) => r.data),

  logout: () => api.post<void>("/api/v1/auth/logout").then(() => undefined),
};
