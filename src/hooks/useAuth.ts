import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { authApi } from "@/api/auth";
import { useAuthStore } from "@/stores/authStore";
import type { AuthRequest } from "@/types/api";

export function useLogin() {
  const setTokens = useAuthStore((s) => s.setTokens);
  const setEmail = useAuthStore((s) => s.setEmail);
  return useMutation({
    mutationFn: (body: AuthRequest) => authApi.login(body),
    onSuccess: (tokens, body) => {
      setTokens(tokens);
      setEmail(body.email);
    },
  });
}

export function useSignup() {
  return useMutation({
    mutationFn: (body: AuthRequest) => authApi.signup(body),
  });
}

export function useLogout() {
  const qc = useQueryClient();
  const clear = useAuthStore((s) => s.clear);
  const navigate = useNavigate();
  return useMutation({
    mutationFn: () => authApi.logout(),
    onSettled: () => {
      clear();
      qc.clear();
      navigate("/login", { replace: true });
    },
  });
}
