import { aggiungiGiorni, type Giorno } from './data.js'
import { pasqua } from './pasqua.js'

/** Primo anno per cui la libreria garantisce dati corretti. */
export const ANNO_MINIMO = 2000

/**
 * Una festività nazionale, con il periodo in cui è in vigore.
 * Le regole cambiano nel tempo: ogni voce dice da quale anno (ed eventualmente
 * fino a quale anno) vale, così i calcoli sugli anni passati restano corretti.
 */
export interface RegolaNazionale {
  id: string
  nome: string
  /** Data fissa `MM-DD`, oppure una funzione che calcola la data per l'anno. */
  data: string | ((anno: number) => Giorno)
  dal: number
  al?: number
  fonte: string
}

const fissa = (mmdd: string) => mmdd

export const FESTIVITA_NAZIONALI: readonly RegolaNazionale[] = [
  { id: 'capodanno', nome: 'Capodanno', data: fissa('01-01'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
  { id: 'epifania', nome: 'Epifania', data: fissa('01-06'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949; DPR 792/1985' },
  { id: 'pasqua', nome: 'Pasqua', data: (a) => pasqua(a), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
  {
    id: 'pasquetta',
    nome: "Lunedì dell'Angelo",
    data: (a) => aggiungiGiorni(pasqua(a), 1),
    dal: ANNO_MINIMO,
    fonte: 'Legge 260/1949',
  },
  { id: 'liberazione', nome: 'Festa della Liberazione', data: fissa('04-25'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
  { id: 'lavoro', nome: 'Festa del Lavoro', data: fissa('05-01'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
  {
    id: 'repubblica',
    nome: 'Festa della Repubblica',
    data: fissa('06-02'),
    // Dal 1977 al 2000 la festa era spostata alla prima domenica di giugno.
    dal: 2001,
    fonte: 'Legge 336/2000',
  },
  { id: 'ferragosto', nome: 'Assunzione (Ferragosto)', data: fissa('08-15'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
  {
    id: 'san-francesco',
    nome: "San Francesco d'Assisi, patrono d'Italia",
    data: fissa('10-04'),
    dal: 2026,
    fonte: 'Legge 151/2025',
  },
  { id: 'ognissanti', nome: 'Tutti i Santi', data: fissa('11-01'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
  { id: 'immacolata', nome: 'Immacolata Concezione', data: fissa('12-08'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
  { id: 'natale', nome: 'Natale', data: fissa('12-25'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
  { id: 'santo-stefano', nome: 'Santo Stefano', data: fissa('12-26'), dal: ANNO_MINIMO, fonte: 'Legge 260/1949' },
]

export function inVigore(regola: { dal: number; al?: number }, anno: number): boolean {
  return anno >= regola.dal && (regola.al === undefined || anno <= regola.al)
}
