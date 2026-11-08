import { Navigate, Route, Routes } from "react-router-dom";
import { Shell } from "./components/Shell";
import { Loading } from "./components/ui";
import { useAuth } from "./lib/auth";
import { ContractDetailPage } from "./pages/ContractDetailPage";
import { ContractFormPage } from "./pages/ContractFormPage";
import { ContractsPage } from "./pages/ContractsPage";
import { CustomerFormPage } from "./pages/CustomerFormPage";
import { CustomersPage } from "./pages/CustomersPage";
import { DashboardPage } from "./pages/DashboardPage";
import { DashboardsPage } from "./pages/DashboardsPage";
import { LoginPage } from "./pages/LoginPage";
import { MotorcycleFormPage } from "./pages/MotorcycleFormPage";
import { MotorcyclesPage } from "./pages/MotorcyclesPage";
import { PackagesPage } from "./pages/PackagesPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SignPage } from "./pages/SignPage";
import { TeamPage } from "./pages/TeamPage";

function RequireAuth() {
  const { employee, ready } = useAuth();
  if (!ready) return <Loading full />;
  if (!employee) return <Navigate to="/login" replace />;
  return <Shell />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/assinatura/:token" element={<SignPage />} />
      <Route element={<RequireAuth />}>
        <Route index element={<DashboardPage />} />
        <Route path="dashboards" element={<DashboardsPage />} />
        <Route path="clientes" element={<CustomersPage />} />
        <Route path="clientes/novo" element={<CustomerFormPage />} />
        <Route path="clientes/:id" element={<CustomerFormPage />} />
        <Route path="motos" element={<MotorcyclesPage />} />
        <Route path="motos/novo" element={<MotorcycleFormPage />} />
        <Route path="motos/:id" element={<MotorcycleFormPage />} />
        <Route path="contratos" element={<ContractsPage />} />
        <Route path="contratos/novo" element={<ContractFormPage />} />
        <Route path="pacotes" element={<PackagesPage />} />
        <Route path="contratos/:id" element={<ContractDetailPage />} />
        <Route path="configuracoes" element={<SettingsPage />} />
        <Route path="equipe" element={<TeamPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
