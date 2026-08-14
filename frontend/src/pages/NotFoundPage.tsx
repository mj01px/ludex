import { Link } from 'react-router-dom';

export function NotFoundPage() {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-24 text-center">
      <h1 className="text-4xl font-semibold">404</h1>
      <p className="text-neutral-500">Essa página não existe.</p>
      <Link
        to="/catalog"
        className="mt-4 rounded-full bg-[#008DF5]/15 px-4 py-1.5 text-sm text-[#0068F5] hover:bg-[#008DF5]/25"
      >
        Voltar ao catálogo
      </Link>
    </div>
  );
}
