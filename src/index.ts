import { iso } from './data.js'
import { pasqua } from './pasqua.js'

export {
  aggiungiGiorniLavorativi,
  festivita,
  festivitaDel,
  giorniLavorativi,
  isFestivo,
  isLavorativo,
  motivi,
  prossimoGiornoLavorativo,
  scadenza,
  type Festivita,
  type GiornoSettimana,
  type Opzioni,
  type TipoFestivita,
} from './calendario.js'
export { ANNO_MINIMO, FESTIVITA_NAZIONALI, type RegolaNazionale } from './nazionali.js'
export { elencoPatroni, patroniDi, type Fonte, type Patrono, type VocePatroni } from './patroni.js'
export type { DataInput } from './data.js'
export type { DataAnnuale, DataDocumentata, DataFesta, DataFissa, DataGiornoSettimana, DataPasqua, RegolaData } from './regole.js'

/** Data della Pasqua per l'anno indicato, formato `YYYY-MM-DD`. */
export function dataPasqua(anno: number): string {
  return iso(pasqua(anno))
}
