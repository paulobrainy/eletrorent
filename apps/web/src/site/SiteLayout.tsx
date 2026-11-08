import { Home, MapPin, Menu, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { messageForPath, siteNav, whatsappHref } from "./content";
import { BikeOutline, HeadsetIcon, MasterMark, TagIcon, VisaMark } from "./icons";
import "./site.css";
import { PixMark, WhatsappGlyph } from "./ui";

const navIcons = {
  "/": Home,
  "/modelos": BikeOutline,
  "/pacotes": TagIcon,
  "/suporte": HeadsetIcon,
} as const;

export function SiteLayout() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const whatsapp = whatsappHref(messageForPath(location.pathname));

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  return (
    <div className="site-root min-h-screen w-full overflow-x-hidden bg-[#101D27] text-white">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#B1F267] focus:px-4 focus:py-2 focus:font-bold focus:text-[#101D27]"
      >
        Ir para o conteúdo
      </a>
      <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#0C141C]">
        <div className="relative flex h-[72px] w-full items-center px-4 sm:px-6 lg:px-8">
          <Link to="/" className="relative z-10 flex min-w-0 items-center gap-3 rounded-xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#B1F267]" aria-label="Veltroni, página inicial">
            <img src="/icon.svg" alt="" width="42" height="42" />
            <span className="min-w-0">
              <span className="block text-[15px] font-extrabold tracking-[0.18em] text-white">VELTRONI</span>
              <span className="block truncate text-[9px] font-semibold tracking-[0.14em] text-white/55">LOCAÇÃO DE MOTOS ELÉTRICAS</span>
            </span>
          </Link>
          <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 lg:flex" aria-label="Seções do site">
            {siteNav.map((item) => {
              const Icon = navIcons[item.to];
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `relative flex items-center gap-2 px-3 py-2 text-sm font-bold focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#B1F267] ${isActive ? "text-[#B1F267]" : "text-white/80 hover:text-white"}`
                  }
                >
                  {({ isActive }) => (
                    <>
                      <Icon className="h-4 w-4" />
                      {item.label}
                      {isActive ? <span className="absolute inset-x-3 -bottom-1 h-0.5 rounded-full bg-[#B1F267]" /> : null}
                    </>
                  )}
                </NavLink>
              );
            })}
          </nav>
          <button
            type="button"
            className="ml-auto grid h-11 w-11 place-items-center rounded-full border border-white/15 text-white lg:hidden"
            aria-expanded={open}
            aria-controls="site-menu"
            onClick={() => setOpen((value) => !value)}
          >
            {open ? <X size={20} /> : <Menu size={20} />}
            <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
          </button>
        </div>
        {open ? (
          <nav id="site-menu" className="space-y-1 border-t border-white/10 px-4 py-3 lg:hidden" aria-label="Seções do site">
            {siteNav.map((item) => {
              const Icon = navIcons[item.to];
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 rounded-2xl px-3 py-3 text-base font-bold ${isActive ? "bg-white/5 text-[#B1F267]" : "text-white"}`
                  }
                >
                  <Icon className="h-4 w-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </nav>
        ) : null}
      </header>
      <main id="conteudo">
        <Outlet />
      </main>
      <footer className="relative w-full overflow-hidden border-t border-white/10 bg-[#0C141C]">
        <div className="flex w-full flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-wrap items-center gap-x-5 gap-y-3">
            <Link to="/" className="flex items-center gap-2" aria-label="Veltroni, página inicial">
              <img src="/icon.svg" alt="" width="36" height="36" />
              <span>
                <span className="block text-xs font-extrabold tracking-[0.16em]">VELTRONI</span>
                <span className="block text-[8px] font-semibold tracking-[0.12em] text-white/55">LOCAÇÃO DE MOTOS ELÉTRICAS</span>
              </span>
            </Link>
            <p className="flex items-center gap-2 text-sm font-semibold text-white/85">
              <MapPin className="text-[#B1F267]" size={16} aria-hidden="true" />
              Praia Grande - SP
            </p>
            <div className="flex flex-wrap items-center gap-3 text-sm" aria-label="Formas de pagamento">
              <span className="text-white/70">Formas de Pagamento:</span>
              <span className="inline-flex items-center gap-1 font-bold"><PixMark /> PIX</span>
              <VisaMark />
              <MasterMark />
            </div>
          </div>
          <p className="flex items-center gap-2 text-sm font-bold text-[#B1F267] lg:text-right">
            <Zap size={16} aria-hidden="true" />
            Veltroni - Mobilidade elétrica para aproveitar ainda mais a vida.
          </p>
        </div>
        <a href={whatsapp} className="sr-only">
          <WhatsappGlyph /> WhatsApp
        </a>
        <p className="px-4 pb-3 text-center text-[11px] text-white/40 lg:px-8 lg:text-left">© {new Date().getFullYear()} Veltroni. Todos os direitos reservados. Locação de motos elétricas.</p>
        <svg className="pointer-events-none absolute -bottom-2 right-0 h-10 w-40 text-[#B1F267]" viewBox="0 0 160 40" fill="none" aria-hidden="true">
          <path d="M8 30c30-20 70-22 144-8" stroke="currentColor" strokeWidth="6" strokeLinecap="round" />
        </svg>
      </footer>
    </div>
  );
}
