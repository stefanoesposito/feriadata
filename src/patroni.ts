import datiPatroni from '../data/patroni.json'
import type { DataFesta } from './regole.js'

/** Affidabilità di un dato sui patroni. */
export type StatoDato = 'verificato' | 'da-verificare'

export interface Patrono {
  nome: string
  /** Giorno della festa: data fissa `MM-DD` oppure regola per le date mobili. */
  data: DataFesta
}

export interface VocePatroni {
  /** Codice ISTAT del comune (6 cifre). */
  istat: string
  comune: string
  patroni: Patrono[]
  stato: StatoDato
  /** Link alla fonte (statuto, delibera, sito del comune). `null` se manca. */
  fonte: string | null
}

const PATRONI: ReadonlyMap<string, VocePatroni> = new Map(
  (datiPatroni as unknown as VocePatroni[]).map((v) => [v.istat, v]),
)

/**
 * Restituisce i patroni di un comune, con lo stato del dato e la fonte,
 * oppure `undefined` se il comune non è ancora nel dataset.
 */
export function patroniDi(istat: string): VocePatroni | undefined {
  return PATRONI.get(normalizzaIstat(istat))
}

/** Tutte le voci del dataset (utile per statistiche di copertura). */
export function elencoPatroni(): readonly VocePatroni[] {
  return [...PATRONI.values()]
}

export function normalizzaIstat(istat: string): string {
  const pulito = istat.trim()
  if (!/^\d{1,6}$/.test(pulito)) {
    throw new RangeError(`festivo: codice ISTAT non valido "${istat}"`)
  }
  return pulito.padStart(6, '0')
}
