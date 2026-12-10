import { useNavigate, useParams } from "react-router";
import { toast } from "sonner";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ErrorState";
import { GameForm } from "@/components/GameForm";
import { getErrorMessage, getErrorStatus } from "@/api/client";
import { useGame, useUpdateGame } from "@/hooks/useGames";
import NotFoundPage from "./NotFoundPage";

export default function GameEditPage() {
  const { id = "" } = useParams();
  const navigate = useNavigate();
  const { data: game, isPending, isError, error, refetch } = useGame(id);
  const update = useUpdateGame(id);

  if (isPending) return <Skeleton className="h-96 w-full rounded-xl" />;
  if (isError) {
    const status = getErrorStatus(error);
    if (status === 404 || status === 400) return <NotFoundPage message="게임을 찾을 수 없습니다." />;
    return <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">게임 수정</h1>
      <GameForm
        key={game.id}
        initial={game}
        submitLabel="저장"
        pending={update.isPending}
        serverError={update.isError ? getErrorMessage(update.error) : null}
        onCancel={() => navigate(`/games/${id}`)}
        onSubmit={(values) =>
          update.mutate(values, {
            onSuccess: () => {
              toast.success("게임을 수정했습니다.");
              navigate(`/games/${id}`, { replace: true });
            },
          })
        }
      />
    </div>
  );
}
