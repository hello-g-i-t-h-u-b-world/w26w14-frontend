import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { gamesApi } from "@/api/games";
import type { GameInput } from "@/types/api";

export const gameKeys = {
  all: ["games"] as const,
  detail: (id: string) => ["games", id] as const,
};

export function useGames() {
  return useQuery({ queryKey: gameKeys.all, queryFn: gamesApi.getAll });
}

export function useGame(id: string) {
  return useQuery({
    queryKey: gameKeys.detail(id),
    queryFn: () => gamesApi.getOne(id),
    enabled: Boolean(id),
  });
}

export function useCreateGame() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: GameInput) => gamesApi.create(body),
    onSuccess: (game) => {
      qc.setQueryData(gameKeys.detail(game.id), game);
      return qc.invalidateQueries({ queryKey: gameKeys.all, exact: true });
    },
  });
}

export function useUpdateGame(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (body: GameInput) => gamesApi.update(id, body),
    onSuccess: (game) => {
      qc.setQueryData(gameKeys.detail(id), game);
      return qc.invalidateQueries({ queryKey: gameKeys.all, exact: true });
    },
  });
}

export function useDeleteGame() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => gamesApi.remove(id),
    // 상세 쿼리는 일부러 지우지 않는다. 상세 화면이 마운트된 채로 지우면 곧바로 404 재조회가 일어나기 때문.
    // 화면을 떠나면 사용하지 않는 캐시는 gcTime 후 자동으로 정리된다.
    onSuccess: () => qc.invalidateQueries({ queryKey: gameKeys.all, exact: true }),
  });
}
