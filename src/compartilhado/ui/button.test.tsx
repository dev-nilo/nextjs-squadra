import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Button } from "./button";

describe("Button", () => {
  it("is a plain button, so it never submits a form by accident", () => {
    render(<Button>Salvar</Button>);
    expect(screen.getByRole("button", { name: "Salvar" })).toHaveAttribute("type", "button");
  });

  it("can't be pressed while loading, and keeps its name", async () => {
    const onClick = vi.fn();
    render(
      <Button isLoading onClick={onClick}>
        Sortear times
      </Button>,
    );
    const botao = screen.getByRole("button", { name: "Sortear times" });
    expect(botao).toBeDisabled();
    await userEvent.click(botao);
    expect(onClick).not.toHaveBeenCalled();
  });

  it("can't be pressed when disabled", () => {
    render(<Button isDisabled>Publicar times</Button>);
    expect(screen.getByRole("button", { name: "Publicar times" })).toBeDisabled();
  });

  it("an icon-only button takes its name from aria-label", () => {
    render(
      <Button isIconOnly aria-label="Compartilhar partida">
        <svg />
      </Button>,
    );
    expect(screen.getByRole("button", { name: "Compartilhar partida" })).toBeInTheDocument();
  });

  it("passes its ref on, so a menu or a focus can hold it", () => {
    const ref = { current: null as HTMLButtonElement | null };
    render(<Button ref={ref}>Mudar</Button>);
    expect(ref.current).toBe(screen.getByRole("button", { name: "Mudar" }));
  });
});
