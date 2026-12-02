"use client";

import type { ComponentProps, ReactNode } from "react";
import { Ellipsis } from "lucide-react";
import { DropdownMenu } from "radix-ui";
import { Button } from "@/compartilhado/ui/button";

/**
 * A menu that opens from a button (Radix DropdownMenu): the menu and menuitem
 * roles, arrow keys and typeahead, Escape and an outside tap close it, and the
 * focus goes back to the button. Radix places it under the button, aligned to
 * its right edge, and moves or flips it to stay whole on the screen.
 */
export const Menu = DropdownMenu.Root;
export const MenuTrigger = DropdownMenu.Trigger;

export function MenuContent({ className = "", children, ...props }: ComponentProps<typeof DropdownMenu.Content>) {
  return (
    <DropdownMenu.Portal>
      <DropdownMenu.Content
        align="end"
        sideOffset={6}
        collisionPadding={8}
        className={`z-50 min-w-52 max-w-[calc(100vw-1rem)] rounded-xl border border-divider bg-content1 p-1 text-foreground shadow-2xl ${className}`}
        {...props}
        // Radix names the menu after its button ("Mais ações"); a name of its own
        // ("Gerenciar partida") has to win, and aria-labelledby beats aria-label.
        aria-labelledby={props["aria-label"] ? undefined : props["aria-labelledby"]}
      >
        {children}
      </DropdownMenu.Content>
    </DropdownMenu.Portal>
  );
}

export function MenuItem({
  perigo = false,
  icone,
  className = "",
  children,
  ...props
}: ComponentProps<typeof DropdownMenu.Item> & {
  /** Destructive: in danger red. */
  perigo?: boolean;
  /** Decorative: the item's name already says it. */
  icone?: ReactNode;
}) {
  return (
    <DropdownMenu.Item
      className={`flex w-full cursor-pointer select-none items-center gap-2 rounded-lg px-3 py-2.5 text-left text-sm outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary ${perigo ? "text-danger data-highlighted:bg-danger/10" : "data-highlighted:bg-default-100"} ${className}`}
      {...props}
    >
      {icone && <span aria-hidden="true">{icone}</span>}
      {children}
    </DropdownMenu.Item>
  );
}

export type AcaoDoMenu = {
  rotulo: string;
  icone: ReactNode;
  onSelect: () => void;
  perigo?: boolean;
};

/** The ⋯ button and its menu of actions, on a card or beside a title. */
export function MenuDeAcoes({
  nome,
  acoes,
  rotulo = "Mais ações",
  classeDoBotao = "",
}: {
  /** The menu's accessible name, e.g. "Mais ações do elenco". */
  nome: string;
  acoes: readonly AcaoDoMenu[];
  /** The ⋯ button's accessible name. */
  rotulo?: string;
  /** Extra classes for the ⋯ button (e.g. on a card). */
  classeDoBotao?: string;
}) {
  return (
    <Menu>
      <MenuTrigger asChild>
        <Button isIconOnly variant="flat" size="sm" aria-label={rotulo} className={classeDoBotao}>
          <Ellipsis size={18} />
        </Button>
      </MenuTrigger>
      <MenuContent aria-label={nome}>
        {acoes.map((acao) => (
          <MenuItem key={acao.rotulo} icone={acao.icone} perigo={acao.perigo} onSelect={acao.onSelect}>
            {acao.rotulo}
          </MenuItem>
        ))}
      </MenuContent>
    </Menu>
  );
}
