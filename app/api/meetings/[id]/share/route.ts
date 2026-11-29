import { NextResponse } from 'next/server';
import { getApiUser } from '@/lib/auth';
import { getSupabaseAdmin } from '@/lib/supabase-admin';
import { ensureShareLink } from '@/lib/share';

export const runtime = 'nodejs';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await getApiUser();
    const { id } = await params;
    const result = await ensureShareLink(request, id, user.id);
    if (result.error) return NextResponse.json({ error: result.error }, { status: result.status || 400 });
    return NextResponse.json({ url: result.url });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === 'AUTH_REQUIRED' ? error.message : 'Lien de partage impossible.' }, { status: error instanceof Error && error.message === 'AUTH_REQUIRED' ? 401 : 500 });
  }
}

// Révoque le lien : les anciens liens cessent de fonctionner.
export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { user } = await getApiUser();
    const { id } = await params;
    const { error } = await getSupabaseAdmin().from('meetings').update({ share_token: null }).eq('id', id).eq('user_id', user.id);
    if (error) throw error;
    return NextResponse.json({ ok: true });
  } catch (error) {
    return NextResponse.json({ error: error instanceof Error && error.message === 'AUTH_REQUIRED' ? error.message : 'Révocation impossible.' }, { status: error instanceof Error && error.message === 'AUTH_REQUIRED' ? 401 : 500 });
  }
}
