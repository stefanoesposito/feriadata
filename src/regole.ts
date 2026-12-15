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

/** Festa a data fissa: `{ tipo: 'fissa', mese: 9, giorno: 19 }`. */
export interface DataFissa {
  tipo: 'fissa'
  mese: number
  giorno: number
}

/**
 * Festa legata a un giorno della settimana del mese.
 * - `{ tipo: 'giorno-settimana', mese: 5, giornoSettimana: 'martedì', ordinale: 1 }` → primo martedì di maggio
 * - `ordinale: -1` → l'ultimo del mese
 * - `scostamento` (facoltativo) sposta di N giorni: con `giornoSettimana: 'domenica', ordinale: 1, scostamento: 1`
 *   si ottiene "il lunedì dopo la prima domenica".
 */
export interface DataGiornoSettimana {
  tipo: 'giorno-settimana'
  mese: number
  giornoSettimana: string
  ordinale: 1 | 2 | 3 | 4 | 5 | -1
  scostamento?: number
}

/** Festa legata alla Pasqua: `{ tipo: 'pasqua', giorni: 50 }` → Lunedì di Pentecoste. */
export interface DataPasqua {
  tipo: 'pasqua'
  giorni: number
}

/** Una data documentata per un anno preciso, con la sua fonte facoltativa. */
export interface DataDocumentata {
  anno: number
  mese: number
  giorno: number
  fonte?: { ente: string; url: string; verificatoIl: string }
}

/**
 * Festa senza una regola nota: solo le date documentate anno per anno.
 * Negli anni non elencati la festa **non** viene calcolata (niente supposizioni).
 * `{ tipo: 'annuale', date: [{ anno: 2026, mese: 9, giorno: 7 }] }`
 */
export interface DataAnnuale {
  tipo: 'annuale'
  date: readonly DataDocumentata[]
}

export type RegolaData = DataFissa | DataGiornoSettimana | DataPasqua | DataAnnuale

/**
 * Data di una festa. Oltre alle regole, per comodità in `patronoOverride`
 * si può passare una data fissa come stringa `MM-DD`.
 */
export type DataFesta = RegolaData | string

function senzaAccenti(s: string): string {
  return s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().trim()
}

function controllaMese(mese: number): void {
  if (!Number.isInteger(mese) || mese < 1 || mese > 12) throw new RangeError(`feriadata: mese non valido (${mese})`)
}

/** Se la regola è annuale, la data documentata per quell'anno (con la sua fonte). */
export function dataDocumentata(data: DataFesta, anno: number): DataDocumentata | undefined {
  return typeof data === 'object' && data.tipo === 'annuale' ? data.date.find((x) => x.anno === anno) : undefined
}

/**
 * Calcola il giorno della festa per l'anno indicato.
 * Restituisce `undefined` se la regola non produce una data in quell'anno
 * (per esempio il quinto martedì di un mese che ne ha solo quattro).
 */
export function risolviData(data: DataFesta, anno: number): Giorno | undefined {
  if (typeof data === 'string') return aGiorno(`${anno}-${data}`)

  switch (data.tipo) {
    case 'fissa': {
      controllaMese(data.mese)
      const p = (n: number) => String(n).padStart(2, '0')
      return aGiorno(`${anno}-${p(data.mese)}-${p(data.giorno)}`)
    }

    case 'pasqua':
      if (!Number.isInteger(data.giorni)) throw new RangeError('feriadata: "giorni" deve essere un intero')
      return aggiungiGiorni(pasqua(anno), data.giorni)

    case 'giorno-settimana': {
      const { mese, giornoSettimana: nome, ordinale, scostamento = 0 } = data
      controllaMese(mese)
      const dow = GIORNI[senzaAccenti(nome)]
      if (dow === undefined) throw new RangeError(`feriadata: giorno della settimana non valido ("${nome}")`)
      if (![1, 2, 3, 4, 5, -1].includes(ordinale)) throw new RangeError(`feriadata: ordinale non valido (${ordinale})`)
      if (!Number.isInteger(scostamento)) throw new RangeError('feriadata: "scostamento" deve essere un intero')

      let base: Giorno | undefined
      if (ordinale === -1) {
        const ultimo = daNumero(numeroGiorno({ anno: mese === 12 ? anno + 1 : anno, mese: (mese % 12) + 1, giorno: 1 }) - 1)
        base = aggiungiGiorni(ultimo, -((giornoSettimana(ultimo) - dow + 7) % 7))
      } else {
        const primo: Giorno = { anno, mese, giorno: 1 }
        const g = aggiungiGiorni(primo, ((dow - giornoSettimana(primo) + 7) % 7) + (ordinale - 1) * 7)
        base = g.mese === mese ? g : undefined
      }
      return base && aggiungiGiorni(base, scostamento)
    }

    case 'annuale': {
      const d = data.date.find((x) => x.anno === anno)
      if (!d) return undefined
      return risolviData({ tipo: 'fissa', mese: d.mese, giorno: d.giorno }, anno)
    }

    default:
      throw new RangeError(`feriadata: tipo di data non valido (${JSON.stringify(data)})`)
  }
}
