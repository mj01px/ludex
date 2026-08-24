import { useEffect, useState } from 'react';
import { ApiError } from '../lib/api';
import { useCreateRoleMutation, useUpdateRoleMutation } from '../hooks/useAdmin';
import type { Permission, Role } from '../types/admin';

interface RoleDialogProps {
  /** Role being edited, or null to create a new one. */
  role: Role | null;
  permissions: Permission[];
  onClose: () => void;
}

/**
 * Create/edit dialog for a role. Same form either way — the only difference is
 * which mutation runs and what the header says.
 */
export function RoleDialog({ role, permissions, onClose }: RoleDialogProps) {
  const isEdit = role !== null;
  const [name, setName] = useState(role?.name ?? '');
  const [description, setDescription] = useState(role?.description ?? '');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(role?.permissions.map((permission) => permission.id) ?? []),
  );

  const createMutation = useCreateRoleMutation();
  const updateMutation = useUpdateRoleMutation();
  const mutation = isEdit ? updateMutation : createMutation;

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', onKeyDown);

    // Keep the page behind from scrolling under the dialog.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.style.overflow = previousOverflow;
    };
  }, [onClose]);

  const toggle = (permissionId: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(permissionId)) {
        next.delete(permissionId);
      } else {
        next.add(permissionId);
      }
      return next;
    });
  };

  const handleSubmit = () => {
    const input = {
      name: name.trim(),
      description: description.trim() || undefined,
      permissionIds: [...selected],
    };
    if (isEdit) {
      updateMutation.mutate({ roleId: role.id, input }, { onSuccess: onClose });
    } else {
      createMutation.mutate(input, { onSuccess: onClose });
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto p-4 pt-24">
      <button
        type="button"
        aria-label="Fechar"
        onClick={onClose}
        className="fixed inset-0 cursor-default bg-neutral-900/45"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label={isEdit ? `Editar cargo ${role.name}` : 'Novo cargo'}
        className="relative w-full max-w-xl rounded-[28px] bg-white shadow-[0_30px_80px_rgba(0,0,0,.35)]"
      >
        <div className="flex items-start justify-between gap-5 px-7 pt-6">
          <div>
            <h2 className="text-[22px] font-extrabold tracking-[-0.6px] text-neutral-900">
              {isEdit ? 'Editar cargo' : 'Novo cargo'}
            </h2>
            <p className="mt-1.5 text-[13.5px] text-neutral-500">Escolha um nome e o que ele libera.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 transition hover:bg-neutral-200 hover:text-neutral-700"
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2.2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-4 w-4"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="flex flex-col gap-5 px-7 pt-6">
          <div>
            <label
              htmlFor="role-name"
              className="block text-[10px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase"
            >
              Nome
            </label>
            <input
              id="role-name"
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="CURADOR"
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-[14.5px] font-bold text-neutral-900 transition placeholder:font-medium placeholder:text-neutral-300 focus:border-[#0068F5] focus:ring-[3px] focus:ring-[#0068F5]/15 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="role-description"
              className="block text-[10px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase"
            >
              Descrição
            </label>
            <input
              id="role-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              placeholder="O que esse cargo faz"
              className="mt-2 w-full rounded-xl border border-neutral-200 px-3.5 py-3 text-sm text-neutral-900 transition placeholder:text-neutral-300 focus:border-[#0068F5] focus:ring-[3px] focus:ring-[#0068F5]/15 focus:outline-none"
            />
          </div>

          <div>
            <div className="flex items-baseline justify-between">
              <span className="text-[10px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase">Acessos</span>
              <span className="text-xs text-neutral-400">
                {selected.size} de {permissions.length} marcados
              </span>
            </div>

            <div className="mt-2.5 flex flex-col gap-2">
              {permissions.map((permission) => {
                const isOn = selected.has(permission.id);
                return (
                  <button
                    key={permission.id}
                    type="button"
                    role="switch"
                    aria-checked={isOn}
                    onClick={() => toggle(permission.id)}
                    className={`flex items-center justify-between gap-4 rounded-2xl border px-4 py-3.5 text-left transition ${
                      isOn ? 'border-[#0068F5]/40 bg-[#0068F5]/[.04]' : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  >
                    <span className="min-w-0">
                      <span
                        className={`block text-[13.5px] font-bold ${isOn ? 'text-neutral-900' : 'text-neutral-600'}`}
                      >
                        {permission.description ?? permission.key}
                      </span>
                      <span className="mt-0.5 block font-mono text-[11px] text-neutral-400">{permission.key}</span>
                    </span>
                    <span
                      className={`flex h-6 w-[42px] shrink-0 items-center rounded-full p-[3px] transition ${
                        isOn ? 'justify-end bg-[#0068F5]' : 'justify-start bg-neutral-200'
                      }`}
                    >
                      <span className="h-[18px] w-[18px] rounded-full bg-white" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {mutation.isError && (
            <p className="text-[12.5px] font-semibold text-red-600">
              {mutation.error instanceof ApiError ? mutation.error.message : 'Não foi possível salvar o cargo.'}
            </p>
          )}
        </div>

        <div className="flex items-center justify-end gap-2.5 px-7 pt-6 pb-6">
          <button
            type="button"
            onClick={onClose}
            className="rounded-full border border-neutral-200 px-6 py-3 text-sm font-bold text-neutral-600 transition hover:border-neutral-300 hover:text-neutral-900"
          >
            Cancelar
          </button>
          <button
            type="button"
            disabled={!name.trim() || mutation.isPending}
            onClick={handleSubmit}
            className="rounded-full bg-neutral-900 px-7 py-3 text-sm font-bold text-white transition hover:bg-neutral-800 disabled:opacity-40"
          >
            {mutation.isPending ? 'Salvando' : isEdit ? 'Salvar' : 'Criar cargo'}
          </button>
        </div>
      </div>
    </div>
  );
}
