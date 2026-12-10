import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { TokenResponse } from "@/types/api";

interface AuthState {
  accessToken: string | null;
  refreshToken: string | null;
  email: string | null;
  setTokens: (tokens: TokenResponse) => void;
  setEmail: (email: string) => void;
  clear: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      email: null,
      setTokens: (tokens) =>
        set({
          accessToken: tokens.access_token,
          refreshToken: tokens.refresh_token,
        }),
      setEmail: (email) => set({ email }),
      clear: () => set({ accessToken: null, refreshToken: null, email: null }),
    }),
    {
      name: "auth",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

/** 컴포넌트에서 로그인 여부를 구독할 때 사용 */
export const useIsLoggedIn = () => useAuthStore((s) => s.accessToken !== null);
