export type LangCode = 'fr' | 'fon' | 'yo';
export const LANGUAGES: { code: LangCode; label: string; note: string }[] = [
  { code: 'fr', label: 'Français', note: 'Whisper via Cloudflare Workers AI (niveau gratuit à quota limité).' },
  { code: 'fon', label: 'Fon', note: 'Modèle MMS ajusté pour le fon via Hugging Face. Qualité limitée, relecture obligatoire.' },
  { code: 'yo', label: 'Yoruba (qualité limitée)', note: 'Whisper en mode yoruba. Qualité faible selon la recherche publiée, relecture obligatoire.' },
];
export const isLang = (v: unknown): v is LangCode => v === 'fr' || v === 'fon' || v === 'yo';
export const langLabel = (c: LangCode) => LANGUAGES.find(l => l.code === c)?.label || 'Français';
