import { Outlet } from 'react-router-dom';
import { Header } from './Header';

export function Layout() {
  return (
    <div className="min-h-svh bg-white text-neutral-900">
      <Header />
      {/* Top padding clears the fixed floating nav pill. */}
      <main className="mx-auto max-w-6xl px-4 pt-28 pb-12">
        <Outlet />
      </main>
    </div>
  );
}
