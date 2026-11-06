import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';

export const runtime = 'nodejs';
const schema = z.object({
  title: z.string().trim().min(2).max(140),
  agenda: z.string().max(5000).default(''),
  objectives: z.string().max(3000).default(''),
  participants: z.string().max(3000).default(''),
  audioPath: z.string().min(5).max(300),
  consent: z.literal(true),
});

export async function POST(request: Request) {
  try {
    const { user } = await getApiUser();
    const input = schema.parse(await request.json());
    const audioPath = input.audioPath;
    if (!audioPath.startsWith(`${user.id}/`) || audioPath.includes('..') || audioPath.startsWith('/')) {
      return NextResponse.json({ error: 'Chemin de fichier non autorisé.' }, { status: 403 });
    }
    const admin = getSupabaseAdmin();
    const { data: objectList, error: listError } = await admin.storage.from('meeting-audio').list(user.id, { search: audioPath.slice(user.id.length + 1), limit: 100 });
    if (listError || !objectList?.some(item => `${user.id}/${item.name}` === audioPath)) {
      return NextResponse.json({ error: 'Fichier audio introuvable dans votre espace privé.' }, { status: 404 });
    }
    const { data, error } = await admin.from('meetings').insert({
      user_id: user.id, title: input.title, agenda: input.agenda, objectives: input.objectives,
      participants: input.participants, consent_confirmed_at: new Date().toISOString(), audio_path: audioPath, status: 'uploaded',
    }).select('id').single();
    if (error) throw error;
    return NextResponse.json({ id: data.id }, { status: 201 });
  } catch (error) {
    const message = error instanceof Error ? error.message : 'Erreur serveur.';
    const status = message === 'AUTH_REQUIRED' ? 401 : error instanceof z.ZodError ? 400 : 500;
    console.error('[meetings:create]', error);
    return NextResponse.json({ error: message }, { status });
  }
}
