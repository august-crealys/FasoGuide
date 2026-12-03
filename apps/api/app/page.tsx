export default function HomePage() {
  return (
    <main style={{ fontFamily: "system-ui, sans-serif", maxWidth: 720, margin: "4rem auto", padding: "0 1.5rem" }}>
      <h1>FasoGuide API</h1>
      <p>Le serveur API est en cours d’exécution.</p>
      <ul>
        <li><a href="/api/public/commissariats">Liste publique des commissariats</a></li>
      </ul>
    </main>
  );
}
