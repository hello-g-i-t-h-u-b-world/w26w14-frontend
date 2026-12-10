import { Navigate, Outlet, useLocation } from "react-router";
import { useIsLoggedIn } from "@/stores/authStore";

/** 로그인해야 들어갈 수 있는 화면 */
export function ProtectedRoute() {
  const isLoggedIn = useIsLoggedIn();
  const location = useLocation();
  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  return <Outlet />;
}

/** 로그인한 사용자는 들어갈 필요 없는 화면 (로그인, 회원가입) */
export function GuestRoute() {
  const isLoggedIn = useIsLoggedIn();
  if (isLoggedIn) return <Navigate to="/games" replace />;
  return <Outlet />;
}
