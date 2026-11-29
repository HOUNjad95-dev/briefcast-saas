import { randomBytes } from 'node:crypto';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { shareUrl } from '@/lib/notice';

export function appBase(request: Request) {
  if (process.env.APP_URL && !process.env.APP_URL.includes('localhost')) return process.env.APP_URL;
  const host = request.headers.get('x-forwarded-host') || request.headers.get('host');
  const proto = request.headers.get('x-forwarded-proto') || (host && /^(localhost|127\.)/.test(host) ? 'http' : 'https');
  return host && !host.startsWith('0.0.0.0') ? `${proto}://${host}` : new URL(request.url).origin;
}

// Crée (ou relit) le lien de partage d'une réunion déjà validée par son propriétaire.
export async function ensureShareLink(request: Request, meetingId: string, userId: string): Promise<{ url?: string; error?: string; status?: number }> {
  const admin = getSupabaseAdmin();
  const { data: meeting } = await admin.from('meetings').select('id,reviewed_at,share_token,status').eq('id', meetingId).eq('user_id', userId).single();
  if (!meeting) return { error: 'Réunion introuvable.', status: 404 };
  if (meeting.status !== 'processed' || !meeting.reviewed_at) return { error: 'La synthèse doit être relue et validée avant diffusion.', status: 409 };
  let token = meeting.share_token as string | null;
  if (!token) {
    token = randomBytes(24).toString('base64url');
    const { error } = await admin.from('meetings').update({ share_token: token }).eq('id', meetingId).eq('user_id', userId);
    if (error) return { error: 'Lien de partage impossible à créer.', status: 500 };
  }
  return { url: shareUrl(appBase(request), token) };
}
