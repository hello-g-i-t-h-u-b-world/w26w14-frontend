import { createBrowserRouter, Navigate } from "react-router";
import { Layout } from "@/components/Layout";
import { GuestRoute, ProtectedRoute } from "@/components/RouteGuards";
import GameDetailPage from "@/pages/GameDetailPage";
import GameEditPage from "@/pages/GameEditPage";
import GameNewPage from "@/pages/GameNewPage";
import GamesPage from "@/pages/GamesPage";
import LoginPage from "@/pages/LoginPage";
import NotFoundPage from "@/pages/NotFoundPage";
import SignupPage from "@/pages/SignupPage";

export const router = createBrowserRouter([
  {
    element: <Layout />,
    children: [
      {
        element: <GuestRoute />,
        children: [
          { path: "/login", element: <LoginPage /> },
          { path: "/signup", element: <SignupPage /> },
        ],
      },
      {
        element: <ProtectedRoute />,
        children: [
          { path: "/", element: <Navigate to="/games" replace /> },
          { path: "/games", element: <GamesPage /> },
          { path: "/games/new", element: <GameNewPage /> },
          { path: "/games/:id", element: <GameDetailPage /> },
          { path: "/games/:id/edit", element: <GameEditPage /> },
        ],
      },
      { path: "*", element: <NotFoundPage /> },
    ],
  },
]);
