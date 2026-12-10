import { Link } from "react-router";
import { buttonVariants } from "@/components/ui/button";

export default function NotFoundPage({ message = "페이지를 찾을 수 없습니다." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center gap-4 py-24 text-center">
      <p className="text-5xl font-bold">404</p>
      <p className="text-muted-foreground">{message}</p>
      <Link to="/games" className={buttonVariants()}>
        목록으로 돌아가기
      </Link>
    </div>
  );
}
