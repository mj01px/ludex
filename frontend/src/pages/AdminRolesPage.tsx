import { useState } from 'react';
import { ApiError } from '../lib/api';
import { ErrorState } from '../components/ErrorState';
import {
  useCreateRoleMutation,
  useDeleteRoleMutation,
  usePermissionsQuery,
  useRolesQuery,
  useUpdateRoleMutation,
} from '../hooks/useAdmin';
import type { Role } from '../types/admin';

function RoleEditor({ role, permissionIds }: { role: Role; permissionIds: Set<string> }) {
  const { data: permissionsData } = usePermissionsQuery();
  const updateMutation = useUpdateRoleMutation();
  const deleteMutation = useDeleteRoleMutation();
  const [name, setName] = useState(role.name);
  const [description, setDescription] = useState(role.description ?? '');
  const [selected, setSelected] = useState(permissionIds);

  const permissions = permissionsData?.data ?? [];
  const isDirty =
    name !== role.name ||
    description !== (role.description ?? '') ||
    selected.size !== permissionIds.size ||
    [...selected].some((id) => !permissionIds.has(id));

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

  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-neutral-200">
      <div className="flex flex-wrap items-center gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          className="rounded-lg border border-neutral-300 bg-white px-2 py-1 text-sm font-medium text-neutral-900 focus:border-[#0068F5] focus:outline-none"
        />
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Descrição"
          className="flex-1 rounded-lg border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-700 focus:border-[#0068F5] focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {permissions.map((permission) => (
          <label key={permission.id} className="flex items-center gap-1.5 text-xs text-neutral-700">
            <input
              type="checkbox"
              checked={selected.has(permission.id)}
              onChange={() => toggle(permission.id)}
              className="accent-[#0068F5]"
            />
            {permission.key}
          </label>
        ))}
      </div>

      <div className="mt-3 flex items-center gap-2">
        <button
          type="button"
          disabled={!isDirty || !name.trim() || updateMutation.isPending}
          onClick={() =>
            updateMutation.mutate({
              roleId: role.id,
              input: { name: name.trim(), description: description.trim() || undefined, permissionIds: [...selected] },
            })
          }
          className="rounded-full bg-[#008DF5]/15 px-3 py-1 text-xs font-medium text-[#0068F5] hover:bg-[#008DF5]/25 disabled:opacity-50"
        >
          {updateMutation.isPending ? 'Salvando...' : 'Salvar'}
        </button>
        <button
          type="button"
          disabled={deleteMutation.isPending}
          onClick={() => deleteMutation.mutate(role.id)}
          className="rounded-full bg-neutral-100 px-3 py-1 text-xs text-neutral-700 hover:bg-neutral-200 disabled:opacity-50"
        >
          Excluir
        </button>
        {(updateMutation.isError || deleteMutation.isError) && (
          <span className="text-xs text-red-600">
            {updateMutation.error instanceof ApiError
              ? updateMutation.error.message
              : deleteMutation.error instanceof ApiError
                ? deleteMutation.error.message
                : 'Falha ao salvar.'}
          </span>
        )}
      </div>
    </div>
  );
}

function CreateRoleForm() {
  const { data: permissionsData } = usePermissionsQuery();
  const createMutation = useCreateRoleMutation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const permissions = permissionsData?.data ?? [];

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

  const handleCreate = () => {
    createMutation.mutate(
      { name: name.trim(), description: description.trim() || undefined, permissionIds: [...selected] },
      {
        onSuccess: () => {
          setName('');
          setDescription('');
          setSelected(new Set());
        },
      },
    );
  };

  return (
    <div className="rounded-xl bg-[#008DF5]/5 p-4 ring-1 ring-dashed ring-[#008DF5]/30">
      <p className="text-xs text-neutral-500">Novo cargo</p>
      <div className="mt-2 flex flex-wrap items-center gap-2">
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Nome do cargo"
          className="rounded-lg border border-neutral-300 bg-white px-2 py-1 text-sm text-neutral-900 focus:border-[#0068F5] focus:outline-none"
        />
        <input
          value={description}
          onChange={(event) => setDescription(event.target.value)}
          placeholder="Descrição"
          className="flex-1 rounded-lg border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-700 focus:border-[#0068F5] focus:outline-none"
        />
      </div>

      <div className="mt-3 flex flex-wrap gap-3">
        {permissions.map((permission) => (
          <label key={permission.id} className="flex items-center gap-1.5 text-xs text-neutral-700">
            <input
              type="checkbox"
              checked={selected.has(permission.id)}
              onChange={() => toggle(permission.id)}
              className="accent-[#0068F5]"
            />
            {permission.key}
          </label>
        ))}
      </div>

      <button
        type="button"
        disabled={!name.trim() || createMutation.isPending}
        onClick={handleCreate}
        className="mt-3 rounded-full bg-[#008DF5]/15 px-3 py-1 text-xs font-medium text-[#0068F5] hover:bg-[#008DF5]/25 disabled:opacity-50"
      >
        {createMutation.isPending ? 'Criando...' : 'Criar cargo'}
      </button>
      {createMutation.isError && (
        <p className="mt-2 text-xs text-red-600">
          {createMutation.error instanceof ApiError ? createMutation.error.message : 'Falha ao criar cargo.'}
        </p>
      )}
    </div>
  );
}

export function AdminRolesPage() {
  const { data, isLoading, isError, error, refetch } = useRolesQuery();

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Cargos e acessos</h1>
        <p className="mt-1 text-sm text-neutral-500">
          Defina quais ações cada cargo pode fazer e atribua usuários a eles na página de Usuários.
        </p>
      </div>

      {isLoading ? (
        <p className="text-sm text-neutral-500">Carregando...</p>
      ) : isError ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Não foi possível carregar os cargos.'}
          onRetry={() => refetch()}
        />
      ) : (
        <div className="flex flex-col gap-4">
          {data?.data.map((role) => (
            <RoleEditor key={role.id} role={role} permissionIds={new Set(role.permissions.map((p) => p.id))} />
          ))}
          <CreateRoleForm />
        </div>
      )}
    </div>
  );
}
