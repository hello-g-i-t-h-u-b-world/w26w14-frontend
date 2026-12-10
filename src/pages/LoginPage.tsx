import { Link, useLocation, useNavigate } from "react-router";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AuthForm } from "@/components/AuthForm";
import { getErrorMessage } from "@/api/client";
import { useLogin } from "@/hooks/useAuth";

export default function LoginPage() {
  const login = useLogin();
  const navigate = useNavigate();
  const location = useLocation();
  const state = location.state as { from?: string; signedUp?: boolean } | null;

  return (
    <AuthForm
      title="로그인"
      description="이메일과 비밀번호로 로그인하세요."
      submitLabel="로그인"
      pending={login.isPending}
      serverError={login.isError ? getErrorMessage(login.error) : null}
      notice={
        state?.signedUp && (
          <Alert>
            <AlertDescription>
              가입이 완료되었습니다. 이메일 인증이 필요한 경우 메일을 확인한 뒤 로그인해 주세요.
            </AlertDescription>
          </Alert>
        )
      }
      footer={
        <>
          계정이 없으신가요?{" "}
          <Link to="/signup" className="font-medium text-foreground underline underline-offset-4">
            회원가입
          </Link>
        </>
      }
      onSubmit={(values) =>
        login.mutate(values, {
          onSuccess: () => navigate(state?.from ?? "/games", { replace: true }),
        })
      }
    />
  );
}
