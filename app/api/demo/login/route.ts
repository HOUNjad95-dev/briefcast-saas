import { NextResponse } from 'next/server';
import { DEMO_COOKIE, DEMO_EMAIL, DEMO_PASSWORD, isDemo } from '@/lib/demo';

export async function POST(request: Request) {
  if (!isDemo()) return NextResponse.json({ error: 'Indisponible.' }, { status: 404 });
  const body = await request.json().catch(() => ({})) as { email?: string; password?: string };
  if (body.email?.trim().toLowerCase() !== DEMO_EMAIL || body.password !== DEMO_PASSWORD) return NextResponse.json({ error: 'Identifiants de démonstration incorrects.' }, { status: 401 });
  const response = NextResponse.json({ ok: true });
  response.cookies.set(DEMO_COOKIE, '1', { httpOnly: true, sameSite: 'lax', path: '/', maxAge: 60 * 60 * 8 });
  return response;
}
