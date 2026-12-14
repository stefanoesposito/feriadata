import { describe, expect, it } from 'vitest';
// @ts-expect-error script JS senza tipi
import { controlla, paroleChiave } from '../scripts/verifica-fonti.mjs';

describe('verifica-fonti', () => {
  it('trova nome e data', () => {
    const p = { nome: "Sant'Abbondio", tipo: 'fissa', mese: 8, giorno: 31 };
    expect(controlla('Uffici chiusi il 31 agosto per la festa di Sant’Abbondio', p)).toEqual({ nome: true, data: true });
    expect(controlla('chiusura 31/08 patrono Abbondio', p)).toEqual({ nome: true, data: true });
    expect(controlla('festa il 13 agosto', p)).toEqual({ nome: false, data: false });
  });
  it('ignora le parole generiche', () => {
    expect(paroleChiave('Madonna della Sacra Cintola')).toEqual(['sacra', 'cintola']);
  });
});

describe('verifica-fonti: avvisi generici', () => {
  it('accetta "Santo Patrono" al posto del nome', () => {
    const p = { nome: 'Sant’Eusebio', tipo: 'fissa', mese: 8, giorno: 1 };
    expect(controlla('Sede chiusa il 1° agosto per la festività del Santo Patrono', p)).toEqual({ nome: true, data: true });
  });
});
