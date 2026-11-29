import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { DEMO_COOKIE, DEMO_USER_ID, isDemo, storeFile } from '@/lib/demo';

export const runtime = 'nodejs';
export async function POST(request: Request) {
  if (!isDemo()) return NextResponse.json({ error: 'Indisponible.' }, { status: 404 });
  const jar = await cookies();
  if (jar.get(DEMO_COOKIE)?.value !== '1') return NextResponse.json({ error: 'Session expirée.' }, { status: 401 });
  const form = await request.formData();
  const path = String(form.get('path') || '');
  const file = form.get('file');
  if (!(file instanceof File) || !path.startsWith(`${DEMO_USER_ID}/`) || path.includes('..')) return NextResponse.json({ error: 'Fichier invalide.' }, { status: 400 });
  if (file.size < 1 || file.size > 25 * 1024 * 1024) return NextResponse.json({ error: 'Le fichier doit peser au maximum 25 Mo.' }, { status: 400 });
  storeFile(path, Buffer.from(await file.arrayBuffer()));
  return NextResponse.json({ ok: true });
}
