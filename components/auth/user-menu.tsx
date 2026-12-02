"use client";

import { useState } from "react";
import { KeyRound, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/hooks/use-auth";
import { toast } from "sonner";
import { ChangePasswordModal } from "@/components/auth/change-password-modal";
import { Menu, MenuContent, MenuItem, MenuTrigger } from "@/compartilhado/ui/menu";
import { applySessaoToast } from "@/lib/sessao";

export function UserMenu() {
  const { user, logout } = useAuth();
  const router = useRouter();
  const [passwordOpen, setPasswordOpen] = useState(false);

  if (!user) return null;

  const handleLogout = async () => {
    const result = await logout();
    applySessaoToast(result, "login", toast);
    if (!result.ok) return;
    // Server-rendered pages render again without the session: the sign-in screen.
    router.refresh();
  };

  // No email to take them from: a "?" rather than letters that mean nothing.
  const initials = user.email?.substring(0, 2).toUpperCase() || "?";

  return (
    <>
      <Menu>
        <MenuTrigger
          aria-label="Menu da conta"
          className="relative flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-semibold text-primary-foreground transition-colors after:absolute after:-inset-1.5 after:content-[''] active:bg-primary-600 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          {initials}
        </MenuTrigger>
        <MenuContent aria-label="Ações da conta" className="min-w-[14rem] max-w-[min(20rem,calc(100vw-2rem))]">
          <div className="flex flex-col gap-0.5 border-b border-divider px-3 py-3">
            <p className="text-xs text-default-500">Sua conta</p>
            <p className="max-w-[16rem] truncate text-sm font-semibold">{user.email}</p>
          </div>
          <MenuItem icone={<KeyRound className="h-4 w-4" />} onSelect={() => setPasswordOpen(true)}>
            Alterar senha
          </MenuItem>
          <MenuItem icone={<LogOut className="h-4 w-4" />} perigo onSelect={handleLogout}>
            Sair
          </MenuItem>
        </MenuContent>
      </Menu>

      <ChangePasswordModal open={passwordOpen} email={user.email ?? ""} onOpenChange={setPasswordOpen} />
    </>
  );
}
