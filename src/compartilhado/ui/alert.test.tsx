import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Alert } from "./alert";
import { Input } from "./input";

describe("Alert", () => {
  it("a danger interrupts: role alert", () => {
    render(<Alert tone="danger">Não deu pra salvar. Tente de novo.</Alert>);
    expect(screen.getByRole("alert")).toHaveTextContent("Não deu pra salvar. Tente de novo.");
  });

  it.each(["warning", "success", "info"] as const)("a %s waits its turn: role status", (tone) => {
    render(<Alert tone={tone}>Link incompleto.</Alert>);
    expect(screen.getByRole("status")).toHaveTextContent("Link incompleto.");
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("is info when no tone is given", () => {
    render(<Alert>Nenhum link ativo.</Alert>);
    expect(screen.getByRole("status")).toBeInTheDocument();
  });

  it("describes the field that points at it", () => {
    render(
      <>
        <Input label="Nome do jogador" aria-invalid aria-describedby="sem-nome" />
        <Alert tone="danger" id="sem-nome">
          Escreva o nome do jogador.
        </Alert>
      </>,
    );
    expect(screen.getByRole("textbox", { name: "Nome do jogador" })).toHaveAccessibleDescription(
      "Escreva o nome do jogador.",
    );
  });
});
