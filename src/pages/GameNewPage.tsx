import { useNavigate } from "react-router";
import { toast } from "sonner";
import { GameForm } from "@/components/GameForm";
import { getErrorMessage } from "@/api/client";
import { useCreateGame } from "@/hooks/useGames";

export default function GameNewPage() {
  const navigate = useNavigate();
  const create = useCreateGame();

  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold">게임 등록</h1>
      <GameForm
        submitLabel="등록"
        pending={create.isPending}
        serverError={create.isError ? getErrorMessage(create.error) : null}
        onCancel={() => navigate(-1)}
        onSubmit={(values) =>
          create.mutate(values, {
            onSuccess: (game) => {
              toast.success("게임을 등록했습니다.");
              navigate(`/games/${game.id}`, { replace: true });
            },
          })
        }
      />
    </div>
  );
}
