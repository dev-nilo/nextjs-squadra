import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { MenuDeAcoes } from "./menu";

function abrir() {
  const editar = vi.fn();
  const apagar = vi.fn();
  const usuario = userEvent.setup();
  render(
    <MenuDeAcoes
      nome="Ações da carta de Bala"
      rotulo="Mais ações"
      acoes={[
        { rotulo: "Editar", icone: <span>✎</span>, onSelect: editar },
        { rotulo: "Apagar carta", icone: <span>🗑</span>, onSelect: apagar, perigo: true },
      ]}
    />,
  );
  return { usuario, editar, apagar, botao: screen.getByRole("button", { name: "Mais ações" }) };
}

describe("MenuDeAcoes", () => {
  it("is closed until its button is tapped, and the button says so", () => {
    const { botao } = abrir();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(botao).toHaveAttribute("aria-haspopup", "menu");
    expect(botao).toHaveAttribute("aria-expanded", "false");
  });

  it("opens a menu with its own name, its actions as menu items", async () => {
    const { usuario, botao } = abrir();
    await usuario.click(botao);
    const menu = screen.getByRole("menu", { name: "Ações da carta de Bala" });
    expect(menu).toBeInTheDocument();
    expect(screen.getAllByRole("menuitem").map((i) => i.textContent)).toEqual(["✎Editar", "🗑Apagar carta"]);
    expect(botao).toHaveAttribute("aria-expanded", "true");
  });

  it("runs the chosen action and closes, with the focus back on the button", async () => {
    const { usuario, botao, editar, apagar } = abrir();
    await usuario.click(botao);
    await usuario.click(screen.getByRole("menuitem", { name: "Apagar carta" }));
    expect(apagar).toHaveBeenCalledOnce();
    expect(editar).not.toHaveBeenCalled();
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(botao).toHaveFocus();
  });

  it("works from the keyboard: Enter opens on the first item, arrows move, Enter picks", async () => {
    const { usuario, botao, apagar } = abrir();
    botao.focus();
    await usuario.keyboard("{Enter}");
    expect(screen.getByRole("menuitem", { name: "Editar" })).toHaveFocus();
    await usuario.keyboard("{ArrowDown}");
    expect(screen.getByRole("menuitem", { name: "Apagar carta" })).toHaveFocus();
    await usuario.keyboard("{Enter}");
    expect(apagar).toHaveBeenCalledOnce();
    expect(botao).toHaveFocus();
  });

  it("closes on Escape without running anything, the focus back on the button", async () => {
    const { usuario, botao, editar, apagar } = abrir();
    await usuario.click(botao);
    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("menu")).not.toBeInTheDocument();
    expect(editar).not.toHaveBeenCalled();
    expect(apagar).not.toHaveBeenCalled();
    expect(botao).toHaveFocus();
  });
});
