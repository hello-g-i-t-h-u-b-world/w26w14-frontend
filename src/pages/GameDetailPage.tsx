import { Link, useNavigate, useParams } from "react-router";
import { ArrowLeftIcon, PencilIcon, Trash2Icon } from "lucide-react";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ErrorState";
import { GameImage } from "@/components/GameImage";
import { getErrorMessage, getErrorStatus } from "@/api/client";
import { useDeleteGame, useGame } from "@/hooks/useGames";
import NotFoundPage from "./NotFoundPage";

function formatDate(iso: string) {
  const d = new Date(iso);
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())}`;
}

export default function GameDetailPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: game, isPending, isError, error, refetch } = useGame(id);
  const remove = useDeleteGame();

  if (isPending) {
    return (
      <div className="grid gap-8 md:grid-cols-2">
        <Skeleton className="aspect-video rounded-xl" />
        <div className="flex flex-col gap-3">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-5 w-20" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (isError) {
    const status = getErrorStatus(error);
    if (status === 404 || status === 400) return <NotFoundPage message="게임을 찾을 수 없습니다." />;
    return <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />;
  }

  const handleDelete = () =>
    remove.mutate(game.id, {
      onSuccess: () => {
        toast.success("게임을 삭제했습니다.");
        navigate("/games", { replace: true });
      },
      onError: (e) => toast.error(getErrorMessage(e)),
    });

  return (
    <div className="flex flex-col gap-6">
      <Link to="/games" className={buttonVariants({ variant: "ghost", className: "w-fit" })}>
        <ArrowLeftIcon />
        목록으로
      </Link>

      <div className="grid gap-8 md:grid-cols-2">
        <AspectRatio ratio={16 / 9} className="overflow-hidden rounded-xl border">
          <GameImage src={game.image} alt={game.name} />
        </AspectRatio>

        <div className="flex min-w-0 flex-col gap-4">
          <div className="flex flex-col gap-2">
            <h1 className="text-3xl font-bold break-words">{game.name}</h1>
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <Badge variant="secondary">{game.genre}</Badge>
              <span>등록일 {formatDate(game.createdAt)}</span>
            </div>
          </div>

          <p className="whitespace-pre-wrap break-words text-foreground/90">
            {game.description || <span className="text-muted-foreground">설명이 없습니다.</span>}
          </p>

          <div className="mt-auto flex gap-2 pt-4">
            <Link to={`/games/${game.id}/edit`} className={buttonVariants({ variant: "outline", size: "lg" })}>
              <PencilIcon />
              수정
            </Link>
            <AlertDialog>
              <AlertDialogTrigger render={<Button variant="destructive" size="lg" disabled={remove.isPending} />}>
                <Trash2Icon />
                삭제
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle>게임을 삭제할까요?</AlertDialogTitle>
                  <AlertDialogDescription>
                    "{game.name}"을(를) 삭제하면 되돌릴 수 없습니다.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel>취소</AlertDialogCancel>
                  <AlertDialogAction variant="destructive" onClick={handleDelete}>
                    삭제
                  </AlertDialogAction>
                </AlertDialogFooter>
              </AlertDialogContent>
            </AlertDialog>
          </div>
        </div>
      </div>
    </div>
  );
}
