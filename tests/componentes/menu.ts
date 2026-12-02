import { screen, within } from "@testing-library/react";
import type userEvent from "@testing-library/user-event";

type Usuario = ReturnType<typeof userEvent.setup>;

/**
 * Opens a menu the way a person does, by tapping its button, and returns it.
 * The menu (Radix) only exists while it's open, so its items aren't on the
 * page before that.
 */
export async function abrirMenu(usuario: Usuario, botao: string, menu: string) {
  await usuario.click(screen.getByRole("button", { name: botao }));
  return within(await screen.findByRole("menu", { name: menu }));
}

/** Opens the menu and picks one of its actions. */
export async function escolherNoMenu(usuario: Usuario, botao: string, menu: string, acao: string) {
  const aberto = await abrirMenu(usuario, botao, menu);
  await usuario.click(aberto.getByRole("menuitem", { name: acao }));
}
