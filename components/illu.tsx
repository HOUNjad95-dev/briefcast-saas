import type { ReactNode } from 'react';

// Petits dessins originaux (SVG en ligne, aucune image externe, aucun coût). Décoratifs : masqués aux lecteurs d'écran.
export type IlluName = 'enregistrer' | 'resumer' | 'valider' | 'partager' | 'planning' | 'securite' | 'vide' | 'consentement' | 'donnees' | 'preparer' | 'whatsapp' | 'mail' | 'equipe' | 'canaux' | 'import' | 'langue';
const G = '#0f5132', Y = '#c9a227', L = '#e8f3ec', W = '#ffffff';
const base = { stroke: G, strokeWidth: 2.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };

const art: Record<IlluName, ReactNode> = {
  enregistrer: <><circle cx="48" cy="36" r="30" fill={L}/><rect x="40" y="12" width="16" height="30" rx="8" fill={W} {...base}/><path d="M32 36a16 16 0 0 0 32 0M48 52v8M40 60h16" {...base}/><path d="M20 30v12M14 34v4M76 30v12M82 34v4" stroke={Y} strokeWidth="2.6" strokeLinecap="round"/></>,
  resumer: <><circle cx="48" cy="36" r="30" fill={L}/><rect x="28" y="10" width="34" height="46" rx="4" fill={W} {...base}/><path d="M35 22h20M35 30h20M35 38h12" {...base}/><path d="M68 14l2.4 5.6L76 22l-5.6 2.4L68 30l-2.4-5.6L60 22l5.6-2.4z" fill={Y} stroke={Y} strokeWidth="1" strokeLinejoin="round"/></>,
  valider: <><circle cx="48" cy="36" r="30" fill={L}/><rect x="28" y="10" width="34" height="46" rx="4" fill={W} {...base}/><path d="M35 22h20M35 30h14" {...base}/><circle cx="62" cy="48" r="11" fill={Y}/><path d="M56.5 48.5l4 4 7-8" stroke={W} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>,
  partager: <><circle cx="48" cy="36" r="30" fill={L}/><path d="M22 34L72 14 56 58 44 42z" fill={W} {...base}/><path d="M44 42l28-28" {...base}/><path d="M24 54h10M20 46h8" stroke={Y} strokeWidth="2.6" strokeLinecap="round"/></>,
  planning: <><circle cx="48" cy="36" r="30" fill={L}/><rect x="24" y="16" width="48" height="42" rx="5" fill={W} {...base}/><path d="M24 28h48M36 10v10M60 10v10" {...base}/><path d="M33 40l4 4 7-8" stroke={Y} strokeWidth="2.8" fill="none" strokeLinecap="round" strokeLinejoin="round"/><path d="M52 40h12M33 51h31" {...base}/></>,
  securite: <><circle cx="48" cy="36" r="30" fill={L}/><path d="M48 10l20 8v14c0 14-9 22-20 27-11-5-20-13-20-27V18z" fill={W} {...base}/><path d="M39 35l7 7 12-14" stroke={Y} strokeWidth="3" fill="none" strokeLinecap="round" strokeLinejoin="round"/></>,
  vide: <><circle cx="48" cy="36" r="30" fill={L}/><path d="M22 40l8-20h36l8 20v14a4 4 0 0 1-4 4H26a4 4 0 0 1-4-4z" fill={W} {...base}/><path d="M22 40h18l3 6h10l3-6h18" {...base}/><path d="M48 8v6M36 11l3 5M60 11l-3 5" stroke={Y} strokeWidth="2.6" strokeLinecap="round"/></>,
  consentement: <><circle cx="48" cy="36" r="30" fill={L}/><circle cx="34" cy="28" r="7" fill={W} {...base}/><circle cx="62" cy="28" r="7" fill={W} {...base}/><path d="M22 54c0-8 5-13 12-13s12 5 12 13M50 54c0-8 5-13 12-13s12 5 12 13" {...base}/><path d="M42 10h12M48 6v8" stroke={Y} strokeWidth="2.6" strokeLinecap="round"/></>,
  donnees: <><circle cx="48" cy="36" r="30" fill={L}/><ellipse cx="48" cy="20" rx="18" ry="7" fill={W} {...base}/><path d="M30 20v28c0 4 8 7 18 7s18-3 18-7V20M30 34c0 4 8 7 18 7s18-3 18-7" {...base}/><path d="M66 10l4 4M70 10l-4 4" stroke={Y} strokeWidth="2.6" strokeLinecap="round"/></>,
  preparer: <><circle cx="48" cy="36" r="30" fill={L}/><rect x="26" y="12" width="38" height="46" rx="4" fill={W} {...base}/><path d="M34 24h6M44 24h14M34 34h6M44 34h14M34 44h6M44 44h8" {...base}/><path d="M62 52l10-10 4 4-10 10-6 2z" fill={Y} stroke={G} strokeWidth="1.8" strokeLinejoin="round"/></>,
  whatsapp: <><circle cx="48" cy="36" r="30" fill={L}/><path d="M24 54l4-12a20 20 0 1 1 8 8z" fill={W} {...base}/><path d="M40 28c0 8 6 14 14 14l3-4-5-3-3 2c-3-1-5-3-6-6l2-3-3-5z" fill={Y}/></>,
  mail: <><circle cx="48" cy="36" r="30" fill={L}/><rect x="22" y="20" width="52" height="34" rx="4" fill={W} {...base}/><path d="M24 24l24 17 24-17" {...base}/><circle cx="70" cy="22" r="5" fill={Y}/></>,
  equipe: <><circle cx="48" cy="36" r="30" fill={L}/><circle cx="48" cy="26" r="8" fill={W} {...base}/><circle cx="29" cy="32" r="6" fill={W} {...base}/><circle cx="67" cy="32" r="6" fill={W} {...base}/><path d="M34 56c0-9 6-15 14-15s14 6 14 15M18 54c0-6 4-10 10-10M78 54c0-6-4-10-10-10" {...base}/></>,
  canaux: <><circle cx="48" cy="36" r="30" fill={L}/><path d="M38 16l-6 40M58 16l-6 40M24 28h50M22 44h50" {...base}/><circle cx="72" cy="14" r="4" fill={Y}/></>,
  import: <><circle cx="48" cy="36" r="30" fill={L}/><path d="M28 46v8h40v-8" {...base}/><path d="M48 14v28M37 25l11-11 11 11" {...base}/><path d="M22 20h8M66 22h8" stroke={Y} strokeWidth="2.6" strokeLinecap="round"/></>,
  langue: <><circle cx="48" cy="36" r="30" fill={L}/><circle cx="48" cy="36" r="20" fill={W} {...base}/><path d="M28 36h40M48 16c-8 8-8 32 0 40M48 16c8 8 8 32 0 40" {...base}/><circle cx="68" cy="20" r="4" fill={Y}/></>,
};

export function Illu({ name, size = 72, className = '' }: { name: IlluName; size?: number; className?: string }) {
  return <svg viewBox="0 0 96 72" fill="none" width={size} height={size * 0.75} className={`bc-illu ${className}`} aria-hidden="true" focusable="false">{art[name]}</svg>;
}
