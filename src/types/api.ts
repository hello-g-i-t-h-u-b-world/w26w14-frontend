export interface AuthRequest {
  email: string;
  password: string;
}

export interface TokenResponse {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  token_type: string;
}

export interface Game {
  id: string;
  createdAt: string;
  userId: string;
  name: string;
  genre: string;
  image: string;
  description: string | null;
}

/** 게임 등록·수정 공통 요청 본문 */
export interface GameInput {
  name: string;
  genre: string;
  image: string;
  description?: string | null;
}

export interface ErrorResponse {
  timestamp: string;
  status: number;
  error: string;
  message: string;
}
