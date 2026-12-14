import { aGiorno, aggiungiGiorni, daNumero, giornoSettimana, numeroGiorno, type Giorno } from './data.js'
import { pasqua } from './pasqua.js'

/** Giorni della settimana come si scrivono nei dati (accenti facoltativi). */
const GIORNI: Record<string, number> = {
  domenica: 0,
  lunedi: 1,
  martedi: 2,
  mercoledi: 3,
  giovedi: 4,
  venerdi: 5,
  sabato: 6,
}

/**
 * Data di una festa che cambia ogni anno.
 *
 * - `{ "mese": 5, "giornoSettimana": "martedì", "ordinale": 1 }` → primo martedì di maggio
 * - `{ "mese": 5, "giornoSettimana": "domenica", "ordinale": -1 }` → ultima domenica di maggio
 * - `{ "pasqua": 50 }` → 50 giorni dopo Pasqua (Lunedì di Pentecoste)
 */
export type RegolaData =
  | { mese: number; giornoSettimana: string; ordinale: 1 | 2 | 3 | 4 | 5 | -1 }
  | { pasqua: number }

/** Data di una festa: fissa (`MM-DD`) oppure calcolata con una regola. */
export type DataFesta = string | RegolaData

function senzaAccenti(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

/**
 * Calcola il giorno della festa per l'anno indicato.
 * Restituisce `undefined` se la regola non produce una data in quell'anno
 * (per esempio il quinto martedì di un mese che ne ha solo quattro).
 */
export function risolviData(data: DataFesta, anno: number): Giorno | undefined {
  if (typeof data === 'string') return aGiorno(`${anno}-${data}`)

  if ('pasqua' in data) {
    if (!Number.isInteger(data.pasqua)) throw new RangeError('festivo: "pasqua" deve essere un intero')
    return aggiungiGiorni(pasqua(anno), data.pasqua)
  }

  const { mese, giornoSettimana: nome, ordinale } = data
  const dow = GIORNI[senzaAccenti(nome)]
  if (!Number.isInteger(mese) || mese < 1 || mese > 12) throw new RangeError(`festivo: mese non valido (${mese})`)
  if (dow === undefined) throw new RangeError(`festivo: giorno della settimana non valido ("${nome}")`)
  if (![1, 2, 3, 4, 5, -1].includes(ordinale)) throw new RangeError(`festivo: ordinale non valido (${ordinale})`)

  if (ordinale === -1) {
    // Ultimo giorno del mese, poi indietro fino al giorno della settimana cercato.
    const ultimo = daNumero(numeroGiorno({ anno: mese === 12 ? anno + 1 : anno, mese: (mese % 12) + 1, giorno: 1 }) - 1)
    return aggiungiGiorni(ultimo, -((giornoSettimana(ultimo) - dow + 7) % 7))
  }

  const primo: Giorno = { anno, mese, giorno: 1 }
  const risultato = aggiungiGiorni(primo, ((dow - giornoSettimana(primo) + 7) % 7) + (ordinale - 1) * 7)
  return risultato.mese === mese ? risultato : undefined
}
