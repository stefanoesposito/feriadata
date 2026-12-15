import type { Giorno } from './data.js'

/**
 * Data della Pasqua (calendario gregoriano) con l'algoritmo anonimo
 * gregoriano (Meeus/Jones/Butcher). Valido per qualsiasi anno dal 1583.
 */
export function pasqua(anno: number): Giorno {
  if (!Number.isInteger(anno) || anno < 1583) {
    throw new RangeError('feriadata: la Pasqua è calcolabile solo per anni gregoriani (dal 1583)')
  }
  const a = anno % 19
  const b = Math.floor(anno / 100)
  const c = anno % 100
  const d = Math.floor(b / 4)
  const e = b % 4
  const f = Math.floor((b + 8) / 25)
  const g = Math.floor((b - f + 1) / 3)
  const h = (19 * a + b - d - g + 15) % 30
  const i = Math.floor(c / 4)
  const k = c % 4
  const l = (32 + 2 * e + 2 * i - h - k) % 7
  const m = Math.floor((a + 11 * h + 22 * l) / 451)
  const mese = Math.floor((h + l - 7 * m + 114) / 31)
  const giorno = ((h + l - 7 * m + 114) % 31) + 1
  return { anno, mese, giorno }
}
