import { NextResponse } from 'next/server';
import { DEMO_COOKIE, DEMO_EMAIL, DEMO_PASSWORD, isDemo, recordTerms } from '@/lib/demo';
import { TERMS_VERSION } from '@/lib/terms';

export async function POST(request: Request) {
  if (!isDemo()) return NextResponse.json({ error: 'Indisponible.' }, { status: 404 });
  const body = await request.json().catch(() => ({})) as { email?: string; password?: string; termsVersion?: string };
  if (body.email?.trim().toLowerCase() !== DEMO_EMAIL || body.password !== DEMO_PASSWORD) return NextResponse.json({ error: 'Identifiants de démonstration incorrects.' }, { status: 401 });
  if (body.termsVersion !== TERMS_VERSION) return NextResponse.json({ error: 'Acceptez la dernière version des conditions d’utilisation.' }, { status: 400 });
  recordTerms(TERMS_VERSION);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_COOKIE, '1', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 8 });
  return response;
}
