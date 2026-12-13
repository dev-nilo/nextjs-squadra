"use client";

import { useState, type ComponentProps, type FormEventHandler, type ReactNode } from "react";
import { Dialog } from "radix-ui";

// dvh, not vh: on a phone the browser's bars and the keyboard take part of the screen.
// Below sm it's a sheet: full width at the bottom, rounded on top, clear of the home
// indicator, sliding up as it opens (the motion answers the tap; none with reduced motion).
const CAIXA =
  "flex max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] flex-col overflow-hidden border-2 border-tinta bg-content1 shadow-duro-lg outline-none " +
  "max-sm:w-full max-sm:max-w-none max-sm:max-h-[calc(100dvh-2rem)] max-sm:border-x-0 max-sm:border-b-0 max-sm:shadow-none max-sm:pb-[env(safe-area-inset-bottom)] " +
  "max-sm:motion-safe:animate-[subir_220ms_cubic-bezier(0.2,0.8,0.2,1)]";

/**
 * A modal (Radix Dialog): named by its ModalTitle and described by its
 * ModalDescription, the focus kept inside and given back on close, the page
 * behind locked. Escape or a tap outside asks to close through `onClose`; a
 * modal that must be answered just doesn't flip `isOpen`, and it stays.
 */
export function Modal({
  isOpen,
  onClose,
  children,
  className = "max-w-md",
  onSubmit,
  noValidate,
  semDescricao = false,
}: {
  isOpen: boolean;
  onClose: () => void;
  children: ReactNode;
  /** The width, e.g. "max-w-md" | "max-w-3xl" | "max-w-5xl". */
  className?: string;
  /**
   * Makes the modal itself the form. Wrapping ModalBody and ModalFooter in a
   * <form> of your own breaks the column: the body stops scrolling and the
   * footer falls off a short screen.
   */
  onSubmit?: FormEventHandler<HTMLFormElement>;
  /** With `onSubmit`: skip the browser's own field checks (the form shows its own). */
  noValidate?: boolean;
  /** For a modal whose title says it all, with no ModalDescription. */
  semDescricao?: boolean;
}) {
  const caixa = `${CAIXA} ${className}`;
  // Radix gives the focus back only to a Dialog.Trigger; ours open from plain
  // buttons and menu items, so remember what had the focus as it opens. Taken
  // while rendering the open, before a menu that opened it goes away.
  const [estavaAberto, setEstavaAberto] = useState(false);
  const [voltarPara, setVoltarPara] = useState<HTMLElement | null>(null);
  if (isOpen !== estavaAberto) {
    setEstavaAberto(isOpen);
    if (isOpen) setVoltarPara(quemAbriu());
  }
  return (
    <Dialog.Root open={isOpen} onOpenChange={(aberto) => !aberto && onClose()}>
      <Dialog.Portal>
        {/* The backdrop holds the box, so a tap on it is a tap outside. */}
        <Dialog.Overlay className="fixed inset-0 z-50 flex items-center justify-center bg-overlay/60 max-sm:items-end">
          <Dialog.Content
            asChild={!!onSubmit}
            className={onSubmit ? undefined : caixa}
            // The focus goes to the modal itself, as a native <dialog> does: its title
            // and description are read out, and a phone doesn't throw up the keyboard
            // over the sheet. Tab reaches the first field; an autoFocus field still wins.
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              const caixa = e.currentTarget as HTMLElement;
              if (!caixa.contains(document.activeElement)) caixa.focus();
            }}
            onCloseAutoFocus={(e) => {
              e.preventDefault();
              if (voltarPara?.isConnected) voltarPara.focus();
            }}
            {...(semDescricao ? { "aria-describedby": undefined } : {})}
          >
            {onSubmit ? (
              <form noValidate={noValidate} onSubmit={onSubmit} className={caixa}>
                {children}
              </form>
            ) : (
              children
            )}
          </Dialog.Content>
        </Dialog.Overlay>
      </Dialog.Portal>
    </Dialog.Root>
  );
}

/** Where the focus goes back to: what had it, or for a menu item (gone with its menu), the menu's button. */
function quemAbriu(): HTMLElement | null {
  if (typeof document === "undefined") return null;
  const ativo = document.activeElement;
  if (!(ativo instanceof HTMLElement) || ativo === document.body) return null;
  const menu = ativo.closest('[role="menu"]');
  if (menu?.id) return document.querySelector<HTMLElement>(`[aria-controls="${CSS.escape(menu.id)}"]`);
  return ativo;
}

export const ModalHeader = ({ className = "", children }: { className?: string; children: ReactNode }) => (
  <div className={`shrink-0 border-b-2 border-tinta px-4 py-4 sm:px-6 ${className}`}>{children}</div>
);

/** The modal's heading, and its accessible name. */
export const ModalTitle = ({ className = "", ...props }: ComponentProps<typeof Dialog.Title>) => (
  <Dialog.Title className={`text-title ${className}`} {...props} />
);

/** The line under the title, read out when the modal opens. */
export const ModalDescription = ({ className = "text-muted", ...props }: ComponentProps<typeof Dialog.Description>) => (
  <Dialog.Description className={className} {...props} />
);

export const ModalBody = ({
  className = "",
  padded = true,
  children,
}: {
  className?: string;
  padded?: boolean;
  children: ReactNode;
}) => <div className={`flex-1 overflow-y-auto ${padded ? "px-4 py-4 sm:px-6" : ""} ${className}`}>{children}</div>;

export const ModalFooter = ({ className = "", children }: { className?: string; children: ReactNode }) => (
  <div
    className={`flex shrink-0 flex-col-reverse gap-3 border-t-2 border-tinta px-4 py-4 sm:flex-row sm:px-6 ${className}`}
  >
    {children}
  </div>
);
