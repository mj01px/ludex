import { useAuth } from '../hooks/useAuth';

// Mirrors the descriptions seeded in V9__roles_and_permissions.sql, so the page
// explains what each permission unlocks instead of showing raw keys.
const PERMISSION_LABELS: Record<string, string> = {
  'games.manage': 'Adicionar e editar jogos do catálogo',
  'games.price.manage': 'Definir e remover o preço da Ludex por jogo',
  'users.manage': 'Buscar usuários e atribuir cargos',
  'roles.manage': 'Criar cargos e definir os acessos de cada um',
};

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex flex-col gap-1 border-b border-neutral-100 px-5 py-4 last:border-b-0 sm:flex-row sm:items-center sm:gap-6">
      <dt className="w-40 shrink-0 text-xs font-semibold tracking-wide text-neutral-500 uppercase">{label}</dt>
      <dd className="text-sm text-neutral-900">{value}</dd>
    </div>
  );
}

export function ProfilePage() {
  const { user } = useAuth();

  // RequireAuth guarantees a session before this renders.
  if (!user) return null;

  return (
    <div className="flex max-w-3xl flex-col gap-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Minha conta</h1>
        <p className="mt-1 text-sm text-neutral-500">Os dados da sua conta na Ludex e o que ela permite fazer.</p>
      </div>

      <dl className="overflow-hidden rounded-xl bg-white ring-1 ring-neutral-200">
        <Field label="Nome" value={user.displayName} />
        <Field label="E-mail" value={user.email} />
        <Field label="Cargo" value={user.role} />
      </dl>

      <div className="overflow-hidden rounded-xl bg-white ring-1 ring-neutral-200">
        <div className="border-b border-neutral-100 px-5 py-4">
          <h2 className="text-sm font-semibold text-neutral-900">Acessos do cargo</h2>
          <p className="mt-0.5 text-sm text-neutral-500">
            {user.permissions.length === 0
              ? 'Seu cargo não dá acesso a nenhuma área administrativa.'
              : `${user.permissions.length} ${user.permissions.length === 1 ? 'acesso liberado' : 'acessos liberados'}.`}
          </p>
        </div>

        {user.permissions.length > 0 && (
          <ul className="divide-y divide-neutral-100">
            {user.permissions.map((permission) => (
              <li key={permission} className="flex flex-col gap-1 px-5 py-3.5">
                <span className="text-sm text-neutral-900">{PERMISSION_LABELS[permission] ?? permission}</span>
                <span className="font-mono text-xs text-neutral-400">{permission}</span>
              </li>
            ))}
          </ul>
        )}
      </div>

      <p className="font-mono text-xs text-neutral-400">ID da conta: {user.id}</p>
    </div>
  );
}
