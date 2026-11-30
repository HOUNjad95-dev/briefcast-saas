import Link from 'next/link';
import { Illu } from '@/components/illu';
import type { ReactNode } from 'react';

// Adresse de contact publique de l'éditeur (Jaden). Vide tant que l'adresse dédiée n'existe pas.
export const CONTACT = '';
export function Contact() { return CONTACT ? <a className="font-bold text-brand underline" href={`mailto:${CONTACT}`}>{CONTACT}</a> : <b>contact à renseigner (adresse en cours de création)</b>; }
export const LEGAL_DATE = '29 novembre 2026';

export function LegalPage({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
  return <main className="mx-auto max-w-3xl px-6 py-16">
    <Link href="/" className="text-sm font-bold text-brand">← BriefCast</Link>
    <nav aria-label="Pages juridiques" className="mt-5 flex flex-wrap gap-x-5 gap-y-1 text-sm"><Link href="/mentions-legales" className="quiet-link">Mentions légales</Link><Link href="/privacy" className="quiet-link">Confidentialité</Link><Link href="/cookies" className="quiet-link">Cookies</Link><Link href="/terms" className="quiet-link">Conditions</Link></nav>
    <div className="mt-6 flex items-center gap-4"><Illu name={/confidentialit|cookies/i.test(title) ? 'donnees' : /conditions|CGU|utilisation/i.test(title) ? 'securite' : 'preparer'} size={84}/><h1 className="text-3xl font-black">{title}</h1></div>
    <p className="muted mt-3">{intro}</p>
    <p className="muted mt-2 text-xs">Dernière mise à jour : {LEGAL_DATE}. Ce texte décrit ce que fait réellement la démonstration en ligne. Il n’a pas été validé par un juriste.</p>
    <div className="card mt-8 space-y-6 p-6 leading-7">{children}</div>
  </main>;
}
export const H = ({ children }: { children: ReactNode }) => <h2 className="font-bold">{children}</h2>;
