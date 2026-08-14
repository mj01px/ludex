import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RequirePermission } from './components/RequirePermission';
import { AdminAddGamePage } from './pages/AdminAddGamePage';
import { AdminLudexStorePage } from './pages/AdminLudexStorePage';
import { AdminRolesPage } from './pages/AdminRolesPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { CatalogPage } from './pages/CatalogPage';
import { GameDetailPage } from './pages/GameDetailPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { RegisterPage } from './pages/RegisterPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route element={<Layout />}>
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="jogos/:slug" element={<GameDetailPage />} />
          <Route path="entrar" element={<LoginPage />} />
          <Route path="cadastro" element={<RegisterPage />} />
          <Route
            path="admin/adicionar"
            element={
              <RequirePermission permission="games.manage">
                <AdminAddGamePage />
              </RequirePermission>
            }
          />
          <Route
            path="admin/loja"
            element={
              <RequirePermission permission="games.price.manage">
                <AdminLudexStorePage />
              </RequirePermission>
            }
          />
          <Route
            path="admin/usuarios"
            element={
              <RequirePermission permission="users.manage">
                <AdminUsersPage />
              </RequirePermission>
            }
          />
          <Route
            path="admin/cargos"
            element={
              <RequirePermission permission="roles.manage">
                <AdminRolesPage />
              </RequirePermission>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
