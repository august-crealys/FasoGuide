import { useEffect } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { LANGS, useI18n } from "../lib/i18n";
import type { Lang } from "@FasoGuide/shared";
import { BottomNavigation } from "../components/ui";

export default function PublicLayout() {
  const { t, lang, setLang, simple, setSimple } = useI18n();
  const { pathname } = useLocation();
  useEffect(() => { window.scrollTo(0, 0); document.getElementById("main")?.querySelector("h1")?.focus({ preventScroll: true }); }, [pathname]);
  const nav = [
    ["/", <> {t("home")}</>],
    ["/demarches", <>{t("procs")}</>],
    ["/annuaire", <> {t("dir")}</>],
    ["/assistant", <> {t("assistant")}</>],
  ] as const;
  return (
    <>
      <a className="skip" href="#main">Aller au contenu</a>
      <header className="top"><div className="w">
        <Link to="/" className="logo"><span className="mk" aria-hidden="true">F</span>FasoGuide</Link>
        <nav aria-label="Principal" className="nv">{nav.map(([to, l]) => <NavLink key={to} to={to} end={to === "/"} className={({ isActive }) => (isActive ? "active" : "")}>{l}</NavLink>)}</nav>
        <div className="header-tools">
          <label className="language">
            <span className="sr-only">Langue</span>
            <select value={lang} onChange={(e) => setLang(e.target.value as Lang)} aria-label="Langue">{LANGS.map((l) => <option key={l.code} value={l.code}>{l.label}</option>)}</select>
          </label>
          <button className="btn sm ghost easy-mode" aria-pressed={simple} onClick={() => setSimple(!simple)}>{t("simple")}</button>
        </div>
      </div></header>
      <BottomNavigation items={nav.map(([to, label]) => ({ to, label, end: to === "/" }))} />
      {lang !== "fr" && <div className="w"><p className="badge" role="status">{t("notTranslated")}</p></div>}
      <main id="main"><Outlet /></main>
      <footer className="ft"><div className="w">
        <p>{t("testBanner")}</p>
        <p><Link to="/sources">{t("sources")}</Link> · <Link to="/aide">{t("help")}</Link> · <Link to="/connexion">{t("admin")}</Link></p>
      </div></footer>
    </>
  );
}
