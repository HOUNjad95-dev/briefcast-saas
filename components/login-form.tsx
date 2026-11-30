'use client';
import Link from 'next/link';
import { Illu } from '@/components/illu';
import { TERMS_VERSION } from '@/lib/terms';
import { useState } from 'react';
import { createBrowserClient } from '@supabase/ssr';

export function LoginForm({ demo = false, demoEmail = '', demoPassword = '' }: { demo?: boolean; demoEmail?: string; demoPassword?: string }) {
  const [mode, setMode] = useState<'login'|'signup'>('login'); const [terms, setTerms] = useState(false);
  const [email, setEmail] = useState(demo ? demoEmail : ''); const [password, setPassword] = useState(demo ? demoPassword : '');
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState('');
  const supabase = demo ? null : createBrowserClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); if (!terms) { setMessage('Acceptez les conditions d’utilisation pour continuer.'); return; } setBusy(true); setMessage('');
    if (demo) {
      if (mode === 'signup') { setMessage('La création de compte est désactivée dans la démonstration.'); setBusy(false); return; }
      const r = await fetch('/api/demo/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password, termsVersion: TERMS_VERSION }) });
      if (!r.ok) { setMessage((await r.json().catch(() => ({}))).error || 'Connexion impossible.'); setBusy(false); return; }
      location.href = '/dashboard'; return;
    }
    if (!supabase) return;
    const result = mode === 'login'
      ? await supabase.auth.signInWithPassword({ email, password })
      : await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${location.origin}/auth/callback?next=/dashboard` } });
    if (result.error) setMessage(result.error.message);
    else if (mode === 'signup' && !result.data.session) setMessage('Compte créé. Vérifiez votre boîte e-mail pour confirmer votre adresse.');
    else location.href = '/dashboard';
    setBusy(false);
  }
  return <main className="flex min-h-screen items-center justify-center px-5 py-12"><div className="w-full max-w-md"><Link href="/" className="text-2xl font-black"><span className="text-brand">▥</span> BriefCast</Link><form onSubmit={submit} className="card mt-7 p-8"><Illu name="securite" size={96} className="mx-auto"/><p className="eyebrow">ESPACE SÉCURISÉ</p><h1 className="mt-2 text-3xl font-black">{mode==='login'?'Bon retour.':'Créer un compte.'}</h1><p className="muted mt-2 text-sm">{mode==='login'?'Connectez-vous à votre espace de réunions.':'Créez votre espace de travail BriefCast.'}</p><label className="label">Adresse e-mail</label><input aria-label="Adresse e-mail" className="field mt-2" type="email" autoComplete="email" required value={email} onChange={e=>setEmail(e.target.value)} /><label className="label">Mot de passe</label><input aria-label="Mot de passe" className="field mt-2" type="password" minLength={8} autoComplete={mode==='login'?'current-password':'new-password'} required value={password} onChange={e=>setPassword(e.target.value)} /><label className="mt-4 flex items-start gap-2 text-sm"><input type="checkbox" checked={terms} onChange={e=>setTerms(e.target.checked)} className="mt-1"/><span>J’ai lu et j’accepte les <Link href="/terms" className="font-bold text-brand underline">conditions d’utilisation</Link> (version du {TERMS_VERSION}).</span></label>{demo&&<p className="mt-4 rounded-lg bg-amber-50 p-3 text-sm text-amber-900">Démonstration : identifiants préremplis, données fictives remises à zéro au redémarrage.</p>}{message&&<p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700" role="alert">{message}</p>}<button className="btn mt-6 w-full" disabled={busy}>{busy?'Patientez…':mode==='login'?'Se connecter':'Créer mon compte'}</button><p className="muted mt-5 text-center text-sm">{mode==='login'?'Pas encore de compte ?':'Vous avez déjà un compte ?'} <button type="button" className="font-bold text-brand" onClick={()=>{setMode(mode==='login'?'signup':'login');setMessage('');}}>{mode==='login'?'Créer un compte':'Se connecter'}</button></p></form><p className="mt-6 text-center text-xs muted">Cette démonstration n’utilise qu’un cookie de session nécessaire et ne demande aucune donnée personnelle réelle. <Link href="/mentions-legales" className="quiet-link">Mentions légales</Link> · <Link href="/privacy" className="quiet-link">Confidentialité</Link> · <Link href="/cookies" className="quiet-link">Cookies</Link></p></div></main>;
}
