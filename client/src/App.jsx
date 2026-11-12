// The page routes: which page shows for which address.
// Every page sits inside the Layout (navbar around the page).
import { Routes, Route } from 'react-router-dom';
import Layout from './components/Layout.jsx';
import ItemsPage from './pages/ItemsPage.jsx';
import NewItemPage from './pages/NewItemPage.jsx';
import ItemDetailPage from './pages/ItemDetailPage.jsx';
import LoginPage from './pages/LoginPage.jsx';
import SignupPage from './pages/SignupPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import ClaimPage from './pages/ClaimPage.jsx';
import AdminPage from './pages/AdminPage.jsx';
import NotFoundPage from './pages/NotFoundPage.jsx';

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<ItemsPage />} />
        <Route path="/items/new" element={<NewItemPage />} />
        <Route path="/items/:id" element={<ItemDetailPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/signup" element={<SignupPage />} />
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/claims/:id" element={<ClaimPage />} />
        <Route path="/admin" element={<AdminPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </Layout>
  );
}
