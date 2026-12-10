import { useState, type FormEvent, type ReactNode } from "react";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import type { AuthRequest } from "@/types/api";

interface Props {
  title: string;
  description: string;
  submitLabel: string;
  pending: boolean;
  serverError?: string | null;
  notice?: ReactNode;
  footer: ReactNode;
  onSubmit: (values: AuthRequest) => void;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function AuthForm({ title, description, submitLabel, pending, serverError, notice, footer, onSubmit }: Props) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found: typeof errors = {};
    if (!email.trim()) found.email = "이메일은 필수입니다.";
    else if (!EMAIL_PATTERN.test(email.trim())) found.email = "올바른 이메일 형식이 아닙니다.";
    if (!password) found.password = "비밀번호는 필수입니다.";
    else if (password.length < 6) found.password = "비밀번호는 6자 이상이어야 합니다.";
    setErrors(found);
    if (Object.keys(found).length === 0) onSubmit({ email: email.trim(), password });
  };

  return (
    <div className="flex justify-center pt-8">
      <Card className="w-full max-w-sm">
        <CardHeader>
          <CardTitle className="text-xl">{title}</CardTitle>
          <CardDescription>{description}</CardDescription>
        </CardHeader>
        <form onSubmit={handleSubmit} noValidate>
          <CardContent className="flex flex-col gap-4">
            {notice}
            {serverError && (
              <Alert variant="destructive">
                <AlertDescription>{serverError}</AlertDescription>
              </Alert>
            )}
            <div className="flex flex-col gap-2">
              <Label htmlFor="email">이메일</Label>
              <Input id="email" type="email" autoComplete="email" value={email}
                aria-invalid={!!errors.email} onChange={(e) => setEmail(e.target.value)} />
              {errors.email && <p className="text-sm text-destructive">{errors.email}</p>}
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="password">비밀번호</Label>
              <Input id="password" type="password" autoComplete="current-password" value={password}
                aria-invalid={!!errors.password} onChange={(e) => setPassword(e.target.value)} />
              {errors.password && <p className="text-sm text-destructive">{errors.password}</p>}
            </div>
          </CardContent>
          <CardFooter className="mt-6 flex flex-col gap-3">
            <Button type="submit" size="lg" className="w-full" disabled={pending}>
              {pending ? "처리 중..." : submitLabel}
            </Button>
            <p className="text-sm text-muted-foreground">{footer}</p>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
