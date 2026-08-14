import { useEffect, useState } from 'react';
import { ApiError } from '../lib/api';
import { formatDate } from '../lib/format';
import { EmptyState } from '../components/EmptyState';
import { ErrorState } from '../components/ErrorState';
import { Pagination } from '../components/Pagination';
import { useAuth } from '../hooks/useAuth';
import { useDebouncedValue } from '../hooks/useDebouncedValue';
import { useAdminUsersQuery, useAssignRoleMutation, useRolesQuery } from '../hooks/useAdmin';

const PER_PAGE = 20;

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

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Usuários</h1>
        <p className="mt-1 text-sm text-neutral-500">Busque por e-mail e atribua um cargo.</p>
      </div>

      <input
        type="search"
        value={emailInput}
        onChange={(event) => setEmailInput(event.target.value)}
        placeholder="Buscar por e-mail..."
        className="w-full max-w-sm rounded-lg border border-neutral-300 bg-white px-4 py-2 text-sm text-neutral-900 placeholder:text-neutral-400 focus:border-[#0068F5] focus:outline-none"
      />

      {isLoading ? (
        <p className="text-sm text-neutral-500">Carregando...</p>
      ) : isError ? (
        <ErrorState
          message={error instanceof ApiError ? error.message : 'Não foi possível carregar os usuários.'}
          onRetry={() => refetch()}
        />
      ) : data && data.data.length > 0 ? (
        <>
          <div className="overflow-hidden rounded-xl ring-1 ring-neutral-200">
            <table className="w-full text-left text-sm">
              <thead className="bg-neutral-50 text-xs uppercase text-neutral-500">
                <tr>
                  <th className="px-4 py-2">E-mail</th>
                  <th className="px-4 py-2">Nome</th>
                  <th className="px-4 py-2">Cargo</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Criado em</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 bg-white">
                {data.data.map((adminUser) => {
                  const isSelf = adminUser.id === currentUser?.id;
                  const isThisPending =
                    assignRoleMutation.isPending && assignRoleMutation.variables?.userId === adminUser.id;

                  return (
                    <tr key={adminUser.id}>
                      <td className="px-4 py-2 text-neutral-800">{adminUser.email}</td>
                      <td className="px-4 py-2 text-neutral-500">{adminUser.displayName}</td>
                      <td className="px-4 py-2">
                        <select
                          value={adminUser.roleId}
                          disabled={isSelf || isThisPending}
                          onChange={(event) =>
                            assignRoleMutation.mutate({ userId: adminUser.id, roleId: event.target.value })
                          }
                          className="rounded-lg border border-neutral-300 bg-white px-2 py-1 text-xs text-neutral-900 disabled:opacity-50"
                        >
                          {roles.map((role) => (
                            <option key={role.id} value={role.id}>
                              {role.name}
                            </option>
                          ))}
                        </select>
                        {isSelf && <span className="ml-2 text-xs text-neutral-500">(você)</span>}
                      </td>
                      <td className="px-4 py-2">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-medium ${
                            adminUser.active
                              ? 'bg-emerald-100 text-emerald-700'
                              : 'bg-neutral-200 text-neutral-600'
                          }`}
                        >
                          {adminUser.active ? 'Ativo' : 'Inativo'}
                        </span>
                      </td>
                      <td className="px-4 py-2 text-neutral-500">{formatDate(adminUser.createdAt)}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          <Pagination meta={data.meta} onPageChange={setPage} isFetching={isFetching} />
        </>
      ) : (
        <EmptyState message="Nenhum usuário encontrado." />
      )}
    </div>
  );
}
