"use client";

import { useState } from "react";
import { toast } from "sonner";
import { createClient } from "@/lib/supabase/client";
import { applySessaoToast, changePassword, toSessaoAuth } from "@/lib/sessao";
import { Modal, ModalHeader, ModalTitle, ModalDescription, ModalBody, ModalFooter } from "@/compartilhado/ui/modal";
import { Button } from "@/compartilhado/ui/button";
import { PasswordInput } from "@/compartilhado/ui/password-input";

interface ChangePasswordModalProps {
  open: boolean;
  email: string;
  onOpenChange: (open: boolean) => void;
}

export function ChangePasswordModal({ open, email, onOpenChange }: ChangePasswordModalProps) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => {
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleClose = () => {
    if (loading) return;
    reset();
    onOpenChange(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const result = await changePassword(toSessaoAuth(createClient()), email, {
        currentPassword,
        newPassword,
        confirmPassword,
      });
      applySessaoToast(result, "password", toast);
      if (result.ok) {
        reset();
        onOpenChange(false);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal isOpen={open} onClose={handleClose} className="max-w-md" onSubmit={handleSubmit}>
      <ModalHeader className="flex flex-col gap-1">
        <ModalTitle>Alterar senha</ModalTitle>
        <ModalDescription>Use pelo menos 6 caracteres.</ModalDescription>
      </ModalHeader>

      <ModalBody className="flex flex-col gap-4">
        <PasswordInput
          label="Senha atual"
          id="current-password"
          value={currentPassword}
          onChange={(e) => setCurrentPassword(e.target.value)}
          isDisabled={loading}
          isRequired
          autoComplete="current-password"
        />
        <PasswordInput
          label="Nova senha"
          id="new-password"
          value={newPassword}
          onChange={(e) => setNewPassword(e.target.value)}
          isDisabled={loading}
          isRequired
          autoComplete="new-password"
        />
        <PasswordInput
          label="Confirmar nova senha"
          id="confirm-new-password"
          value={confirmPassword}
          onChange={(e) => setConfirmPassword(e.target.value)}
          isDisabled={loading}
          isRequired
          autoComplete="new-password"
        />
      </ModalBody>

      <ModalFooter>
        <Button variant="flat" type="button" onClick={handleClose} isDisabled={loading}>
          Cancelar
        </Button>
        <Button type="submit" color="primary" isLoading={loading}>
          {loading ? "Salvando…" : "Salvar senha"}
        </Button>
      </ModalFooter>
    </Modal>
  );
}
