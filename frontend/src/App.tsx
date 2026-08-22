import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { RedirectIfAuthenticated } from './components/RedirectIfAuthenticated';
import { RequireAuth } from './components/RequireAuth';
import { RequirePermission } from './components/RequirePermission';
import { AdminAddGamePage } from './pages/AdminAddGamePage';
import { AdminLudexStorePage } from './pages/AdminLudexStorePage';
import { AdminRolesPage } from './pages/AdminRolesPage';
import { AdminUsersPage } from './pages/AdminUsersPage';
import { CartPage } from './pages/CartPage';
import { CatalogPage } from './pages/CatalogPage';
import { FavoritesPage } from './pages/FavoritesPage';
import { GameDetailPage } from './pages/GameDetailPage';
import { LandingPage } from './pages/LandingPage';
import { LoginPage } from './pages/LoginPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProfilePage } from './pages/ProfilePage';
import { RegisterPage } from './pages/RegisterPage';
import { VerifyEmailPage } from './pages/VerifyEmailPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route
          path="entrar"
          element={
            <RedirectIfAuthenticated>
              <LoginPage />
            </RedirectIfAuthenticated>
          }
        />
        <Route
          path="cadastro"
          element={
            <RedirectIfAuthenticated>
              <RegisterPage />
            </RedirectIfAuthenticated>
          }
        />
        <Route
          path="verificar-email"
          element={
            <RedirectIfAuthenticated>
              <VerifyEmailPage />
            </RedirectIfAuthenticated>
          }
        />
        <Route element={<Layout />}>
          <Route path="catalog" element={<CatalogPage />} />
          <Route path="jogos/:slug" element={<GameDetailPage />} />
          <Route
            path="perfil"
            element={
              <RequireAuth>
                <ProfilePage />
              </RequireAuth>
            }
          />
          <Route
            path="favoritos"
            element={
              <RequireAuth>
                <FavoritesPage />
              </RequireAuth>
            }
          />
          <Route
            path="carrinho"
            element={
              <RequireAuth>
                <CartPage />
              </RequireAuth>
            }
          />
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
