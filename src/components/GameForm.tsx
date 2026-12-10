import { useState, type FormEvent } from "react";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { GameImage } from "@/components/GameImage";
import type { GameInput } from "@/types/api";

interface Props {
  initial?: GameInput;
  submitLabel: string;
  pending: boolean;
  serverError?: string | null;
  onSubmit: (values: GameInput) => void;
  onCancel: () => void;
}

type Errors = Partial<Record<keyof GameInput, string>>;

const URL_PATTERN = /^https?:\/\/\S+$/i;

function validate(v: GameInput): Errors {
  const e: Errors = {};
  if (!v.name.trim()) e.name = "게임 이름은 필수입니다.";
  if (!v.genre.trim()) e.genre = "장르는 필수입니다.";
  if (!v.image.trim()) e.image = "이미지 URL은 필수입니다.";
  else if (!URL_PATTERN.test(v.image.trim())) e.image = "http:// 또는 https://로 시작하는 URL을 입력하세요.";
  return e;
}

export function GameForm({ initial, submitLabel, pending, serverError, onSubmit, onCancel }: Props) {
  const [values, setValues] = useState<GameInput>({
    name: initial?.name ?? "",
    genre: initial?.genre ?? "",
    image: initial?.image ?? "",
    description: initial?.description ?? "",
  });
  const [errors, setErrors] = useState<Errors>({});

  const set = (key: keyof GameInput) => (value: string) =>
    setValues((prev) => ({ ...prev, [key]: value }));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length > 0) return;
    const description = values.description?.trim();
    onSubmit({
      name: values.name.trim(),
      genre: values.genre.trim(),
      image: values.image.trim(),
      description: description ? description : null,
    });
  };

  const previewUrl = URL_PATTERN.test(values.image.trim()) ? values.image.trim() : "";

  return (
    <form onSubmit={handleSubmit} noValidate className="grid gap-6 md:grid-cols-2">
      <div className="flex flex-col gap-5">
        {serverError && (
          <Alert variant="destructive">
            <AlertDescription>{serverError}</AlertDescription>
          </Alert>
        )}
        <Field id="name" label="게임 이름" error={errors.name}>
          <Input id="name" value={values.name} placeholder="오버워치" aria-invalid={!!errors.name}
            onChange={(e) => set("name")(e.target.value)} />
        </Field>
        <Field id="genre" label="장르" error={errors.genre}>
          <Input id="genre" value={values.genre} placeholder="FPS" aria-invalid={!!errors.genre}
            onChange={(e) => set("genre")(e.target.value)} />
        </Field>
        <Field id="image" label="이미지 URL" error={errors.image}>
          <Input id="image" type="url" value={values.image} placeholder="https://example.com/image.jpg"
            aria-invalid={!!errors.image} onChange={(e) => set("image")(e.target.value)} />
        </Field>
        <Field id="description" label="설명 (선택)">
          <Textarea id="description" rows={5} value={values.description ?? ""}
            placeholder="게임에 대한 간단한 설명" onChange={(e) => set("description")(e.target.value)} />
        </Field>
        <div className="flex gap-2">
          <Button type="submit" size="lg" disabled={pending}>
            {pending ? "저장 중..." : submitLabel}
          </Button>
          <Button type="button" size="lg" variant="outline" onClick={onCancel} disabled={pending}>
            취소
          </Button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-sm font-medium">이미지 미리보기</span>
        <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-xl border">
          {previewUrl ? (
            <GameImage src={previewUrl} alt={values.name || "미리보기"} />
          ) : (
            <div className="flex size-full items-center justify-center bg-muted text-sm text-muted-foreground">
              이미지 URL을 입력하면 미리보기가 표시됩니다
            </div>
          )}
        </AspectRatio>
      </div>
    </form>
  );
}

function Field({ id, label, error, children }: { id: string; label: string; error?: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label htmlFor={id}>{label}</Label>
      {children}
      {error && <p className="text-sm text-destructive">{error}</p>}
    </div>
  );
}
