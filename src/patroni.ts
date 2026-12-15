import datiPatroni from '../data/patroni.json'
import type { RegolaData } from './regole.js'

/** Un santo patrono e il giorno della sua festa civile nel comune. */
export type Patrono = { nome: string } & RegolaData

/** Da dove viene il dato e quando è stato controllato. */
export interface Fonte {
  /** Ente che pubblica la fonte (es. "Comune di Napoli", "Camera di commercio di Bologna"). */
  ente: string
  url: string
  /** Data dell'ultima verifica, `YYYY-MM-DD`. */
  verificatoIl: string
}

/**
 * I patroni di un comune. Nel dataset entrano solo dati verificati
 * su una fonte ufficiale (vedi CONTRIBUTING.md).
 */
export interface VocePatroni {
  /** Codice ISTAT del comune (6 cifre). */
  istat: string
  comune: string
  /** Sigla della provincia (es. "NA"). */
  provincia: string
  patroni: Patrono[]
  fonte: Fonte
}

const PATRONI: ReadonlyMap<string, VocePatroni> = new Map(
  (datiPatroni as unknown as VocePatroni[]).map((v) => [v.istat, v]),
)

/**
 * Restituisce i patroni di un comune con la fonte,
 * oppure `undefined` se il comune non è ancora nel dataset.
 */
export function patroniDi(istat: string): VocePatroni | undefined {
  return PATRONI.get(normalizzaIstat(istat))
}

/** Tutte le voci del dataset (utile per elenchi e statistiche di copertura). */
export function elencoPatroni(): readonly VocePatroni[] {
  return [...PATRONI.values()]
}

export function normalizzaIstat(istat: string): string {
  const pulito = istat.trim()
  if (!/^\d{1,6}$/.test(pulito)) {
    throw new RangeError(`feriadata: codice ISTAT non valido "${istat}"`)
  }
  return pulito.padStart(6, '0')
}
