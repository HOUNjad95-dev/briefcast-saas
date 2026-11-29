import { describe, expect, it } from 'vitest';
import { buildNoticeText, whatsappLink, whatsappShortText } from '@/lib/notice';

const notice = { title: 'Comité', summary: 'Résumé', decisions: ['D1'], actions: [{ task: 'Faire X', owner: null, due_date: null }] };

describe('notice', () => {
  it('contient titre, synthèse, décisions, actions', () => {
    const t = buildNoticeText(notice);
    expect(t).toContain('Comité'); expect(t).toContain('• D1'); expect(t).toContain('Faire X - Responsable : À définir');
  });
  it('raccourcit pour WhatsApp en le disant', () => {
    const long = { ...notice, summary: 'a'.repeat(5000) };
    const t = whatsappShortText(long);
    expect(t.length).toBeLessThanOrEqual(1500); expect(t).toContain('raccourci');
  });
  it('construit un lien wa.me avec numéro nettoyé', () => {
    const l = whatsappLink(notice, '+229 01 23 45 67 89');
    expect(l.startsWith('https://wa.me/2290123456789?text=')).toBe(true);
    expect(decodeURIComponent(l.split('text=')[1])).toContain('Comité');
  });
  it('sans numéro valide, ouvre le choix du contact', () => { expect(whatsappLink(notice, '12').startsWith('https://wa.me/?text=')).toBe(true); });
});

import { mailtoLink } from '@/lib/notice';
describe('mailto', () => {
  it('encode sujet et corps', () => {
    const l = mailtoLink(notice, 'a@b.fr');
    expect(l.startsWith('mailto:a%40b.fr?subject=')).toBe(true);
    expect(decodeURIComponent(l)).toContain('Synthèse de réunion - Comité');
  });
});

import { alertText, shareUrl } from '@/lib/notice';
describe('alerte avec lien', () => {
  const link = 'https://app.exemple/s/abcdefghijklmnopqrstu';
  it('contient titre et lien, reste courte', () => {
    const t = alertText({ ...notice, summary: 'x'.repeat(3000) }, link);
    expect(t).toContain('Compte rendu validé : Comité'); expect(t).toContain(link); expect(t.length).toBeLessThan(800);
  });
  it('wa.me contient le lien', () => { expect(decodeURIComponent(whatsappLink(notice, '+22901234567', link))).toContain(link); });
  it('shareUrl normalise la base', () => { expect(shareUrl('https://a.b/', 'tok')).toBe('https://a.b/s/tok'); });
});
