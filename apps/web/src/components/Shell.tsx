import { BarChart3, Bike, CalendarRange, Clock, FilePlus, FileText, LayoutDashboard, LogOut, Menu, Settings, UserCog, Users, X } from "lucide-react";
import { useEffect, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { roleLabel } from "@eletrorent/shared";
import { useAuth } from "../lib/auth";
import { BrandLockup } from "./BrandLockup";

const baseItems = [
  { to: "/painel", label: "Painel", icon: LayoutDashboard, end: true },
  { to: "/dashboards", label: "Dashboards", icon: BarChart3, end: false },
  { to: "/clientes", label: "Clientes", icon: Users, end: false },
  { to: "/contratos/novo", label: "Nova Locação", icon: FilePlus, end: true },
  { to: "/painel/pacotes", label: "Pacotes", icon: Clock, end: false },
  { to: "/painel/planos", label: "Planos", icon: CalendarRange, end: false },
  { to: "/motos", label: "Motos", icon: Bike, end: false },
  { to: "/contratos", label: "Contratos", icon: FileText, end: false },
];

export function Shell() {
  const { employee, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    document.title = "EletroRent";
  }, []);

  if (!employee) return null;

  const items = [
    ...baseItems,
    { to: "/equipe", label: "Equipe", icon: UserCog, end: false },
    { to: "/configuracoes", label: "Configurações", icon: Settings, end: false },
  ];

  return (
    <div className="min-h-screen">
      {open ? <button className="fixed inset-0 z-30 bg-ink/40 md:hidden" aria-label="Fechar menu" onClick={() => setOpen(false)} /> : null}
      <aside className={`fixed inset-y-0 left-0 z-40 flex w-[248px] flex-col bg-ink text-white transition-transform md:translate-x-0 ${open ? "translate-x-0" : "-translate-x-full"}`}>
        <div className="flex items-center justify-between px-5 py-5">
          <BrandLockup onDark compact />
          <button className="md:hidden" onClick={() => setOpen(false)} aria-label="Fechar">
            <X size={18} />
          </button>
        </div>
        <nav className="flex-1 space-y-1 px-3">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => {
                const active = item.to === "/contratos"
                  ? location.pathname.startsWith("/contratos") && !location.pathname.startsWith("/contratos/novo")
                  : isActive;
                return `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold ${active ? "bg-white/10 text-limebrand" : "text-mist hover:bg-white/5 hover:text-white"}`;
              }}
            >
              <item.icon size={18} />
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-white/10 p-4">
          <p className="truncate text-sm font-semibold">{employee.name}</p>
          <p className="truncate text-xs text-mist">{roleLabel[employee.role]}</p>
          <button
            className="mt-3 flex items-center gap-2 text-sm font-semibold text-limebrand"
            onClick={async () => {
              await logout();
              navigate("/login");
            }}
          >
            <LogOut size={16} />
            Sair
          </button>
        </div>
      </aside>

      <div className="md:pl-[248px]">
        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-ink/10 bg-canvas/90 px-4 py-3 backdrop-blur md:hidden">
          <button className="btn-secondary h-10 px-3" onClick={() => setOpen(true)} aria-label="Abrir menu">
            <Menu size={18} />
          </button>
          <BrandLockup compact />
        </header>
        <main className="mx-auto w-full max-w-6xl px-4 py-6 md:px-8 md:py-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
