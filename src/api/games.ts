import { api } from "./client";
import type { Game, GameInput } from "@/types/api";

const BASE = "/api/v1/games";

export const gamesApi = {
  getAll: () => api.get<Game[]>(BASE).then((r) => r.data),
  getOne: (id: string) => api.get<Game>(`${BASE}/${id}`).then((r) => r.data),
  create: (body: GameInput) => api.post<Game>(BASE, body).then((r) => r.data),
  update: (id: string, body: GameInput) =>
    api.put<Game>(`${BASE}/${id}`, body).then((r) => r.data),
  remove: (id: string) => api.delete<void>(`${BASE}/${id}`).then(() => undefined),
};
