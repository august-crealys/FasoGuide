import { lazy, Suspense } from "react";
import { Route, Routes } from "react-router-dom";
import PublicLayout from "./layouts/PublicLayout";
import Home from "./pages/Home";
import Demarches from "./pages/Demarches";
import DemarcheFiche from "./pages/DemarcheFiche";
import Orientation from "./pages/Orientation";
import Resultat from "./pages/Resultat";
import Assistant from "./pages/Assistant";
import Annuaire from "./pages/Annuaire";
import ServiceFiche from "./pages/ServiceFiche";
import Sources from "./pages/Sources";
import Aide from "./pages/Aide";
import Login from "./pages/Login";
import NotFound from "./pages/NotFound";
import { Loading } from "./components/ui";

// L'espace admin est chargé à la demande : le site citoyen reste léger (connexions faibles).
const AdminLayout = lazy(() => import("./layouts/AdminLayout"));
const Dashboard = lazy(() => import("./pages/admin/Dashboard"));
const Administrations = lazy(() => import("./pages/admin/Administrations"));
const Revisions = lazy(() => import("./pages/admin/Revisions"));

export default function App() {
  return (
    <Suspense fallback={<div className="w"><Loading /></div>}>
      <Routes>
        <Route element={<PublicLayout />}>
          <Route index element={<Home />} />
          <Route path="demarches" element={<Demarches />} />
          <Route path="demarches/:slug" element={<DemarcheFiche />} />
          <Route path="orientation/resultat/:id" element={<Resultat />} />
          <Route path="orientation/:slug" element={<Orientation />} />
          <Route path="assistant" element={<Assistant />} />
          <Route path="annuaire" element={<Annuaire />} />
          <Route path="annuaire/:id" element={<ServiceFiche />} />
          <Route path="sources" element={<Sources />} />
          <Route path="aide" element={<Aide />} />
          <Route path="connexion" element={<Login />} />
          <Route path="*" element={<NotFound />} />
        </Route>
        <Route path="admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="administrations" element={<Administrations />} />
          <Route path="revisions" element={<Revisions />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
