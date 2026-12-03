import { Link, NavLink, Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../lib/auth";
import { Loading } from "../components/ui";

const ROLES: Record<string, string> = { SUPER_ADMIN: "Super administrateur", ARRONDISSEMENT_ADMIN: "Admin d'arrondissement", SERVICE_ADMIN: "Admin de service", CONTRIBUTOR: "Contributeur" };

export default function AdminLayout() {
  const { me, ready, logout } = useAuth();
  if (!ready) return <div className="w"><Loading /></div>;
  if (!me) return <Navigate to="/connexion" replace />;
  const cls = ({ isActive }: { isActive: boolean }) => (isActive ? "active" : "");
  return (
    <div className="adm">
      <aside>
        <Link to="/" className="logo" style={{ marginBottom: 16 }}><span className="mk" aria-hidden="true">F</span>FasoGuide</Link>
        <p className="mut" style={{ margin: "0 0 12px" }}>{me.fullName}<br /><small>{ROLES[me.role]}</small></p>
        <nav aria-label="Administration">
          <NavLink to="/admin" end className={cls}>Tableau de bord</NavLink>
          <NavLink to="/admin/administrations" className={cls}>Administrations</NavLink>
          <NavLink to="/admin/revisions" className={cls}>Révisions</NavLink>
        </nav>
        <button className="btn sm ghost" style={{ marginTop: 16 }} onClick={logout}>Se déconnecter</button>
      </aside>
      <main id="main" className="w" style={{ width: "100%" }}><Outlet /></main>
    </div>
  );
}
