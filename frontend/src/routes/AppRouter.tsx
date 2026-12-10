import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { AdminLayout } from '../components/admin/AdminLayout';
import { Layout } from '../components/Layout';
import { AdminAuditLogsPage } from '../pages/admin/AdminAuditLogsPage';
import { AdminCategoriesPage } from '../pages/admin/AdminCategoriesPage';
import { AdminClaimsPage } from '../pages/admin/AdminClaimsPage';
import { AdminDashboardPage } from '../pages/admin/AdminDashboardPage';
import { AdminItemsPage } from '../pages/admin/AdminItemsPage';
import { AdminProfilePage } from '../pages/admin/AdminProfilePage';
import { AdminUsersPage } from '../pages/admin/AdminUsersPage';
import { AboutUsPage } from '../pages/AboutUsPage';
import { ClaimsPage } from '../pages/ClaimsPage';
import { CreateItemPage } from '../pages/CreateItemPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EditItemPage } from '../pages/EditItemPage';
import { ItemDetailPage } from '../pages/ItemDetailPage';
import { ItemsListPage } from '../pages/ItemsListPage';
import { LoginPage } from '../pages/LoginPage';
import { MyReportsPage } from '../pages/MyReportsPage';
import { NotFoundPage } from '../pages/NotFoundPage';
import { ProfilePage } from '../pages/ProfilePage';
import { RegisterPage } from '../pages/RegisterPage';
import { SubmitClaimPage } from '../pages/SubmitClaimPage';
import { GuestRoute } from './GuestRoute';
import { ProtectedRoute } from './ProtectedRoute';

export function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          {/* Route Publik */}
          <Route path="/" element={<DashboardPage />} />
          <Route path="/items" element={<ItemsListPage />} />
          <Route path="/items/:id" element={<ItemDetailPage />} />
          <Route path="/about" element={<AboutUsPage />} />

          {/* Route Khusus Guest (belum login) */}
          <Route element={<GuestRoute />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
          </Route>

          {/* Route Khusus Role USER */}
          <Route element={<ProtectedRoute allowedRoles={['USER']} />}>
            <Route path="/items/new" element={<CreateItemPage />} />
            <Route path="/items/:id/edit" element={<EditItemPage />} />
            <Route path="/my-reports" element={<MyReportsPage />} />
            <Route path="/items/:id/claim" element={<SubmitClaimPage />} />
            <Route path="/claims" element={<ClaimsPage />} />
            <Route path="/profile" element={<ProfilePage />} />
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Route>

        {/* Route Panel Admin (khusus role ADMIN) */}
        <Route element={<ProtectedRoute allowedRoles={['ADMIN']} />}>
          <Route path="/admin" element={<AdminLayout />}>
            <Route index element={<AdminDashboardPage />} />
            <Route path="items" element={<AdminItemsPage />} />
            <Route path="items/new" element={<CreateItemPage />} />
            <Route path="items/:id" element={<ItemDetailPage />} />
            <Route path="items/:id/edit" element={<EditItemPage />} />
            <Route path="claims" element={<AdminClaimsPage />} />
            <Route path="categories" element={<AdminCategoriesPage />} />
            <Route path="users" element={<AdminUsersPage />} />
            <Route path="audit-logs" element={<AdminAuditLogsPage />} />
            <Route path="profile" element={<AdminProfilePage />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
