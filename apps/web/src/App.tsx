import { useLayoutEffect } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router-dom";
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
import { PlansPage } from "./pages/PlansPage";
import { SettingsPage } from "./pages/SettingsPage";
import { SignPage } from "./pages/SignPage";
import { TeamPage } from "./pages/TeamPage";
import { SiteHomePage } from "./site/SiteHomePage";
import { SiteLayout } from "./site/SiteLayout";
import { PrivacyPage, TermsPage } from "./site/LegalPage";
import { SiteModelsPage } from "./site/SiteModelsPage";
import { SitePackagesPage } from "./site/SitePackagesPage";
import { SiteSupportPage } from "./site/SiteSupportPage";
import { SiteWorkPage } from "./site/SiteWorkPage";

function RequireAuth() {
  const { employee, ready } = useAuth();
  if (!ready) return <Loading full />;
  if (!employee) return <Navigate to="/login" replace />;
  return <Shell />;
}

const phoneViewport = "width=device-width, initial-scale=1";

function FitPhoneScreen() {
  const { pathname } = useLocation();

  useLayoutEffect(() => {
    if (!window.matchMedia("(max-width: 1023px)").matches) return;
    const active = document.activeElement;
    if (active instanceof HTMLElement && active !== document.body) active.blur();
    window.scrollTo(0, 0);
    document.documentElement.scrollLeft = 0;
    document.body.scrollLeft = 0;
    const meta = document.querySelector('meta[name="viewport"]');
    if (!meta) return;
    meta.setAttribute("content", "width=device-width, initial-scale=1, maximum-scale=1");
    const timer = window.setTimeout(() => {
      meta.setAttribute("content", phoneViewport);
    }, 100);
    return () => {
      window.clearTimeout(timer);
      meta.setAttribute("content", phoneViewport);
    };
  }, [pathname]);

  return null;
}

export default function App() {
  return (
    <>
    <FitPhoneScreen />
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/acesso-interno" element={<LoginPage />} />
      <Route path="/assinatura/:token" element={<SignPage />} />
      <Route path="/privacidade" element={<PrivacyPage />} />
      <Route path="/termos" element={<TermsPage />} />
      <Route element={<SiteLayout />}>
        <Route index element={<SiteHomePage />} />
        <Route path="modelos" element={<SiteModelsPage />} />
        <Route path="pacotes" element={<SitePackagesPage />} />
        <Route path="trabalho" element={<SiteWorkPage />} />
        <Route path="suporte" element={<SiteSupportPage />} />
      </Route>
      <Route element={<RequireAuth />}>
        <Route path="painel" element={<DashboardPage />} />
        <Route path="painel/pacotes" element={<PackagesPage />} />
        <Route path="painel/planos" element={<PlansPage />} />
        <Route path="planos" element={<PlansPage />} />
        <Route path="dashboards" element={<DashboardsPage />} />
        <Route path="clientes" element={<CustomersPage />} />
        <Route path="clientes/novo" element={<CustomerFormPage />} />
        <Route path="clientes/:id" element={<CustomerFormPage />} />
        <Route path="motos" element={<MotorcyclesPage />} />
        <Route path="motos/novo" element={<MotorcycleFormPage />} />
        <Route path="motos/:id" element={<MotorcycleFormPage />} />
        <Route path="contratos" element={<ContractsPage />} />
        <Route path="contratos/novo" element={<ContractFormPage />} />
        <Route path="contratos/:id" element={<ContractDetailPage />} />
        <Route path="configuracoes" element={<SettingsPage />} />
        <Route path="equipe" element={<TeamPage />} />
        <Route path="*" element={<Navigate to="/painel" replace />} />
      </Route>
    </Routes>
    </>
  );
}
