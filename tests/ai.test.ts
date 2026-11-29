import { describe, expect, it } from 'vitest';
import { chunkText, mergeOutputs, parseModelJson } from '@/lib/ai';

describe('chunkText', () => {
  it('garde un texte court en un seul morceau', () => { expect(chunkText('Bonjour tout le monde.')).toEqual(['Bonjour tout le monde.']); });
  it('découpe un long texte sans rien perdre', () => {
    const text = Array.from({ length: 2000 }, (_, i) => `Phrase numéro ${i}.`).join(' ');
    const chunks = chunkText(text, 1000);
    expect(chunks.length).toBeGreaterThan(5);
    expect(chunks.every(c => c.length <= 1000)).toBe(true);
    expect(chunks.join(' ').replace(/\s+/g, ' ')).toBe(text);
  });
  it('renvoie une liste vide pour un texte vide', () => { expect(chunkText('   ')).toEqual([]); });
});

describe('parseModelJson', () => {
  it('lit un JSON entouré de texte', () => {
    const out = parseModelJson('Voici : {"summary":"ok","decisions":["a"],"actions":[{"task":"t"}],"key_points":[]} fin');
    expect(out.summary).toBe('ok');
    expect(out.actions[0]).toMatchObject({ task: 't', owner: null, due_date: null, status: 'todo' });
  });
  it('refuse une réponse sans JSON', () => { expect(() => parseModelJson('pas de json')).toThrow('illisible'); });
});

describe('mergeOutputs', () => {
  it('fusionne sans doublons', () => {
    const base = { summary: 'A', decisions: ['d1'], key_points: ['k'], actions: [] };
    const merged = mergeOutputs([base, { ...base, summary: 'B', decisions: ['d1', 'd2'] }]);
    expect(merged.summary).toBe('A\n\nB');
    expect(merged.decisions).toEqual(['d1', 'd2']);
  });
});
