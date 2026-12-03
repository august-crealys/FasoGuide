/** Protection CSRF : toute requête qui modifie des données doit venir de l'origine du front. */
export function isAllowedOrigin(method: string, origin: string | null, allowed: string): boolean {
  if (["GET", "HEAD", "OPTIONS"].includes(method.toUpperCase())) return true;
  return !!allowed && origin === allowed;
}
