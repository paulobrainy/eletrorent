import { Briefcase, CreditCard, Headset, House, MapPin, Menu, Tag, X, Zap } from "lucide-react";
import { useEffect, useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import heroUrl from "./assets/hero.webp";
import logoUrl from "./assets/logo.png";
import modeloUrl from "./assets/modelo.webp";
import pacotesUrl from "./assets/pacotes.webp";
import suporteUrl from "./assets/suporte.webp";
import trabalhoUrl from "./assets/trabalho.webp";
import { messageForPath, siteNav, WHATSAPP_DISPLAY, whatsappHref } from "./content";
import { MasterMark, ScooterIcon, VisaMark } from "./icons";
import "./site.css";
import { PixLogo, WhatsappGlyph } from "./ui";

type SitePage = "home" | "models" | "packages" | "work" | "support";

function pageForPath(pathname: string): SitePage {
  if (pathname.startsWith("/modelos")) return "models";
  if (pathname.startsWith("/pacotes")) return "packages";
  if (pathname.startsWith("/trabalho")) return "work";
  if (pathname.startsWith("/suporte")) return "support";
  return "home";
}

const pageImages: Record<SitePage, string[]> = {
  home: [heroUrl, trabalhoUrl],
  models: [modeloUrl],
  packages: [pacotesUrl],
  work: [trabalhoUrl],
  support: [suporteUrl],
};

function preloadImage(src: string) {
  return new Promise<void>((resolve) => {
    const image = new Image();
    const finish = () => resolve();
    image.onload = () => {
      if (typeof image.decode === "function") image.decode().then(finish).catch(finish);
      else finish();
    };
    image.onerror = finish;
    image.src = src;
  });
}

function NavIcon({ to, active }: { to: (typeof siteNav)[number]["to"]; active: boolean }) {
  const fill = active ? "currentColor" : "none";
  if (to === "/") return <House className="site-nav__icon" fill="currentColor" strokeWidth={2} aria-hidden="true" />;
  if (to === "/modelos") return <ScooterIcon className="site-nav__icon" strokeWidth={2} />;
  if (to === "/pacotes") return <Tag className="site-nav__icon" fill={fill} strokeWidth={2} aria-hidden="true" />;
  if (to === "/trabalho") return <Briefcase className="site-nav__icon" strokeWidth={2} aria-hidden="true" />;
  return <Headset className="site-nav__icon" strokeWidth={2} aria-hidden="true" />;
}

function Brand({ className = "" }: { className?: string }) {
  return (
    <Link to="/" className={`site-brand ${className}`} aria-label="EletroRent, página inicial">
      <img src={logoUrl} alt="" width="958" height="261" className="site-brand__logo" />
    </Link>
  );
}

export function SiteLayout() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const page = pageForPath(location.pathname);
  const whatsapp = whatsappHref(messageForPath(location.pathname));
  const [holding, setHolding] = useState(true);

  useEffect(() => {
    setOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    let cancel = false;
    setHolding(true);
    const giveUp = window.setTimeout(() => {
      if (!cancel) setHolding(false);
    }, 5000);
    Promise.all(pageImages[page].map(preloadImage)).then(() => {
      if (!cancel) setHolding(false);
    });
    return () => {
      cancel = true;
      window.clearTimeout(giveUp);
    };
  }, [page]);

  return (
    <div data-page={page} className="site-root" aria-busy={holding}>
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-[#B2F25C] focus:px-4 focus:py-2 focus:font-bold focus:text-[#02080E]"
      >
        Ir para o conteúdo
      </a>
      <div className="site-stage">
        <header className="site-header">
          <div className="site-header__bar">
            <Brand />
            <nav className="site-nav" aria-label="Seções do site">
              {siteNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `site-nav__link${isActive ? " is-active" : ""}`}
                >
                  {({ isActive }) => (
                    <>
                      <NavIcon to={item.to} active={isActive} />
                      {item.label}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
            <button
              type="button"
              className="site-menu-button"
              aria-expanded={open}
              aria-controls="site-menu"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X size={20} /> : <Menu size={20} />}
              <span className="sr-only">{open ? "Fechar menu" : "Abrir menu"}</span>
            </button>
          </div>
          {open ? (
            <nav id="site-menu" className="site-mobile-nav" aria-label="Seções do site">
              {siteNav.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) => `site-mobile-nav__link${isActive ? " is-active" : ""}`}
                >
                  {({ isActive }) => (
                    <>
                      <NavIcon to={item.to} active={isActive} />
                      {item.label}
                    </>
                  )}
                </NavLink>
              ))}
            </nav>
          ) : null}
        </header>
        <main id="conteudo">
          <Outlet />
        </main>
        <footer className="site-footer">
          <div className="site-footer__row">
            <Brand className="site-footer__brand" />
            <span className="site-footer__divider site-footer__divider--brand" aria-hidden="true" />
            <p className="site-footer__place">
              <MapPin className="site-footer__pin" aria-hidden="true" />
              Praia Grande - SP
            </p>
            <span className="site-footer__divider site-footer__divider--place" aria-hidden="true" />
            <div className="site-footer__pay" aria-label="Formas de pagamento">
              <span className="site-footer__pay-label">
                <CreditCard className="site-footer__card" strokeWidth={1.8} aria-hidden="true" />
                Formas de Pagamento:
              </span>
              <span className="site-footer__divider site-footer__divider--label" aria-hidden="true" />
              <PixLogo />
              <span className="site-footer__divider" aria-hidden="true" />
              <VisaMark />
              <MasterMark className="site-footer__master" />
            </div>
            <p className="site-footer__slogan">
              <Zap className="site-footer__bolt" strokeWidth={2} aria-hidden="true" />
              <span>
                <strong>EletroRent:</strong> mobilidade elétrica <br className="site-footer__slogan-break" />
                para lazer e trabalho.
              </span>
            </p>
          </div>
          <div className="site-footer__copy">
            <div className="site-footer__links" aria-label="Modalidades e contato">
              <Link to="/pacotes" className="site-footer__link">
                Locação para lazer
              </Link>
              <span className="site-footer__sep" aria-hidden="true">·</span>
              <Link to="/trabalho" className="site-footer__link">
                Locação para trabalho
              </Link>
              <span className="site-footer__sep" aria-hidden="true">·</span>
              <a
                href={whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="site-footer__link site-footer__link--wa"
              >
                <WhatsappGlyph className="h-3.5 w-3.5 shrink-0" />
                <span>WhatsApp {WHATSAPP_DISPLAY}</span>
              </a>
            </div>
            <p>© {new Date().getFullYear()} EletroRent. Todos os direitos reservados. Locação de scooters elétricas.</p>
          </div>
          <svg className="site-footer__swoosh" viewBox="0 0 120 40" fill="none" aria-hidden="true">
            <path d="M2 39C34 25 74 14 119 9" stroke="#AEF24F" strokeWidth="3.2" strokeLinecap="round" />
          </svg>
        </footer>
      </div>
      {holding ? (
        <div className="site-wait" role="status" aria-live="polite">
          <span className="site-wait__ring" aria-hidden="true" />
          <span>Carregando</span>
        </div>
      ) : null}
    </div>
  );
}
