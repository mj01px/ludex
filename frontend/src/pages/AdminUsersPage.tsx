import { useEffect, useState } from 'react';
import { ApiError } from '../lib/api';
import { formatShortDate } from '../lib/format';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { Pagination } from '../components/Pagination';
import { PillSelect, type PillSelectOption } from '../components/PillSelect';
import { useAuth } from '../hooks/useAuth';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useAdminUsersQuery, useAssignRoleMutation, useRolesQuery } from '../hooks/useAdmin';
import type { AdminUser, Role } from '../types/admin';

const PER_PAGE = 20;

const ROW_GRID = 'grid grid-cols-[minmax(0,1fr)_150px_110px_100px] items-center gap-5 px-5';
const HEAD_CELL = 'text-[10px] font-extrabold tracking-[1.4px] whitespace-nowrap text-neutral-400 uppercase';

/** Two letters from the display name, or from the e-mail when there's no name. */
function initialsOf(user: AdminUser): string {
  const source = user.displayName.includes('@') ? user.displayName.split('@')[0] : user.displayName;
  const words = source.trim().split(/\s+/).filter(Boolean);
  const letters = words.length >= 2 ? `${words[0][0]}${words[1][0]}` : source.slice(0, 2);
  return letters.toUpperCase();
}

/** Name without the domain, so an e-mail-as-name doesn't repeat the line below. */
function shortName(user: AdminUser): string {
  return user.displayName.includes('@') ? user.displayName.split('@')[0] : user.displayName;
}

function roleOptions(roles: Role[]): PillSelectOption[] {
  return roles.map((role) => ({
    value: role.id,
    label: role.name,
    hint:
      role.permissions.length === 0
        ? 'nenhum acesso administrativo'
        : `${role.permissions.length} ${role.permissions.length === 1 ? 'acesso' : 'acessos'}`,
  }));
}

interface UserRowProps {
  user: AdminUser;
  options: PillSelectOption[];
  isSelf: boolean;
  isPending: boolean;
  onAssign: (roleId: string) => void;
}

function UserRow({ user, options, isSelf, isPending, onAssign }: UserRowProps) {
  return (
    <div className={`${ROW_GRID} border-t border-neutral-100 py-3`}>
      <div className="flex min-w-0 items-center gap-3">
        <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-[11px] font-extrabold text-neutral-500">
          {initialsOf(user)}
        </div>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="truncate text-[13.5px] font-semibold text-neutral-900">{shortName(user)}</span>
            {isSelf && <span className="shrink-0 text-[11px] font-bold text-neutral-400">você</span>}
          </div>
          <div className="truncate text-xs text-neutral-400">{user.email}</div>
        </div>
      </div>

      <div>
        {isSelf ? (
          <div
            title="Não dá pra mudar o próprio cargo"
            className="flex items-center gap-2 rounded-lg border border-neutral-200 bg-neutral-50 px-3 py-1.5"
          >
            <span className="text-[12.5px] font-bold text-neutral-400">{user.roleName}</span>
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="h-3 w-3 text-neutral-300"
            >
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
          </div>
        ) : (
          <PillSelect
            tone="field"
            label={`Cargo de ${user.email}`}
            value={user.roleId}
            options={options}
            onChange={onAssign}
            disabled={isPending}
          />
        )}
      </div>

      <div>
        {user.emailVerified ? (
          <span className="rounded-full bg-green-50 px-2.5 py-0.5 text-[11px] font-bold text-green-700">
            verificado
          </span>
        ) : (
          <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-bold text-amber-700">
            pendente
          </span>
        )}
      </div>

      <div className="text-right text-[12.5px] whitespace-nowrap text-neutral-500">
        {formatShortDate(user.createdAt)}
      </div>
    </div>
  );
}

export function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const [emailInput, setEmailInput] = useState('');
  const [page, setPage] = useState(0);
  const debouncedEmail = useDebouncedValue(emailInput, 350);

  useEffect(() => {
    setPage(0);
  }, [debouncedEmail]);

  const { data, isLoading, isError, error, refetch, isFetching } = useAdminUsersQuery({
    email: debouncedEmail || undefined,
    page,
    perPage: PER_PAGE,
  });
  const { data: rolesData } = useRolesQuery();
  const assignRoleMutation = useAssignRoleMutation();

  const roles = rolesData?.data ?? [];
  const options = roleOptions(roles);
  const users = data?.data ?? [];

  return (
    <div className="flex flex-col">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-[30px] leading-[1.05] font-extrabold tracking-[-1px] text-neutral-900">Usuários</h1>

        <div className="relative w-full max-w-xs">
          <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-neutral-400">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              className="h-4 w-4"
            >
              <circle cx="11" cy="11" r="7" />
              <path d="m20 20-3-3" />
            </svg>
          </span>
          <input
            type="search"
            value={emailInput}
            onChange={(event) => setEmailInput(event.target.value)}
            placeholder="Buscar por e-mail..."
            aria-label="Buscar usuários por e-mail"
            className="w-full rounded-[10px] border border-neutral-200 bg-white py-2.5 pr-4 pl-9 text-[13.5px] text-neutral-900 transition placeholder:text-neutral-400 focus:border-[#0068F5] focus:ring-[3px] focus:ring-[#0068F5]/15 focus:outline-none"
          />
        </div>
      </div>

      {data && (
        <p className="mt-3 text-[13px] text-neutral-500">
          {data.meta.total === 1 ? '1 conta' : `${data.meta.total} contas`}
          {debouncedEmail && <span> para “{debouncedEmail}”</span>}
        </p>
      )}

      {isLoading ? (
        <p className="mt-6 text-sm text-neutral-500">Carregando...</p>
      ) : isError ? (
        <div className="mt-6">
          <ErrorState
            message={error instanceof ApiError ? error.message : 'Não foi possível carregar os usuários.'}
            onRetry={() => refetch()}
          />
        </div>
      ) : users.length > 0 ? (
        <>
          <div className="mt-4 rounded-2xl border border-neutral-200">
            <div className={`${ROW_GRID} rounded-t-2xl bg-neutral-50 py-2.5`}>
              <div className={HEAD_CELL}>Usuário</div>
              <div className={`${HEAD_CELL} pl-3`}>Cargo</div>
              <div className={HEAD_CELL}>E-mail</div>
              <div className={`${HEAD_CELL} text-right`}>Entrou em</div>
            </div>

            {users.map((user) => (
              <UserRow
                key={user.id}
                user={user}
                options={options}
                isSelf={user.id === currentUser?.id}
                isPending={assignRoleMutation.isPending && assignRoleMutation.variables?.userId === user.id}
                onAssign={(roleId) => assignRoleMutation.mutate({ userId: user.id, roleId })}
              />
            ))}
          </div>

          {assignRoleMutation.isError && (
            <p className="mt-3 text-[12.5px] font-semibold text-red-600">
              Não foi possível trocar o cargo. Tenta de novo.
            </p>
          )}

          <div className="mt-4">
            <Pagination meta={data!.meta} onPageChange={setPage} isFetching={isFetching} />
          </div>
        </>
      ) : (
        <div className="mt-6">
          <EmptyState message="Nenhum usuário encontrado." />
        </div>
      )}
    </div>
  );
}
