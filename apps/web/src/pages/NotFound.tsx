import { Link } from "react-router-dom";
import { useI18n } from "../lib/i18n";
import { Page } from "../components/ui";
export default function NotFound() { const { t } = useI18n(); return <Page><h1 tabIndex={-1}>{t("notFound")}</h1><Link className="btn" to="/">{t("home")}</Link></Page>; }
