import { Link } from "react-router";
import { ChevronDownIcon, Gamepad2Icon, LogOutIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useLogout } from "@/hooks/useAuth";
import { useAuthStore, useIsLoggedIn } from "@/stores/authStore";

export function Header() {
  const isLoggedIn = useIsLoggedIn();
  const email = useAuthStore((s) => s.email);
  const logout = useLogout();

  return (
    <header className="sticky top-0 z-10 border-b bg-background/80 backdrop-blur">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4">
        <Link to="/" className="flex items-center gap-2 font-semibold">
          <Gamepad2Icon className="size-5" />
          게임 컬렉션
        </Link>
        {isLoggedIn && (
          <DropdownMenu>
            <DropdownMenuTrigger render={<Button variant="ghost" className="max-w-[60vw]" />}>
              <span className="truncate">{email ?? "내 계정"}</span>
              <ChevronDownIcon />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => logout.mutate()} disabled={logout.isPending}>
                <LogOutIcon />
                로그아웃
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </header>
  );
}
