import { useEffect } from "react";
import { Outlet, useNavigate } from "react-router";
import { setAuthFailureHandler } from "@/api/client";
import { Header } from "@/components/Header";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

export function Layout() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  // 토큰 재발급까지 실패하면 로그인 화면으로
  useEffect(() => {
    setAuthFailureHandler(() => {
      qc.clear();
      toast.error("로그인이 만료되었습니다. 다시 로그인해 주세요.");
      navigate("/login", { replace: true });
    });
  }, [navigate, qc]);

  return (
    <div className="min-h-svh bg-background text-foreground">
      <Header />
      <main className="mx-auto max-w-6xl px-4 py-8">
        <Outlet />
      </main>
    </div>
  );
}
