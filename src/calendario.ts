import {
  aGiorno,
  aggiungiGiorni,
  giornoSettimana,
  iso,
  numeroGiorno,
  type DataInput,
  type Giorno,
} from './data.js'
import { ANNO_MINIMO, FESTIVITA_NAZIONALI, inVigore } from './nazionali.js'
import { normalizzaIstat, patroniDi, type StatoDato } from './patroni.js'
import { risolviData, type DataFesta } from './regole.js'

export interface Opzioni {
  /**
   * Codice ISTAT del comune: aggiunge la festa del santo patrono.
   * Se il comune non è nel dataset, il patrono viene ignorato (oppure si ha un errore con `strict`).
   */
  comune?: string
  /**
   * Con `true` vengono usati solo i patroni con stato `verificato`: se il dato del comune
   * manca o è da verificare, la funzione lancia un errore invece di tirare a indovinare.
   */
  strict?: boolean
  /** Il sabato conta come giorno lavorativo. Default: `false`. */
  sabatoLavorativo?: boolean
  /** Giorni di chiusura aggiuntivi (es. chiusure aziendali), formato `YYYY-MM-DD`. */
  chiusure?: readonly string[]
  /**
   * Sostituisce le date del patrono del dataset con queste: date fisse (`MM-DD`)
   * o regole (es. `{ mese: 5, giornoSettimana: 'martedì', ordinale: 1 }`).
   * Utile se il proprio contratto o accordo locale prevede una data diversa.
   */
  patronoOverride?: readonly DataFesta[]
}

export type TipoFestivita = 'nazionale' | 'patrono' | 'chiusura'

export type GiornoSettimana = 'domenica' | 'lunedì' | 'martedì' | 'mercoledì' | 'giovedì' | 'venerdì' | 'sabato'

const NOMI_GIORNI: readonly GiornoSettimana[] = ['domenica', 'lunedì', 'martedì', 'mercoledì', 'giovedì', 'venerdì', 'sabato']

export interface Festivita {
  /** Data in formato `YYYY-MM-DD`. */
  data: string
  nome: string
  tipo: TipoFestivita
  /** Giorno della settimana in cui cade, in italiano minuscolo (`'lunedì'`). */
  giornoSettimana: GiornoSettimana
  /**
   * `true` se cade in un giorno che altrimenti sarebbe lavorativo
   * (lunedì-venerdì, più il sabato con l'opzione `sabatoLavorativo`),
   * cioè se toglie davvero un giorno di lavoro.
   */
  infrasettimanale: boolean
  /** Solo per i patroni: affidabilità del dato. */
  stato?: StatoDato
  /** Riferimento normativo o link alla fonte, se disponibile. */
  fonte?: string
}

/** Festività prima di aggiungere i campi calcolati dalla data. */
type FestivitaBase = Omit<Festivita, 'giornoSettimana' | 'infrasettimanale'>

function completa(f: FestivitaBase, opzioni: Opzioni): Festivita {
  const dow = giornoSettimana(aGiorno(f.data))
  const infrasettimanale = dow !== 0 && (dow !== 6 || opzioni.sabatoLavorativo === true)
  return { ...f, giornoSettimana: NOMI_GIORNI[dow] as GiornoSettimana, infrasettimanale }
}

function controllaAnno(anno: number): void {
  if (anno < ANNO_MINIMO) {
    throw new RangeError(`festivo: anni supportati dal ${ANNO_MINIMO} in poi (richiesto ${anno})`)
  }
}

function festivitaPatrono(anno: number, opzioni: Opzioni): FestivitaBase[] {
  if (opzioni.comune === undefined) return []
  const istat = normalizzaIstat(opzioni.comune)

  if (opzioni.patronoOverride) {
    return opzioni.patronoOverride.flatMap((d) => {
      const g = risolviData(d, anno)
      return g ? [{ data: iso(g), nome: 'Santo patrono (impostato dall’utente)', tipo: 'patrono' as const, stato: 'verificato' as const }] : []
    })
  }

  const voce = patroniDi(istat)
  if (opzioni.strict && (!voce || voce.stato !== 'verificato')) {
    throw new Error(
      `festivo: patrono del comune ${istat} ${voce ? 'non ancora verificato' : 'non presente nel dataset'}. ` +
        'Usa `patronoOverride` oppure contribuisci al dataset.',
    )
  }
  if (!voce) return []
  return voce.patroni.flatMap((p) => {
    const g = risolviData(p.data, anno)
    if (!g) return []
    const f: FestivitaBase = {
      data: iso(g),
      nome: `${p.nome} (patrono di ${voce.comune})`,
      tipo: 'patrono',
      stato: voce.stato,
    }
    if (voce.fonte) f.fonte = voce.fonte
    return [f]
  })
}

/**
 * Tutte le festività di un anno, in ordine di data.
 * Include le festività nazionali in vigore quell'anno, il patrono del comune
 * (se indicato) e le chiusure aggiuntive. Le domeniche non sono elencate.
 */
export function festivita(anno: number, opzioni: Opzioni = {}): Festivita[] {
  controllaAnno(anno)
  const elenco: FestivitaBase[] = []

  for (const regola of FESTIVITA_NAZIONALI) {
    if (!inVigore(regola, anno)) continue
    const giorno: Giorno =
      typeof regola.data === 'string' ? aGiorno(`${anno}-${regola.data}`) : regola.data(anno)
    elenco.push({ data: iso(giorno), nome: regola.nome, tipo: 'nazionale', fonte: regola.fonte })
  }

  elenco.push(...festivitaPatrono(anno, opzioni))

  for (const c of opzioni.chiusure ?? []) {
    const g = aGiorno(c)
    if (g.anno === anno) elenco.push({ data: iso(g), nome: 'Chiusura', tipo: 'chiusura' })
  }

  return elenco.sort((a, b) => a.data.localeCompare(b.data)).map((f) => completa(f, opzioni))
}

/** Insieme delle date festive (`YYYY-MM-DD`) di un anno, per controlli veloci. */
function indiceFestivi(anno: number, opzioni: Opzioni): Set<string> {
  return new Set(festivita(anno, opzioni).map((f) => f.data))
}

/**
 * `true` se il giorno è festivo: domenica, festività nazionale,
 * patrono del comune (se indicato) o chiusura aggiuntiva.
 * Il sabato non è festivo (vedi `isLavorativo` per il sabato).
 */
export function isFestivo(data: DataInput, opzioni: Opzioni = {}): boolean {
  const g = aGiorno(data)
  if (giornoSettimana(g) === 0) return true
  return indiceFestivi(g.anno, opzioni).has(iso(g))
}

/** `true` se il giorno è lavorativo: non festivo e, salvo opzione, non sabato. */
export function isLavorativo(data: DataInput, opzioni: Opzioni = {}): boolean {
  const g = aGiorno(data)
  if (!opzioni.sabatoLavorativo && giornoSettimana(g) === 6) return false
  return !isFestivo(iso(g), opzioni)
}

/** Restituisce la festività (o le festività) che cadono in quel giorno. */
export function festivitaDel(data: DataInput, opzioni: Opzioni = {}): Festivita[] {
  const g = aGiorno(data)
  return festivita(g.anno, opzioni).filter((f) => f.data === iso(g))
}

/**
 * Perché un giorno non è lavorativo: l'elenco dei motivi, in ordine.
 * Restituisce un array vuoto se il giorno è lavorativo.
 *
 * `motivi('2026-10-04')` → `['domenica', "San Francesco d'Assisi, patrono d'Italia"]`
 */
export function motivi(data: DataInput, opzioni: Opzioni = {}): string[] {
  const g = aGiorno(data)
  const dow = giornoSettimana(g)
  const elenco: string[] = []
  if (dow === 0) elenco.push('domenica')
  if (dow === 6 && !opzioni.sabatoLavorativo) elenco.push('sabato')
  for (const f of festivitaDel(data, opzioni)) elenco.push(f.nome)
  return elenco
}

/**
 * Conta i giorni lavorativi tra due date, estremi inclusi.
 * Se `dal` è successiva ad `al` restituisce 0.
 */
export function giorniLavorativi(dal: DataInput, al: DataInput, opzioni: Opzioni = {}): number {
  const inizio = aGiorno(dal)
  const fine = aGiorno(al)
  const nInizio = numeroGiorno(inizio)
  const nFine = numeroGiorno(fine)
  if (nInizio > nFine) return 0

  const cache = new Map<number, Set<string>>()
  let conteggio = 0
  let g = inizio
  for (let n = nInizio; n <= nFine; n++) {
    const dow = giornoSettimana(g)
    const weekend = dow === 0 || (dow === 6 && !opzioni.sabatoLavorativo)
    if (!weekend) {
      let festivi = cache.get(g.anno)
      if (!festivi) {
        festivi = indiceFestivi(g.anno, opzioni)
        cache.set(g.anno, festivi)
      }
      if (!festivi.has(iso(g))) conteggio++
    }
    g = aggiungiGiorni(g, 1)
  }
  return conteggio
}

/**
 * Il primo giorno lavorativo a partire da `data`.
 * Con `includiOggi: true` (default) restituisce `data` stessa se è lavorativa.
 */
export function prossimoGiornoLavorativo(
  data: DataInput,
  opzioni: Opzioni & { includiOggi?: boolean } = {},
): string {
  let g = aGiorno(data)
  if (opzioni.includiOggi === false) g = aggiungiGiorni(g, 1)
  for (let i = 0; i < 366; i++) {
    if (isLavorativo(iso(g), opzioni)) return iso(g)
    g = aggiungiGiorni(g, 1)
  }
  throw new Error('festivo: nessun giorno lavorativo trovato entro un anno')
}

/**
 * Aggiunge (o sottrae, con `n` negativo) un numero di giorni lavorativi a una data.
 * `aggiungiGiorniLavorativi('2027-12-23', 2)` → `'2027-12-27'`.
 */
export function aggiungiGiorniLavorativi(data: DataInput, n: number, opzioni: Opzioni = {}): string {
  if (!Number.isInteger(n)) throw new RangeError('festivo: n deve essere un intero')
  let g = aGiorno(data)
  const passo = n >= 0 ? 1 : -1
  let restanti = Math.abs(n)
  while (restanti > 0) {
    g = aggiungiGiorni(g, passo)
    if (isLavorativo(iso(g), opzioni)) restanti--
  }
  return iso(g)
}

/**
 * Scadenza che slitta al primo giorno lavorativo successivo se cade in un giorno festivo.
 * Con `slittaSabato: true` slitta anche se cade di sabato, come avviene per molti
 * adempimenti fiscali. Verifica sempre la regola specifica della scadenza che gestisci.
 */
export function scadenza(
  data: DataInput,
  opzioni: Omit<Opzioni, 'sabatoLavorativo'> & { slittaSabato?: boolean } = {},
): string {
  const { slittaSabato = false, ...resto } = opzioni
  let g = aGiorno(data)
  for (let i = 0; i < 366; i++) {
    const sabato = giornoSettimana(g) === 6
    if (!isFestivo(iso(g), resto) && !(slittaSabato && sabato)) return iso(g)
    g = aggiungiGiorni(g, 1)
  }
  throw new Error('festivo: nessun giorno utile trovato entro un anno')
}

