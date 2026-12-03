import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { PasswordInput } from "./password-input";

describe("PasswordInput", () => {
  it("hides the password until asked, and says which state it's in", async () => {
    const usuario = userEvent.setup();
    render(<PasswordInput label="Nova senha" />);
    const campo = screen.getByLabelText("Nova senha");
    expect(campo).toHaveAttribute("type", "password");

    await usuario.click(screen.getByRole("button", { name: "Mostrar senha", pressed: false }));
    expect(campo).toHaveAttribute("type", "text");

    await usuario.click(screen.getByRole("button", { name: "Esconder senha", pressed: true }));
    expect(campo).toHaveAttribute("type", "password");
  });

  it("is reached by Tab after the field and flips with Space, keeping what was typed", async () => {
    const usuario = userEvent.setup();
    render(<PasswordInput aria-label="Senha" />);
    const campo = screen.getByLabelText("Senha");
    await usuario.click(campo);
    await usuario.keyboard("segredo");
    await usuario.tab();
    expect(screen.getByRole("button", { name: "Mostrar senha" })).toHaveFocus();
    await usuario.keyboard(" ");
    expect(campo).toHaveAttribute("type", "text");
    expect(campo).toHaveValue("segredo");
  });

  it("showing the password doesn't submit the form", async () => {
    const onSubmit = vi.fn((e: React.FormEvent) => e.preventDefault());
    const usuario = userEvent.setup();
    render(
      <form onSubmit={onSubmit}>
        <PasswordInput aria-label="Senha" />
      </form>,
    );
    await usuario.click(screen.getByRole("button", { name: "Mostrar senha" }));
    expect(onSubmit).not.toHaveBeenCalled();
  });

  it("isRequired and isDisabled reach the field", () => {
    render(<PasswordInput label="Senha atual" isRequired isDisabled />);
    const campo = screen.getByLabelText(/^Senha atual/);
    expect(campo).toBeRequired();
    expect(campo).toBeDisabled();
  });
});
