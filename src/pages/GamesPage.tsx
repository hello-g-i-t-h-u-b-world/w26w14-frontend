import { Link } from "react-router";
import { PlusIcon } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/ErrorState";
import { GameCard } from "@/components/GameCard";
import { getErrorMessage } from "@/api/client";
import { useGames } from "@/hooks/useGames";

export default function GamesPage() {
  const { data: games, isPending, isError, error, refetch } = useGames();

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold">내 게임</h1>
          {games && <p className="text-sm text-muted-foreground">총 {games.length}개</p>}
        </div>
        <Link to="/games/new" className={buttonVariants({ size: "lg" })}>
          <PlusIcon />
          게임 등록
        </Link>
      </div>

      {isPending ? (
        <Grid>
          {Array.from({ length: 8 }, (_, i) => (
            <Card key={i} className="gap-0 overflow-hidden py-0">
              <Skeleton className="aspect-video rounded-none" />
              <div className="flex flex-col gap-2 p-4">
                <Skeleton className="h-5 w-2/3" />
                <Skeleton className="h-5 w-16" />
              </div>
            </Card>
          ))}
        </Grid>
      ) : isError ? (
        <ErrorState message={getErrorMessage(error)} onRetry={() => refetch()} />
      ) : games.length === 0 ? (
        <div className="flex flex-col items-center gap-4 rounded-xl border border-dashed py-20 text-center">
          <p className="text-muted-foreground">아직 등록한 게임이 없어요.</p>
          <Link to="/games/new" className={buttonVariants()}>
            첫 게임 등록하기
          </Link>
        </div>
      ) : (
        <Grid>
          {games.map((game) => (
            <GameCard key={game.id} game={game} />
          ))}
        </Grid>
      )}
    </div>
  );
}

function Grid({ children }: { children: React.ReactNode }) {
  return <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{children}</div>;
}
