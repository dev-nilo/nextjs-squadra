"use client";

import { useState, useMemo, useEffect, useCallback } from "react";
import { FileUp, Pencil, Plus, Search, Shuffle, Trash2, Unlink, UserCheck } from "lucide-react";
import { toast } from "sonner";
import { excluirJogador, importarJogadores, salvarJogador } from "@/app/actions/jogador";
import { desvincularJogador, vincularJogador } from "@/app/actions/vinculo";
import { capacidades, SO_LEITURA } from "@/lib/capacidades";
import { useSemConexao } from "@/lib/pwa/conexao";
import { useSorteioRapido } from "@/hooks/use-sorteio-rapido";
import type { Participacao } from "@/lib/grupo";
import { apagarFotoEnviada, isDataUrlImage, uploadPlayerImage } from "@/lib/player-image";
import { createClient } from "@/lib/supabase/client";
import { meuJogador } from "@/lib/vinculo";
import type { Player } from "@/types";
import { Button } from "@/compartilhado/ui/button";
import { MenuDeAcoes, type AcaoDoMenu } from "@/compartilhado/ui/menu";
import { Input } from "@/compartilhado/ui/input";
import { Select } from "@/compartilhado/ui/select";
import { Logo } from "@/components/ui/logo";
import { PlayerCard } from "@/components/player/PlayerCard";
import { PlayerModal } from "@/components/player/PlayerModal";
import { ImportCsvModal } from "@/components/player/ImportCsvModal";
import { TeamConfigModal } from "@/components/team/TeamConfigModal";
import { DrawTeamsModal } from "@/components/team/DrawTeamsModal";

type DadosDaCarta = Omit<Player, "rating" | "user_id">;

/** What the Server Actions take: no rating (the server computes it), author or link. */
const paraSalvar = (j: DadosDaCarta) => ({
  id: j.id,
  name: j.name,
  position: j.position,
  nationality: j.nationality,
  image: j.image,
  attributes: j.attributes,
  versao: j.versao,
});

/**
 * Before the Elenco was read on the server, the browser kept a copy of each
 * Grupo's Jogadores and the last Grupo opened. Drop those leftovers.
 */
function esquecerCacheAntigo() {
  try {
    const antigas = Object.keys(localStorage).filter(
      (k) => k.startsWith("fut-cards-players-v2") || k.startsWith("squadra:grupo-atual:"),
    );
    for (const k of antigas) localStorage.removeItem(k);
  } catch {
    /* storage unavailable: nothing to clean */
  }
}

/**
 * `/g/<slug>/elenco`: the fut's album of cards. The Jogadores come from the
 * server render; every change goes through a Server Action, which revalidates
 * the page and brings the new list back. Only view state (search, sort, the
 * opened card, the quick draw) lives here.
 *
 * A tap opens a card with its actions. "Sortear rápido" (in the ⋯ menu) is a
 * mode where taps tick cards instead, with a counter bar to draw Times.
 */
export function ElencoView({
  grupo,
  jogadores: players,
  userId,
}: {
  grupo: Participacao;
  jogadores: Player[];
  userId: string;
}) {
  // Modals state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDrawModalOpen, setIsDrawModalOpen] = useState(false);
  const [isTeamConfigOpen, setIsTeamConfigOpen] = useState(false);
  const [isImportCsvOpen, setIsImportCsvOpen] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<"name" | "rating" | "position">("rating");
  const [selecionando, setSelecionando] = useState(false);

  const [editingPlayer, setEditingPlayer] = useState<Player | null>(null);

  // What the papel allows. RLS enforces it; this only hides what would fail.
  const semConexao = useSemConexao();
  // With no signal the album is read-only: no new cards, no edits, no claiming.
  const pode = useMemo(
    () => (semConexao ? SO_LEITURA : capacidades(grupo.papel, userId)),
    [semConexao, grupo.papel, userId],
  );

  const sorteio = useSorteioRapido(players);
  const { selectedIds, todosMarcados, alternar: toggleSelect } = sorteio;

  useEffect(esquecerCacheAntigo, []);

  const meu = meuJogador(players, userId);

  const toggleSelectAll = () => (todosMarcados ? sorteio.limpar() : sorteio.marcarTodos());

  const sairDaSelecao = () => {
    sorteio.limpar();
    setSelecionando(false);
  };

  /** What this person can do to a card, in its ⋯ (none with no signal: SO_LEITURA). */
  const acoesDa = (player: Player): AcaoDoMenu[] => [
    ...(!meu && !player.conta_id && !semConexao
      ? [{ rotulo: "Sou eu", icone: <UserCheck size={16} />, onSelect: () => void souEu(player) }]
      : []),
    ...(pode.editaElenco
      ? [{ rotulo: "Editar", icone: <Pencil size={16} />, onSelect: () => handleEdit(player) }]
      : []),
    ...(player.conta_id && pode.desvincula(player)
      ? [{ rotulo: "Desvincular conta", icone: <Unlink size={16} />, onSelect: () => void handleDesvincular(player) }]
      : []),
    ...(pode.editaElenco
      ? [{ rotulo: "Excluir", icone: <Trash2 size={16} />, onSelect: () => void excluir(player), perigo: true }]
      : []),
  ];

  const salvar = useCallback(
    async (dados: DadosDaCarta): Promise<boolean> => {
      let image = dados.image;
      let enviada: string | null = null;
      // A new photo (or one still stored inline) goes to Storage first; the action only takes its URL.
      if (image && isDataUrlImage(image)) {
        try {
          const foto = await uploadPlayerImage(createClient(), grupo.id, dados.id, image);
          image = foto.url;
          enviada = foto.caminho;
        } catch (e) {
          console.error("[elenco] Photo upload failed:", e);
          toast.error("Não deu pra enviar a foto", { description: "Tente de novo, ou salve sem foto." });
          return false;
        }
      }
      const resultado = await salvarJogador(grupo.slug, paraSalvar({ ...dados, image }));
      if (!resultado.ok) {
        // Only a certain refusal means the row didn't change. After an unexpected
        // failure (a lost response, a timeout) the save may have gone through and
        // the card may point at this file, so it stays: a leftover costs storage.
        if (enviada && !resultado.inesperado) void apagarFotoEnviada(createClient(), enviada);
        toast.error("Não deu pra salvar a carta", { description: resultado.message });
        return false;
      }
      toast.success(resultado.valor.criado ? "Carta criada" : "Carta atualizada");
      return true;
    },
    [grupo.id, grupo.slug],
  );

  const excluir = useCallback(
    async (player: Player) => {
      if (!window.confirm(`Excluir a carta de ${player.name}? Não dá pra desfazer.`)) return;
      const resultado = await excluirJogador(grupo.slug, player.id);
      if (!resultado.ok) {
        toast.error("Não deu pra excluir a carta", { description: resultado.message });
        return;
      }
      toast.success("Carta excluída");
    },
    [grupo.slug],
  );

  const importar = useCallback(
    async (lista: Player[]) => {
      const resultado = await importarJogadores(grupo.slug, lista.map(paraSalvar));
      if (!resultado.ok) {
        toast.error("Não deu pra importar", { description: resultado.message });
        throw new Error(resultado.message);
      }
      toast.success("Importação concluída", { description: `${resultado.valor.total} carta(s)` });
    },
    [grupo.slug],
  );

  const handleEdit = useCallback((player: Player) => {
    setEditingPlayer(player);
    setIsModalOpen(true);
  }, []);

  const souEu = useCallback(
    async (player: Player) => {
      const resultado = await vincularJogador(grupo.slug, player.id);
      if (!resultado.ok) {
        toast.error("Não deu pra vincular", { description: resultado.message });
        return;
      }
      toast.success(`Pronto, você é o ${player.name}`);
    },
    [grupo.slug],
  );

  const handleDesvincular = useCallback(
    async (player: Player) => {
      if (!window.confirm(`Desvincular a conta de ${player.name}? O jogador continua no elenco.`)) return;
      const resultado = await desvincularJogador(grupo.slug, player.id);
      if (!resultado.ok) {
        toast.error("Não deu pra desvincular", { description: resultado.message });
        return;
      }
      toast.success("Conta desvinculada", { description: `${player.name} continua no elenco.` });
    },
    [grupo.slug],
  );

  const handleOpenNew = () => {
    setEditingPlayer(null);
    setIsModalOpen(true);
  };

  const handleDrawTeams = () => {
    if (!sorteio.sortear()) {
      toast.error("Poucos jogadores", { description: `Faltam ${sorteio.faltam} jogadores pra esse sorteio` });
      return;
    }
    setIsTeamConfigOpen(false);
    setIsDrawModalOpen(true);
  };

  const filteredPlayers = useMemo(() => {
    const result = players.filter((player) => player.name.toLowerCase().includes(searchQuery.toLowerCase()));
    result.sort((a, b) => {
      switch (sortBy) {
        case "name":
          return a.name.localeCompare(b.name);
        case "rating":
          return b.rating - a.rating;
        case "position":
          return a.position.localeCompare(b.position);
        default:
          return 0;
      }
    });
    return result;
  }, [players, searchQuery, sortBy]);

  const ordenar = (valor: string) => setSortBy(valor as typeof sortBy);

  return (
    <>
      <div className={`flex flex-col gap-4 ${selecionando ? "pb-24" : ""}`}>
        {/* On the narrowest phones the actions go under the title rather than off the screen. */}
        <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
          <h1 className="text-title whitespace-nowrap">
            Elenco <span className="font-normal text-default-500 tabular-nums">{players.length}</span>
          </h1>
          <div className="flex items-center gap-2">
            {pode.editaElenco && (
              <Button onClick={handleOpenNew} color="primary" startContent={<Plus size={16} />} size="sm">
                Nova carta
              </Button>
            )}
            <MenuDeAcoes
              nome="Mais ações do elenco"
              acoes={[
                { rotulo: "Sortear rápido", icone: <Shuffle size={16} />, onSelect: () => setSelecionando(true) },
                ...(pode.editaElenco
                  ? [{ rotulo: "Importar CSV", icone: <FileUp size={16} />, onSelect: () => setIsImportCsvOpen(true) }]
                  : []),
              ]}
            />
          </div>
        </div>

        {selecionando ? (
          <p className="text-muted">Toque nas cartas de quem vai jogar.</p>
        ) : (
          <div className="flex flex-wrap gap-2">
            <div className="min-w-[10rem] flex-1">
              <Input
                placeholder="Buscar jogador…"
                aria-label="Buscar jogador"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                startContent={<Search size={18} className="shrink-0 text-default-400" />}
              />
            </div>
            <Select
              value={sortBy}
              onChange={(e) => ordenar(e.target.value)}
              className="w-32 shrink-0 sm:w-40 max-[339px]:w-full"
              aria-label="Ordenar por"
            >
              <option value="rating">Maior OVR</option>
              <option value="name">Nome</option>
              <option value="position">Posição</option>
            </Select>
          </div>
        )}

        {filteredPlayers.length === 0 ? (
          searchQuery ? (
            <div className="flex flex-col items-center gap-3 px-2 py-12 text-center sm:py-16">
              <p className="text-muted [overflow-wrap:anywhere]">
                Nenhum jogador com &ldquo;{searchQuery.trim()}&rdquo;.
              </p>
              <Button variant="flat" size="sm" onClick={() => setSearchQuery("")}>
                Limpar busca
              </Button>
            </div>
          ) : (
            <div className="px-2 py-12 text-center sm:py-16">
              <Logo className="mx-auto mb-4 h-20 w-20 opacity-90" />
              <p className="text-section">Nenhuma carta criada ainda</p>
              <p className="text-muted mt-2">
                {pode.editaElenco ? "Toque em Nova carta para começar." : "Quem organiza o fut cadastra os jogadores."}
              </p>
            </div>
          )
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {filteredPlayers.map((player) => (
              <PlayerCard
                key={player.id}
                player={player}
                isMine={player.conta_id === userId}
                isSelected={selectedIds.has(player.id)}
                selecting={selecionando}
                onSelect={() => toggleSelect(player.id)}
                acoes={acoesDa(player)}
              />
            ))}
          </div>
        )}
      </div>

      {selecionando && (
        <section
          aria-label="Sortear rápido"
          className="fixed inset-x-0 bottom-[calc(4rem+env(safe-area-inset-bottom))] z-30 baixa:bottom-[calc(3rem+env(safe-area-inset-bottom))] border-t border-divider bg-content1/95 shadow-2xl backdrop-blur-xs md:bottom-0 md:pb-[env(safe-area-inset-bottom)]"
        >
          <div className="margem-lateral mx-auto flex max-w-5xl flex-wrap items-center gap-x-3 gap-y-2 py-3">
            <p className="text-sm text-default-600">
              <span className="font-semibold tabular-nums text-foreground">{selectedIds.size}</span>{" "}
              {selectedIds.size === 1 ? "selecionado" : "selecionados"}
            </p>
            <Button variant="light" size="sm" onClick={toggleSelectAll}>
              {todosMarcados ? "Desmarcar todos" : "Selecionar todos"}
            </Button>
            <div className="ml-auto flex gap-2">
              <Button variant="flat" size="sm" onClick={sairDaSelecao}>
                Cancelar
              </Button>
              <Button
                color="secondary"
                size="sm"
                startContent={<Shuffle size={16} />}
                isDisabled={selectedIds.size === 0}
                onClick={() => setIsTeamConfigOpen(true)}
              >
                Sortear times ({selectedIds.size})
              </Button>
            </div>
          </div>
        </section>
      )}

      <PlayerModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSave={salvar}
        initialData={editingPlayer}
      />

      {/* Mounted only while open, so its copy of the Grupo's name isn't on the page otherwise. */}

      <ImportCsvModal isOpen={isImportCsvOpen} onClose={() => setIsImportCsvOpen(false)} onImport={importar} />

      <TeamConfigModal
        isOpen={isTeamConfigOpen}
        onClose={() => setIsTeamConfigOpen(false)}
        numTeams={sorteio.numTimes}
        setNumTeams={sorteio.setNumTimes}
        minimoPorTime={sorteio.minimoPorTime}
        setMinimoPorTime={sorteio.setMinimoPorTime}
        selectedCount={selectedIds.size}
        faltam={sorteio.faltam}
        onDraw={handleDrawTeams}
      />

      <DrawTeamsModal
        isOpen={isDrawModalOpen}
        onClose={() => setIsDrawModalOpen(false)}
        generatedTeams={sorteio.times}
        onMover={sorteio.mover}
        onRedraw={handleDrawTeams}
      />
    </>
  );
}
