import { Link, useNavigate } from "react-router";
import { AuthForm } from "@/components/AuthForm";
import { getErrorMessage, getErrorStatus } from "@/api/client";
import { useSignup } from "@/hooks/useAuth";

export default function SignupPage() {
  const signup = useSignup();
  const navigate = useNavigate();

  const errorMessage = signup.isError
    ? getErrorStatus(signup.error) === 422
      ? "이미 가입된 이메일입니다."
      : getErrorMessage(signup.error)
    : null;

  return (
    <AuthForm
      title="회원가입"
      description="이메일과 6자 이상의 비밀번호를 입력하세요."
      submitLabel="가입하기"
      pending={signup.isPending}
      serverError={errorMessage}
      footer={
        <>
          이미 계정이 있으신가요?{" "}
          <Link to="/login" className="font-medium text-foreground underline underline-offset-4">
            로그인
          </Link>
        </>
      }
      onSubmit={(values) =>
        signup.mutate(values, {
          onSuccess: () => navigate("/login", { replace: true, state: { signedUp: true } }),
        })
      }
    />
  );
}
