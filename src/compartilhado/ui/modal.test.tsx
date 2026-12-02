import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";
import { MenuDeAcoes } from "./menu";
import { Modal, ModalBody, ModalDescription, ModalFooter, ModalHeader, ModalTitle } from "./modal";

function ComBotao({ onClose = () => {}, obrigatorio = false }: { onClose?: () => void; obrigatorio?: boolean }) {
  const [aberto, setAberto] = useState(false);
  return (
    <>
      <Button onClick={() => setAberto(true)}>Nova partida</Button>
      <Modal
        isOpen={aberto}
        onClose={() => {
          onClose();
          if (!obrigatorio) setAberto(false);
        }}
      >
        <ModalHeader>
          <ModalTitle>Nova partida</ModalTitle>
          <ModalDescription>Horário de Brasília.</ModalDescription>
        </ModalHeader>
        <ModalBody>
          <label>
            Local
            <input />
          </label>
        </ModalBody>
        <ModalFooter>
          <Button onClick={() => setAberto(false)}>Voltar</Button>
        </ModalFooter>
      </Modal>
    </>
  );
}

async function abrir(props: Parameters<typeof ComBotao>[0] = {}) {
  const usuario = userEvent.setup();
  render(<ComBotao {...props} />);
  const botao = screen.getByRole("button", { name: "Nova partida" });
  await usuario.click(botao);
  return { usuario, botao, modal: screen.getByRole("dialog") };
}

describe("Modal", () => {
  it("is named by its title and described by the line under it", async () => {
    const { modal } = await abrir();
    expect(modal).toHaveAccessibleName("Nova partida");
    expect(modal).toHaveAccessibleDescription("Horário de Brasília.");
    expect(screen.getByRole("heading", { name: "Nova partida" })).toBeInTheDocument();
  });

  it("takes the focus in, and gives it back to the button on close", async () => {
    const { usuario, botao, modal } = await abrir();
    // The modal itself, so its name is read and a phone keeps its keyboard down.
    expect(modal).toHaveFocus();
    await usuario.tab();
    expect(screen.getByLabelText("Local")).toHaveFocus();
    await usuario.click(screen.getByRole("button", { name: "Voltar" }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(botao).toHaveFocus();
  });

  it("opened from a menu item, gives the focus back to the menu's button", async () => {
    function DoMenu() {
      const [aberto, setAberto] = useState(false);
      return (
        <>
          <MenuDeAcoes
            nome="Gerenciar partida"
            acoes={[{ rotulo: "Editar", icone: null, onSelect: () => setAberto(true) }]}
          />
          <Modal isOpen={aberto} onClose={() => setAberto(false)} semDescricao>
            <ModalTitle>Editar partida</ModalTitle>
          </Modal>
        </>
      );
    }
    const usuario = userEvent.setup();
    render(<DoMenu />);
    const botao = screen.getByRole("button", { name: "Mais ações" });
    await usuario.click(botao);
    await usuario.click(screen.getByRole("menuitem", { name: "Editar" }));
    expect(screen.getByRole("dialog", { name: "Editar partida" })).toBeInTheDocument();
    await usuario.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(botao).toHaveFocus();
  });

  it("keeps Tab inside while open", async () => {
    const { usuario, modal } = await abrir();
    for (let i = 0; i < 4; i++) {
      await usuario.tab();
      expect(modal).toContainElement(document.activeElement as HTMLElement);
    }
  });

  it("asks to close on Escape", async () => {
    const onClose = vi.fn();
    const { usuario } = await abrir({ onClose });
    await usuario.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("stays when it must be answered and the parent keeps it open", async () => {
    const onClose = vi.fn();
    const { usuario } = await abrir({ onClose, obrigatorio: true });
    await usuario.keyboard("{Escape}");
    expect(onClose).toHaveBeenCalledOnce();
    expect(screen.getByRole("dialog")).toBeInTheDocument();
  });

  it("with onSubmit the modal is the form: Enter in a field submits it", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const usuario = userEvent.setup();
    render(
      <Modal isOpen onClose={() => {}} onSubmit={onSubmit} semDescricao>
        <ModalHeader>
          <ModalTitle>Alterar senha</ModalTitle>
        </ModalHeader>
        <ModalBody>
          <label>
            Nova senha
            <input />
          </label>
        </ModalBody>
        <ModalFooter>
          <Button type="submit">Salvar</Button>
        </ModalFooter>
      </Modal>,
    );
    const modal = screen.getByRole("dialog", { name: "Alterar senha" });
    expect(modal.tagName).toBe("FORM");
    expect(modal).not.toHaveAttribute("aria-describedby");
    await usuario.type(screen.getByLabelText("Nova senha"), "segredo{Enter}");
    expect(onSubmit).toHaveBeenCalledOnce();
  });
});
