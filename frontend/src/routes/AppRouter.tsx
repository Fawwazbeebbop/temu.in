import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { ProtectedRoute } from './ProtectedRoute';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { RegisterPage } from '../pages/RegisterPage';
import { ItemsListPage } from '../pages/ItemsListPage';
import { ItemDetailPage } from '../pages/ItemDetailPage';
import { CreateItemPage } from '../pages/CreateItemPage';
import { EditItemPage } from '../pages/EditItemPage';
import { MyReportsPage } from '../pages/MyReportsPage';
import { SubmitClaimPage } from '../pages/SubmitClaimPage';
import { ClaimsPage } from '../pages/ClaimsPage';
import { ProfilePage } from '../pages/ProfilePage';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Route Publik */}
          <Route path="/" element={<DashboardPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/items" element={<ItemsListPage />} />
          <Route path="/items/:id" element={<ItemDetailPage />} />

          {/* Route Terproteksi (wajib login) */}
          <Route element={<ProtectedRoute />}>
            <Route path="/items/new" element={<CreateItemPage />} />
            <Route path="/items/:id/edit" element={<EditItemPage />} />
            <Route path="/my-reports" element={<MyReportsPage />} />
            <Route path="/items/:id/claim" element={<SubmitClaimPage />} />
            <Route path="/claims" element={<ClaimsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
