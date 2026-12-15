/**
 * Gestione delle date "di calendario" (giorno, mese, anno) senza fusi orari.
 *
 * Un giorno festivo è un concetto di calendario, non un istante: per evitare
 * gli errori classici dei fusi orari (il 25 dicembre che diventa il 24 alle 23:00
 * in UTC) la libreria lavora sempre con giorno, mese e anno, e conta i giorni in UTC.
 */

/** Una data accettata in ingresso: stringa `YYYY-MM-DD` oppure oggetto `Date`. */
export type DataInput = string | Date

/** Giorno di calendario: anno, mese (1-12), giorno (1-31). */
export interface Giorno {
  anno: number
  mese: number
  giorno: number
}

const ISO = /^(\d{4})-(\d{2})-(\d{2})$/

/**
 * Converte l'input in un giorno di calendario.
 * - Le stringhe devono essere nel formato `YYYY-MM-DD`.
 * - Gli oggetti `Date` vengono letti nel fuso orario locale di chi esegue il codice
 *   (`getFullYear`, `getMonth`, `getDate`), cioè il giorno che l'utente vede.
 */
export function aGiorno(input: DataInput): Giorno {
  if (input instanceof Date) {
    if (Number.isNaN(input.getTime())) throw new RangeError('feriadata: data non valida')
    return { anno: input.getFullYear(), mese: input.getMonth() + 1, giorno: input.getDate() }
  }
  const m = ISO.exec(input)
  if (!m) throw new RangeError(`feriadata: formato data non valido "${input}", atteso YYYY-MM-DD`)
  const g = { anno: Number(m[1]), mese: Number(m[2]), giorno: Number(m[3]) }
  const verifica = new Date(Date.UTC(g.anno, g.mese - 1, g.giorno))
  if (verifica.getUTCMonth() !== g.mese - 1 || verifica.getUTCDate() !== g.giorno) {
    throw new RangeError(`feriadata: data inesistente "${input}"`)
  }
  return g
}

/** Numero di giorni dal 1970-01-01, utile per contare e confrontare. */
export function numeroGiorno(g: Giorno): number {
  return Date.UTC(g.anno, g.mese - 1, g.giorno) / 86_400_000
}

/** Inverso di `numeroGiorno`. */
export function daNumero(n: number): Giorno {
  const d = new Date(n * 86_400_000)
  return { anno: d.getUTCFullYear(), mese: d.getUTCMonth() + 1, giorno: d.getUTCDate() }
}

/** Giorno della settimana: 0 = domenica, 6 = sabato. */
export function giornoSettimana(g: Giorno): number {
  return new Date(Date.UTC(g.anno, g.mese - 1, g.giorno)).getUTCDay()
}

/** Formatta come `YYYY-MM-DD`. */
export function iso(g: Giorno): string {
  const p = (n: number) => String(n).padStart(2, '0')
  return `${g.anno}-${p(g.mese)}-${p(g.giorno)}`
}

/** Formatta come `MM-DD`, la chiave usata per le ricorrenze annuali. */
export function meseGiorno(g: Giorno): string {
  return iso(g).slice(5)
}

export function aggiungiGiorni(g: Giorno, n: number): Giorno {
  return daNumero(numeroGiorno(g) + n)
}
