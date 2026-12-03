// Démarches et questions tirées du cahier des charges. AUCUNE donnée administrative (adresse, tarif, pièce, règle) ici :
// elles se saisissent dans l'admin avec une source, puis se valident.
type Opt = [string, string];
type Q = { key: string; type: "single" | "sector" | "text"; fr: string; opts?: Opt[] };
export const YN: Opt[] = [["oui", "Oui"], ["non", "Non"], ["unknown", "Je ne sais pas"]];
export interface P { slug: string; fr: string; sum: string; category: string; icon: string; primary: boolean; qs: Q[] }

export const PROCEDURES: P[] = [
  { slug: "certificat-residence", fr: "Certificat de résidence", sum: "Repères d’orientation; service compétent et exigences à confirmer.", category: "Résidence", icon: "home", primary: true, qs: [
    { key: "sector", type: "sector", fr: "Dans quel secteur habitez-vous ?" },
    { key: "duration", type: "single", fr: "Depuis combien de temps habitez-vous à cette adresse ?", opts: [["lt6", "Moins de 6 mois"], ["6to12", "6 mois à 1 an"], ["gt12", "Plus d'un an"]] },
    { key: "idDoc", type: "single", fr: "Avez-vous une pièce d'identité ?", opts: YN.slice(0, 2) },
    { key: "taxProof", type: "single", fr: "Avez-vous une quittance de taxe de résidence ou un certificat de non-imposition ?", opts: YN } ] },
  { slug: "jugement-suppletif", fr: "Jugement supplétif d'acte de naissance", sum: "Repères d’orientation; conditions et tribunal compétent à confirmer.", category: "État civil", icon: "scale", primary: true, qs: [
    { key: "forWhom", type: "single", fr: "Pour qui faites-vous cette démarche ?", opts: [["self", "Pour moi"], ["child", "Pour mon enfant"], ["other", "Pour un autre proche"]] },
    { key: "birthPlaceType", type: "single", fr: "La naissance a-t-elle eu lieu dans une formation sanitaire ou à domicile ?", opts: [["health", "Formation sanitaire"], ["home", "À domicile"], ["unknown", "Je ne sais pas"]] },
    { key: "existingAct", type: "single", fr: "Existe-t-il un acte de naissance ?", opts: YN },
    { key: "alreadyDeclared", type: "single", fr: "La naissance a-t-elle déjà été déclarée ?", opts: YN },
    { key: "residenceSector", type: "sector", fr: "Dans quel secteur réside actuellement la personne ?" } ] },
  { slug: "mariage", fr: "Déclarer ou transcrire un mariage", sum: "Repères pour déclarer, transcrire ou obtenir une copie; formalités à confirmer.", category: "État civil", icon: "rings", primary: true, qs: [
    { key: "celebrated", type: "single", fr: "Le mariage a-t-il déjà été célébré ?", opts: YN.slice(0, 2) },
    { key: "form", type: "single", fr: "S'agit-il d'un mariage civil ou d'une autre forme ?", opts: [["civil", "Mariage civil"], ["other", "Autre forme"], ["unknown", "Je ne sais pas"]] },
    { key: "proof", type: "single", fr: "Avez-vous une preuve de la célébration ?", opts: YN },
    { key: "goal", type: "single", fr: "Que souhaitez-vous faire ?", opts: [["declare", "Déclarer"], ["transcribe", "Transcrire"], ["copy", "Obtenir une copie de l'acte"]] } ] },
  { slug: "permis-de-construire", fr: "Permis de construire", sum: "Repères pour un projet de construction; pièces, coût et service à confirmer.", category: "Construction", icon: "building", primary: true, qs: [
    { key: "sector", type: "sector", fr: "Dans quel secteur se trouve votre terrain ?" },
    { key: "title", type: "single", fr: "Quel titre possédez-vous pour le terrain ?", opts: [["tf", "Titre foncier"], ["puh", "PUH"], ["other", "Autre titre reconnu"], ["none", "Aucun"]] },
    { key: "kind", type: "single", fr: "Quel type de construction ?", opts: [["house", "Maison individuelle"], ["commerce", "Bâtiment commercial"], ["other", "Autre projet"]] },
    { key: "levels", type: "single", fr: "Combien de niveaux ?", opts: [["rdc", "Rez-de-chaussée"], ["r1", "R+1"], ["r2plus", "R+2 ou plus"]] },
    { key: "plans", type: "single", fr: "Avez-vous des plans architecturaux ?", opts: YN.slice(0, 2) } ] },
  { slug: "deces", fr: "Déclarer ou transcrire un décès", sum: "Repères pour déclarer, transcrire ou obtenir une copie; étapes à confirmer.", category: "État civil", icon: "candle", primary: true, qs: [
    { key: "place", type: "single", fr: "Où le décès est-il survenu ?", opts: [["hospital", "Hôpital"], ["health", "Centre de santé"], ["home", "Domicile"], ["other", "Autre lieu"]] },
    { key: "declared", type: "single", fr: "Le décès a-t-il déjà été déclaré ?", opts: YN },
    { key: "certificate", type: "single", fr: "Existe-t-il un certificat médical ou un document de constatation ?", opts: YN },
    { key: "goal", type: "single", fr: "Que souhaitez-vous faire ?", opts: [["declare", "Déclarer le décès"], ["transcribe", "Transcrire un acte"], ["copy", "Obtenir une copie"]] },
    { key: "residenceSector", type: "sector", fr: "Quel était le dernier secteur de domicile du défunt ?" } ] },
  { slug: "rectification-acte", fr: "Rectifier ou reconstituer un acte", sum: "Repères pour rectifier ou reconstituer un acte; procédure à confirmer.", category: "État civil", icon: "pencil", primary: true, qs: [
    { key: "docType", type: "single", fr: "Quel acte est concerné ?", opts: [["birth", "Acte de naissance"], ["marriage", "Acte de mariage"], ["death", "Acte de décès"]] },
    { key: "problem", type: "single", fr: "Quel est le problème ?", opts: [["error", "L'acte contient une erreur"], ["lost", "L'acte est perdu ou détruit"]] },
    { key: "oldCopy", type: "single", fr: "Avez-vous une ancienne copie ?", opts: YN.slice(0, 2) },
    { key: "proof", type: "single", fr: "Avez-vous un document qui prouve les informations correctes ?", opts: YN.slice(0, 2) },
    { key: "courtStarted", type: "single", fr: "Avez-vous déjà engagé une procédure devant un tribunal ?", opts: YN } ] },
  { slug: "legalisation", fr: "Légaliser un document", sum: "Repères pour une copie conforme ou une signature; service habilité à confirmer.", category: "Documents", icon: "stamp", primary: false, qs: [
    { key: "kind", type: "single", fr: "Quelle légalisation souhaitez-vous ?", opts: [["copy", "Copie conforme à l'original"], ["signature", "Certification de signature"], ["other", "Autre / je ne sais pas"]] } ] },
  { slug: "cnib", fr: "CNIB : information", sum: "Repères pour une première demande ou un renouvellement; exigences à confirmer.", category: "Identité", icon: "card", primary: false, qs: [
    { key: "kind", type: "single", fr: "Quelle démarche ?", opts: [["first", "Première CNIB"], ["renew", "Renouvellement"]] },
    { key: "sector", type: "sector", fr: "Dans quel secteur vous trouvez-vous ?" } ] },
  { slug: "extrait-naissance", fr: "Extrait de naissance", sum: "Demande d’extrait; centre d’état civil et pièces à confirmer.", category: "État civil", icon: "file", primary: false, qs: [
    { key: "registeredKnown", type: "single", fr: "Connaissez-vous la commune ou le centre où la naissance a été enregistrée ?", opts: YN },
    { key: "actNumber", type: "single", fr: "Avez-vous le numéro de l'acte ?", opts: YN.slice(0, 2) },
    { key: "residenceSector", type: "sector", fr: "Dans quel secteur habitez-vous actuellement ?" } ] },
  { slug: "capital-deces", fr: "Réclamation capital décès", sum: "Repères de réclamation; organisme et conditions à confirmer.", category: "Information", icon: "leaf", primary: false, qs: [
    { key: "goal", type: "single", fr: "Que souhaitez-vous faire ?", opts: [["claim", "Déposer une réclamation"], ["docs", "Connaître les pièces à fournir"]] } ] },
];
