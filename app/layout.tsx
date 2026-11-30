import './globals.css';
import { aiIsLive, aiLimit } from '@/lib/ai';
import type { Metadata } from 'next';
import { isDemo } from '@/lib/demo';
export const metadata: Metadata = { title: 'BriefCast — Votre copilote IA de réunion', description: 'Transformez vos réunions en décisions, synthèses et actions concrètes.' };
export default function RootLayout({ children }: Readonly<{children: React.ReactNode}>) { return <html lang="fr"><body>{isDemo() && <div className="bg-amber-100 px-4 py-2 text-center text-xs font-semibold text-amber-900" role="region" aria-label="Avis de démonstration">{aiIsLive() ? 'Version de démonstration : données fictives uniquement, remises à zéro au redémarrage. La transcription et le résumé sont faits par une IA gratuite (Cloudflare Workers AI, États-Unis) : n’envoyez que des enregistrements fictifs. Plafond de ' + aiLimit() + ' traitements par jour, ensuite les textes marqués [DÉMO] sont simulés.' : 'Version de démonstration : données fictives, remises à zéro au redémarrage. Les textes générés marqués [DÉMO] ne viennent pas de l’enregistrement.'}</div>}{children}</body></html>; }
