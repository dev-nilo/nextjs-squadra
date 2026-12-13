"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { CalendarPlus, ChevronRight, MapPin } from "lucide-react";
import { criarPartida } from "@/app/actions/partida";
import { PartidaForm } from "@/components/partida/partida-form";
import { Button } from "@/compartilhado/ui/button";
import type { Participacao } from "@/lib/grupo";
import type { FrequenciaDoJogador, ResumoDaPartida } from "@/lib/leitura-da-partida";
import { capacidades } from "@/lib/capacidades";
import { useSemConexao } from "@/lib/pwa/conexao";
import { estadoDaPartida, formatarInicio, type EstadoDaPartida } from "@/lib/partida";

const ROTULO: Record<EstadoDaPartida, string | null> = { aberta: null, encerrada: "Encerrada", cancelada: "Cancelada" };

/**
 * `/g/<slug>/partidas`, and the fut's home when nothing is scheduled:
 * upcoming Partidas first, then past and cancelled ones, then Frequência.
 */
export function PartidasView({
  grupo,
  partidas,
  frequencia,
  agora,
}: {
  grupo: Participacao;
  partidas: ResumoDaPartida[];
  /** From the frequencia_jogadores view, highest first. */
  frequencia: FrequenciaDoJogador[];
  /** From the server render, so both sides agree on what's upcoming. */
  agora: number;
}) {
  const router = useRouter();
  const [criando, setCriando] = useState(false);
  const semConexao = useSemConexao();
  const podeCriar = capacidades(grupo.papel, null).gerePartidas;
  const momento = new Date(agora);

  const proximas = partidas
    .filter((p) => estadoDaPartida(p, momento) === "aberta")
    .sort((a, b) => a.inicio.localeCompare(b.inicio));
  const anteriores = partidas.filter((p) => estadoDaPartida(p, momento) !== "aberta");

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-8">
      <div className="flex items-center justify-between gap-3">
        <h1 className="text-title">Partidas</h1>
        {podeCriar && !semConexao && (
          <Button color="primary" size="sm" startContent={<CalendarPlus size={16} />} onClick={() => setCriando(true)}>
            Nova partida
          </Button>
        )}
      </div>

      <Secao
        titulo="Próximas"
        vazio={podeCriar ? "Nenhuma partida marcada. Crie a próxima." : "Nenhuma partida marcada ainda."}
      >
        {proximas.map((p) => (
          <ItemDaPartida key={p.id} slug={grupo.slug} partida={p} estado="aberta" />
        ))}
      </Secao>

      {anteriores.length > 0 && (
        <Secao titulo="Anteriores">
          {anteriores.map((p) => (
            <ItemDaPartida key={p.id} slug={grupo.slug} partida={p} estado={estadoDaPartida(p, momento)} detalhes />
          ))}
        </Secao>
      )}

      {frequencia.length > 0 && <Frequencia linhas={frequencia} />}

      {criando && (
        <PartidaForm
          titulo="Nova partida"
          acao="Criar partida"
          onClose={() => setCriando(false)}
          onSalvo={async (dados) => {
            const resultado = await criarPartida(grupo.slug, dados);
            if (resultado.ok) router.push(`/g/${grupo.slug}/partidas/${resultado.valor.id}`);
            return resultado;
          }}
        />
      )}
    </div>
  );
}

function Secao({ titulo, vazio, children }: { titulo: string; vazio?: string; children: React.ReactNode[] }) {
  return (
    <section aria-label={titulo} className="flex flex-col gap-3">
      <h2 className="text-label">{titulo}</h2>
      {children.length === 0 ? (
        <p className="text-sm text-default-500">{vazio}</p>
      ) : (
        <ul className="flex flex-col gap-2">{children}</ul>
      )}
    </section>
  );
}

function ItemDaPartida({
  slug,
  partida,
  estado,
  detalhes = false,
}: {
  slug: string;
  partida: ResumoDaPartida;
  estado: EstadoDaPartida;
  /** Past Partidas: show who played and the published Times. */
  detalhes?: boolean;
}) {
  const rotulo = ROTULO[estado];
  return (
    <li aria-label={`Partida de ${formatarInicio(partida.inicio)}`} className="flex flex-col gap-2">
      <Link
        href={`/g/${slug}/partidas/${partida.id}`}
        className="flex items-center justify-between gap-3 border-2 border-tinta bg-content1 p-4 shadow-duro transition-all duration-100 active:shadow-none motion-safe:active:translate-x-1 motion-safe:active:translate-y-1 mouse:hover:shadow-duro-lg motion-safe:mouse:hover:-translate-x-0.5 motion-safe:mouse:hover:-translate-y-0.5 focus-visible:outline-3 focus-visible:outline-offset-3 focus-visible:outline-tinta"
      >
        <span className="flex min-w-0 flex-col gap-1">
          {/* Cancelled: the date struck through and the "Cancelada" pill, no fading, so every line keeps AA contrast. */}
          <span className={`font-bold capitalize text-foreground ${estado === "cancelada" ? "line-through" : ""}`}>
            {formatarInicio(partida.inicio)}
          </span>
          <span className="flex min-w-0 items-center gap-1 text-sm text-default-500">
            <MapPin size={14} aria-hidden="true" className="shrink-0" />
            {/* truncate on the text itself: on the flex row it cut the place off with no "…". */}
            <span className="truncate">{partida.local}</span>
          </span>
        </span>
        <span className="flex shrink-0 items-center gap-2 text-sm">
          {rotulo ? (
            <span className="rounded-full bg-default-100 px-2 py-0.5 text-xs font-semibold text-default-600">
              {rotulo}
            </span>
          ) : (
            <span className="font-semibold tabular-nums text-foreground">
              {partida.confirmados} de {partida.vagas}
            </span>
          )}
          <ChevronRight size={16} aria-hidden="true" className="text-default-400" />
        </span>
      </Link>
      {detalhes && estado === "encerrada" && (
        <div className="flex flex-col gap-2 px-4 text-sm">
          {partida.times ? (
            <ul className="flex flex-col gap-1" aria-label="Times publicados">
              {partida.times.map((t) => (
                <li key={t.nome} className="text-default-600">
                  <span className="font-semibold text-foreground">{t.nome}:</span> {t.jogadores.join(", ")}
                </li>
              ))}
            </ul>
          ) : partida.quemFoi.length > 0 ? (
            <p className="text-default-600">
              <span className="font-semibold text-foreground">Foram ({partida.quemFoi.length}):</span>{" "}
              {partida.quemFoi.join(", ")}
            </p>
          ) : (
            <p className="text-default-500">Ninguém confirmou.</p>
          )}
        </div>
      )}
    </li>
  );
}

/** Frequência over the last 10 Partidas (the frequencia_jogadores view). */
function Frequencia({ linhas }: { linhas: FrequenciaDoJogador[] }) {
  return (
    <section aria-label="Frequência" className="flex flex-col gap-3">
      <div className="flex flex-col gap-0.5">
        <h2 className="text-label">Frequência</h2>
        <p className="text-xs text-default-500">
          Nas últimas 10 partidas, desde que cada um entrou no elenco. Lista de espera conta como falta.
        </p>
      </div>
      <ul className="flex flex-col divide-y divide-divider border-2 border-tinta bg-content1">
        {linhas.map((l) => (
          // Phones: the name and the number on one line, the bar under them across the row.
          // From sm up: name, bar, number side by side.
          <li
            key={l.nome}
            aria-label={`${l.nome}: ${l.frequencia}%`}
            className="flex flex-wrap items-center gap-x-3 gap-y-1.5 px-4 py-2.5"
          >
            <span className="min-w-0 flex-1 truncate font-semibold text-foreground sm:w-40 sm:flex-none">{l.nome}</span>
            <span
              aria-hidden="true"
              className="order-last h-2 basis-full overflow-hidden rounded-full bg-default-100 sm:order-none sm:basis-auto sm:flex-1"
            >
              <span className="block h-full rounded-full bg-primary" style={{ width: `${l.frequencia}%` }} />
            </span>
            <span className="shrink-0 whitespace-nowrap text-right text-sm tabular-nums text-default-600 sm:w-28">
              <span className="font-semibold text-foreground">{l.frequencia}%</span> ({l.presencas} de {l.partidas})
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
