import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import DOMPurify from "dompurify";
import { useI18n } from "../lib/i18n";

export function Band({ crumbs, title, lead }: { crumbs?: { to?: string; label: string }[]; title: string; lead?: string }) {
  const { t } = useI18n();
  return (
    <div className="band"><div className="w">
      <nav className="crumb" aria-label="Fil d'Ariane">{[{ to: "/", label: t("home") }, ...(crumbs ?? [])].map((c, i) => (<span key={i}>{i > 0 && " › "}{c.to ? <Link to={c.to}>{c.label}</Link> : c.label}</span>))}</nav>
      <h1 tabIndex={-1}>{title}</h1>{lead && <p className="lead">{lead}</p>}
    </div></div>
  );
}
export const Page = ({ children }: { children: ReactNode }) => <div className="w">{children}</div>;
export const Loading = () => { const { t } = useI18n(); return <p role="status" className="mut">{t("loading")}</p>; };
export function ErrorBox({ onRetry, message }: { onRetry?: () => void; message?: string }) {
  const { t } = useI18n();
  return <div className="err" role="alert">{message ?? t("error")} {onRetry && <button className="btn sm ghost" onClick={onRetry}>{t("retry")}</button>}</div>;
}
export const ToConfirm = () => { const { t } = useI18n(); return <span className="tbc">{t("toConfirm")}</span>; };
export const StatusBadge = ({ ok }: { ok: boolean }) => { const { t } = useI18n(); return <span className={ok ? "badge ok" : "badge"}>{ok ? t("verified") : t("toConfirm")}</span>; };

/** Défense en profondeur : le HTML éditorial est assaini côté serveur ET ici avant affichage. */
export const Html = ({ html }: { html: string }) => <div dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(html, { USE_PROFILES: { html: true } }) }} />;
