import { useEffect, useState } from 'react';
import { ApiError } from '../lib/api';
import { ErrorState } from '../components/ErrorState';
import { RoleDialog } from '../components/RoleDialog';
import {
  useDeleteRoleMutation,
  usePermissionsQuery,
  useRolesQuery,
  useUpdateRoleMutation,
} from '../hooks/useAdmin';
import type { Permission, Role } from '../types/admin';

function peopleLabel(count: number): string {
  return count === 1 ? '1 pessoa' : `${count} pessoas`;
}

function accessLabel(count: number): string {
  if (count === 0) return 'nenhum acesso';
  return count === 1 ? '1 acesso' : `${count} acessos`;
}

interface RoleDetailProps {
  role: Role;
  permissions: Permission[];
}

/** The right-hand pane: the selected role, edited in place. */
function RoleDetail({ role, permissions }: RoleDetailProps) {
  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description ?? '');
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(role.permissions.map((permission) => permission.id)),
  );
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  const updateMutation = useUpdateRoleMutation();
  const deleteMutation = useDeleteRoleMutation();

  // Switching roles in the list re-seeds the form with the new one.
  useEffect(() => {
    setName(role.name);
    setDescription(role.description ?? '');
    setSelected(new Set(role.permissions.map((permission) => permission.id)));
    setConfirmingDelete(false);
  }, [role]);

  const originalIds = new Set(role.permissions.map((permission) => permission.id));
  const isDirty =
    name !== role.name ||
    description !== (role.description ?? '') ||
    selected.size !== originalIds.size ||
    [...selected].some((id) => !originalIds.has(id));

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

  const reset = () => {
    setName(role.name);
    setDescription(role.description ?? '');
    setSelected(new Set(role.permissions.map((permission) => permission.id)));
  };

  const inUse = role.userCount > 0;

  return (
    <div className="px-6 py-6">
      <div className="flex items-start justify-between gap-5">
        <div className="min-w-0 flex-1">
          <input
            value={name}
            onChange={(event) => setName(event.target.value)}
            aria-label="Nome do cargo"
            className="-mx-2.5 -mt-1.5 w-full rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-2xl font-extrabold tracking-[-0.7px] text-neutral-900 transition hover:border-neutral-200 focus:border-[#0068F5] focus:bg-white focus:ring-[3px] focus:ring-[#0068F5]/15 focus:outline-none"
          />
          <input
            value={description}
            onChange={(event) => setDescription(event.target.value)}
            placeholder="Descrição"
            aria-label="Descrição do cargo"
            className="-mx-2.5 mt-0.5 w-full rounded-lg border border-transparent bg-transparent px-2.5 py-1.5 text-[13.5px] text-neutral-500 transition hover:border-neutral-200 focus:border-[#0068F5] focus:bg-white focus:ring-[3px] focus:ring-[#0068F5]/15 focus:outline-none"
          />
        </div>

        <button
          type="button"
          disabled={inUse}
          title={inUse ? `${peopleLabel(role.userCount)} usa esse cargo` : `Excluir ${role.name}`}
          onClick={() => setConfirmingDelete(true)}
          className="shrink-0 rounded-lg border border-neutral-200 px-3.5 py-2 text-[12.5px] font-bold text-neutral-500 transition hover:border-red-200 hover:bg-red-50 hover:text-red-600 disabled:border-neutral-200 disabled:bg-transparent disabled:text-neutral-300"
        >
          Excluir
        </button>
      </div>

      {confirmingDelete && (
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-100 bg-red-50 px-4 py-3">
          <p className="text-[13px] text-red-800">
            Excluir <span className="font-bold">{role.name}</span>? Não dá pra desfazer.
          </p>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setConfirmingDelete(false)}
              className="rounded-lg border border-red-200 bg-white px-3.5 py-1.5 text-[12.5px] font-bold text-neutral-600"
            >
              Cancelar
            </button>
            <button
              type="button"
              disabled={deleteMutation.isPending}
              onClick={() => deleteMutation.mutate(role.id)}
              className="rounded-lg bg-red-600 px-3.5 py-1.5 text-[12.5px] font-bold text-white transition hover:bg-red-700 disabled:opacity-40"
            >
              {deleteMutation.isPending ? 'Excluindo' : 'Excluir'}
            </button>
          </div>
        </div>
      )}

      <div className="mt-5 flex items-center justify-between border-b border-neutral-100 pb-2.5">
        <span className="text-[10px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase">Acessos</span>
        <span className="text-xs text-neutral-400">
          {selected.size} de {permissions.length}
        </span>
      </div>

      <div className="flex flex-col">
        {permissions.map((permission, index) => {
          const isOn = selected.has(permission.id);
          return (
            <button
              key={permission.id}
              type="button"
              role="switch"
              aria-checked={isOn}
              onClick={() => toggle(permission.id)}
              className={`flex items-center justify-between gap-4 py-3.5 text-left ${
                index < permissions.length - 1 ? 'border-b border-neutral-50' : ''
              }`}
            >
              <span className="min-w-0">
                <span className="block text-[13.5px] font-semibold text-neutral-900">
                  {permission.description ?? permission.key}
                </span>
                <span className="mt-0.5 block font-mono text-[11px] text-neutral-400">{permission.key}</span>
              </span>
              <span
                className={`flex h-[23px] w-10 shrink-0 items-center rounded-full p-[3px] transition ${
                  isOn ? 'justify-end bg-[#0068F5]' : 'justify-start bg-neutral-200'
                }`}
              >
                <span className="h-[17px] w-[17px] rounded-full bg-white" />
              </span>
            </button>
          );
        })}
      </div>

      {isDirty && (
        <div className="mt-5 flex items-center justify-end gap-2.5 border-t border-neutral-100 pt-4">
          <span className="mr-auto text-[12.5px] text-neutral-400">Alterações não salvas</span>
          <button
            type="button"
            onClick={reset}
            className="rounded-lg border border-neutral-200 px-4 py-2.5 text-[13px] font-bold text-neutral-600 transition hover:border-neutral-300"
          >
            Descartar
          </button>
          <button
            type="button"
            disabled={!name.trim() || updateMutation.isPending}
            onClick={() =>
              updateMutation.mutate({
                roleId: role.id,
                input: {
                  name: name.trim(),
                  description: description.trim() || undefined,
                  permissionIds: [...selected],
                },
              })
            }
            className="rounded-lg bg-neutral-900 px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-neutral-800 disabled:opacity-40"
          >
            {updateMutation.isPending ? 'Salvando' : 'Salvar'}
          </button>
        </div>
      )}

      {(updateMutation.isError || deleteMutation.isError) && (
        <p className="mt-3 text-[12.5px] font-semibold text-red-600">
          {updateMutation.error instanceof ApiError
            ? updateMutation.error.message
            : deleteMutation.error instanceof ApiError
              ? deleteMutation.error.message
              : 'Não foi possível salvar o cargo.'}
        </p>
      )}
    </div>
  );
}

export function AdminRolesPage() {
  const { data, isLoading, isError, error, refetch } = useRolesQuery();
  const { data: permissionsData } = usePermissionsQuery();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  const roles = data?.data ?? [];
  const permissions = permissionsData?.data ?? [];
  // Falls back to the first role, and recovers when the selected one is deleted.
  const selected = roles.find((role) => role.id === selectedId) ?? roles[0] ?? null;

  return (
    <div className="flex flex-col">
      <div className="flex items-center justify-between gap-6">
        <h1 className="text-[30px] leading-[1.05] font-extrabold tracking-[-1px] text-neutral-900">Cargos</h1>
        <button
          type="button"
          onClick={() => setCreating(true)}
          className="flex items-center gap-2.5 rounded-[10px] bg-neutral-900 py-2.5 pr-4 pl-3.5 text-[13.5px] font-bold text-white transition hover:bg-neutral-800"
        >
          <svg
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.6}
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
            className="h-[15px] w-[15px]"
          >
            <path d="M12 5v14M5 12h14" />
          </svg>
          Novo cargo
        </button>
      </div>

      {isLoading ? (
        <p className="mt-7 text-sm text-neutral-500">Carregando...</p>
      ) : isError ? (
        <div className="mt-7">
          <ErrorState
            message={error instanceof ApiError ? error.message : 'Não foi possível carregar os cargos.'}
            onRetry={() => refetch()}
          />
        </div>
      ) : selected === null ? (
        <p className="mt-7 rounded-2xl border border-neutral-200 bg-neutral-50 px-5 py-10 text-center text-sm text-neutral-500">
          Nenhum cargo cadastrado.
        </p>
      ) : (
        <div className="mt-6 grid min-h-[520px] overflow-hidden rounded-2xl border border-neutral-200 md:grid-cols-[260px_minmax(0,1fr)]">
          {/* LIST */}
          <div className="border-b border-neutral-200 bg-neutral-50 md:border-r md:border-b-0">
            <p className="border-b border-neutral-200 px-4 py-3.5 text-[10px] font-extrabold tracking-[1.4px] text-neutral-400 uppercase">
              {roles.length === 1 ? '1 cargo' : `${roles.length} cargos`}
            </p>

            {roles.map((role, index) => {
              const isCurrent = role.id === selected.id;
              return (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => setSelectedId(role.id)}
                  className={`flex w-full items-center justify-between gap-2.5 px-4 py-3.5 text-left transition ${
                    index > 0 ? 'border-t border-neutral-100' : ''
                  } ${isCurrent ? 'border-l-[3px] border-l-[#0068F5] bg-white pl-[13px]' : 'hover:bg-white/60'}`}
                >
                  <span className="min-w-0">
                    <span
                      className={`block truncate text-sm ${
                        isCurrent ? 'font-bold text-neutral-900' : 'font-semibold text-neutral-600'
                      }`}
                    >
                      {role.name}
                    </span>
                    <span className="mt-0.5 block text-[11.5px] text-neutral-400">
                      {accessLabel(role.permissions.length)} · {peopleLabel(role.userCount)}
                    </span>
                  </span>
                  {isCurrent && (
                    <svg
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth={2.4}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                      className="h-3.5 w-3.5 shrink-0 text-[#0068F5]"
                    >
                      <path d="m9 18 6-6-6-6" />
                    </svg>
                  )}
                </button>
              );
            })}
          </div>

          {/* DETAIL */}
          <RoleDetail key={selected.id} role={selected} permissions={permissions} />
        </div>
      )}

      {creating && <RoleDialog role={null} permissions={permissions} onClose={() => setCreating(false)} />}
    </div>
  );
}
