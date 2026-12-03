import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Select } from "./select";

const POSICOES = ["ALA", "ATA", "DEF", "GOL"];

describe("Select", () => {
  it("is a native select named by its label, so a phone opens its own picker", () => {
    render(
      <Select label="Posição" defaultValue="ATA">
        {POSICOES.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </Select>,
    );
    const campo = screen.getByRole("combobox", { name: "Posição" });
    expect(campo.tagName).toBe("SELECT");
    expect(campo).toHaveValue("ATA");
  });

  it("without a label on screen, takes its name from aria-label", () => {
    render(
      <Select aria-label="Ordenar por">
        <option value="rating">Maior OVR</option>
      </Select>,
    );
    expect(screen.getByRole("combobox", { name: "Ordenar por" })).toBeInTheDocument();
  });

  it("tells the change, with the option picked", async () => {
    const onChange = vi.fn((e: React.ChangeEvent<HTMLSelectElement>) => e.target.value);
    render(
      <Select label="Posição" defaultValue="ALA" onChange={onChange}>
        {POSICOES.map((p) => (
          <option key={p}>{p}</option>
        ))}
      </Select>,
    );
    await userEvent.selectOptions(screen.getByRole("combobox", { name: "Posição" }), "GOL");
    expect(onChange).toHaveReturnedWith("GOL");
  });

  it("can't pick a disabled option, like a number of Times there aren't players for", async () => {
    render(
      <Select aria-label="Quantos times" defaultValue="2">
        <option value="2">2 times</option>
        <option value="4" disabled>
          4 times
        </option>
      </Select>,
    );
    expect(screen.getByRole("option", { name: "4 times" })).toBeDisabled();
  });

  it("can't be changed when disabled", () => {
    render(
      <Select label="Posição" disabled>
        <option>ALA</option>
      </Select>,
    );
    expect(screen.getByRole("combobox", { name: "Posição" })).toBeDisabled();
  });

  it("passes its ref on to the select", () => {
    const ref = { current: null as HTMLSelectElement | null };
    render(
      <Select label="Posição" ref={ref}>
        <option>ALA</option>
      </Select>,
    );
    expect(ref.current).toBe(screen.getByRole("combobox", { name: "Posição" }));
  });

  it("keeps the arrow out of what a screen reader reads", () => {
    const { container } = render(
      <Select label="Posição">
        <option>ALA</option>
      </Select>,
    );
    expect(container.querySelector("svg")).toHaveAttribute("aria-hidden", "true");
  });
});
