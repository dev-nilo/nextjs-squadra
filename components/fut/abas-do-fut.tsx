"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { CalendarDays, CircleUserRound, Users, type LucideIcon } from "lucide-react";
import { ABAS, abaDoCaminho, caminhoDaAba, type Aba } from "@/lib/navegacao";

const ICONE: Record<Aba, LucideIcon> = { partidas: CalendarDays, elenco: Users, voce: CircleUserRound };

/** Desktop and tablet: the tabs on the right of the header, underlined in Colete (4px, over the header's stroke) when active. */
export function AbasNoTopo({ slug }: { slug: string }) {
  const ativa = abaDoCaminho(usePathname() ?? "");
  return (
    <nav aria-label="Seções do fut" className="ml-auto hidden h-full items-stretch md:flex">
      {ABAS.map((a) => (
        <Link
          key={a.id}
          href={caminhoDaAba(slug, a.id)}
          aria-current={a.id === ativa ? "page" : undefined}
          className={`-mb-0.5 flex items-center border-b-4 px-4 text-sm font-semibold transition-colors active:bg-default-100 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-tinta ${
            a.id === ativa
              ? "border-accent text-foreground"
              : "border-transparent text-default-500 hover:text-foreground"
          }`}
        >
          {a.rotulo}
        </Link>
      ))}
    </nav>
  );
}

/**
 * Phones: the tab bar at the bottom, where the thumb is. Clears the iPhone's
 * home indicator; the page leaves room for it (see FutShell).
 */
export function BarraDeAbas({ slug }: { slug: string }) {
  const ativa = abaDoCaminho(usePathname() ?? "");
  return (
    <nav
      aria-label="Seções do fut"
      className="fixed inset-x-0 bottom-0 z-40 select-none border-t-2 border-tinta bg-content1 pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] pr-[env(safe-area-inset-right)] [-webkit-touch-callout:none] md:hidden"
    >
      {/* On a short screen (a phone on its side) the bar keeps its icons and drops the words, which stay for screen readers. */}
      <ul className="mx-auto grid h-16 max-w-md grid-cols-3 baixa:h-12">
        {ABAS.map((a) => {
          const Icone = ICONE[a.id];
          const atual = a.id === ativa;
          return (
            <li key={a.id} className="min-w-0">
              <Link
                href={caminhoDaAba(slug, a.id)}
                aria-current={atual ? "page" : undefined}
                className={`relative flex h-full flex-col items-center justify-center gap-1 text-xs font-semibold transition-colors active:bg-default-100 focus-visible:outline-3 focus-visible:-outline-offset-3 focus-visible:outline-tinta ${
                  atual ? "text-foreground" : "text-default-500"
                }`}
              >
                {atual && <span aria-hidden="true" className="absolute top-0 h-1.5 w-10 bg-accent" />}
                <Icone size={22} strokeWidth={atual ? 2.4 : 1.8} aria-hidden="true" />
                <span className="baixa:sr-only">{a.rotulo}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
