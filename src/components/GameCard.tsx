import { Link } from "react-router";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { GameImage } from "@/components/GameImage";
import type { Game } from "@/types/api";

export function GameCard({ game }: { game: Game }) {
  return (
    <Link to={`/games/${game.id}`} className="group block rounded-xl focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-ring/50">
      <Card className="h-full gap-0 overflow-hidden py-0 transition-shadow group-hover:shadow-lg">
        <AspectRatio ratio={16 / 9} className="overflow-hidden">
          <GameImage
            src={game.image}
            alt={game.name}
            className="transition-transform duration-300 group-hover:scale-105"
          />
        </AspectRatio>
        <CardContent className="flex flex-col gap-2 p-4">
          <h3 className="truncate font-semibold">{game.name}</h3>
          <Badge variant="secondary" className="w-fit">{game.genre}</Badge>
        </CardContent>
      </Card>
    </Link>
  );
}
