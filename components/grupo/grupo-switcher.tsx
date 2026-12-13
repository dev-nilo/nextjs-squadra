"use client";

import { ChevronDown } from "lucide-react";
import type { Participacao } from "@/lib/grupo";

/**
 * The current Grupo's name next to the brand. With more than one Grupo it's a
 * native select: keyboard, screen readers and the phone's picker for free.
 */
export function GrupoSwitcher({
  grupo,
  participacoes,
  onTrocar,
}: {
  grupo: Participacao;
  participacoes: readonly Participacao[];
  onTrocar: (slug: string) => void;
}) {
  if (participacoes.length <= 1) {
    return (
      <span className="block truncate text-sm font-bold text-foreground" title={grupo.nome}>
        {grupo.nome}
      </span>
    );
  }

  const ordenadas = [...participacoes].sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"));

  return (
    <label className="relative flex min-w-0 items-center">
      <span className="sr-only">Trocar de fut</span>
      <select
        value={grupo.slug}
        onChange={(e) => onTrocar(e.target.value)}
        title={grupo.nome}
        className="w-full min-w-0 cursor-pointer appearance-none truncate bg-transparent py-1.5 pl-1 pr-6 text-base font-bold mouse:text-sm text-foreground hover:bg-default-100 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinta"
      >
        {ordenadas.map((p) => (
          <option key={p.id} value={p.slug}>
            {p.nome}
          </option>
        ))}
      </select>
      <ChevronDown
        size={14}
        strokeWidth={2.5}
        aria-hidden="true"
        className="pointer-events-none absolute right-1.5 text-foreground"
      />
    </label>
  );
}
