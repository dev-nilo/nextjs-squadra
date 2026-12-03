import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { describe, expect, it, vi } from "vitest";
import { Input } from "./input";

describe("Input", () => {
  it("is a native field named by its label; the * is seen, not read", () => {
    render(<Input label="Local" isRequired />);
    const campo = screen.getByRole("textbox", { name: "Local" });
    expect(campo.tagName).toBe("INPUT");
    expect(campo).toBeRequired();
    expect(screen.getByText("*")).toHaveAttribute("aria-hidden", "true");
  });

  it("without a label on screen, takes its name from aria-label", () => {
    render(<Input aria-label="Buscar jogador" placeholder="Buscar jogador…" />);
    expect(screen.getByRole("textbox", { name: "Buscar jogador" })).toBeInTheDocument();
  });

  it("passes what's typed to onChange", async () => {
    const onChange = vi.fn();
    const usuario = userEvent.setup();
    render(<Input label="Nome do fut" onChange={onChange} />);
    await usuario.type(screen.getByLabelText("Nome do fut"), "Fut");
    expect(onChange).toHaveBeenCalledTimes(3);
    expect(screen.getByLabelText("Nome do fut")).toHaveValue("Fut");
  });

  it("isDisabled and disabled both turn it off", () => {
    render(
      <>
        <Input label="Um" isDisabled />
        <Input label="Outro" disabled />
      </>,
    );
    expect(screen.getByLabelText("Um")).toBeDisabled();
    expect(screen.getByLabelText("Outro")).toBeDisabled();
  });

  it("keeps a given id, so a label or an error elsewhere can point at it", () => {
    render(<Input label="Vagas" id="vagas" />);
    expect(screen.getByLabelText("Vagas")).toHaveAttribute("id", "vagas");
  });

  it("hands its ref to the field", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input label="Local" ref={ref} />);
    expect(ref.current).toBe(screen.getByLabelText("Local"));
  });

  it("keeps the leading icon out of the name", () => {
    render(<Input aria-label="Buscar jogador" startContent={<svg data-testid="lupa" />} />);
    expect(screen.getByTestId("lupa").parentElement).toHaveAttribute("aria-hidden", "true");
    expect(screen.getByRole("textbox")).toHaveAccessibleName("Buscar jogador");
  });
});
