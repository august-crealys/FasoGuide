import { FormEvent, useState } from "react";
import { Navigate } from "react-router-dom";
import { ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useI18n } from "../lib/i18n";
import { Band, Page } from "../components/ui";

const MSG: Record<string, string> = { BAD_CREDENTIALS: "Identifiants incorrects.", TOO_MANY_ATTEMPTS: "Trop d'essais. Réessayez dans quelques minutes.", INVALID: "Vérifiez l'e-mail et le mot de passe saisis." };

export default function Login() {
  const { me, login } = useAuth(), { t } = useI18n();
  const [email, setEmail] = useState(""), [pw, setPw] = useState(""), [err, setErr] = useState<string | null>(null), [busy, setBusy] = useState(false);
  if (me) return <Navigate to="/admin" replace />;
  const submit = async (e: FormEvent) => { e.preventDefault(); setBusy(true); setErr(null); try { await login(email, pw); } catch (x) { setErr(MSG[(x as ApiError).code] ?? t("error")); setBusy(false); } };
  return (
    <>
      <Band crumbs={[{ label: t("login") }]} title={t("login")} />
      <Page>
        <form onSubmit={submit} style={{ maxWidth: 380 }}>
          <label className="f" htmlFor="e">E-mail</label><input id="e" className="f-in" type="email" autoComplete="username" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <label className="f" htmlFor="p">Mot de passe</label><input id="p" className="f-in" type="password" autoComplete="current-password" required value={pw} onChange={(e) => setPw(e.target.value)} />
          {err && <p className="err" role="alert">{err}</p>}
          <p><button className="btn" disabled={busy}>{busy ? t("loading") : t("login")}</button></p>
        </form>
      </Page>
    </>
  );
}
