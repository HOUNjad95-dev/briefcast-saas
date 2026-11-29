import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { DEMO_COOKIE, DEMO_USER_ID, isDemo } from '@/lib/demo';

export async function GET() {
  if (!isDemo()) return NextResponse.json({ error: 'Indisponible.' }, { status: 404 });
  const jar = await cookies();
  if (jar.get(DEMO_COOKIE)?.value !== '1') return NextResponse.json({ user: null }, { status: 401 });
  return NextResponse.json({ user: { id: DEMO_USER_ID } });
}
