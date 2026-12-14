#!/usr/bin/env node
/**
 * Crea data/capoluoghi.md: l'elenco di lavoro dei capoluoghi di provincia
 * (e di città metropolitana / libero consorzio) da verificare.
 *
 * - L'elenco dei capoluoghi viene dal file ufficiale ISTAT dei comuni.
 * - Per ogni capoluogo mostra la bozza di Wikidata (data/bozza-wikidata.json)
 *   e lo stato attuale in data/patroni.json.
 *
 * Uso: npm run dati:capoluoghi   (prima lancia npm run dati:bozza)
 */
import { readFile, writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const ISTAT_CSV = 'https://www.istat.it/storage/codici-unita-amministrative/Elenco-comuni-italiani.csv'

/** Legge il CSV ISTAT (separatore `;`) e restituisce i capoluoghi { istat, comune }. */
/**
 * Legge un CSV con separatore `;` rispettando le virgolette: un campo tra
 * virgolette può contenere `;`, a capo e virgolette raddoppiate (`""`).
 */
export function leggiCsv(testo, separatore = ';') {
  const righe = []
  let riga = []
  let campo = ''
  let tra = false
  const t = testo.replace(/^\uFEFF/, '')
  for (let i = 0; i < t.length; i++) {
    const ch = t[i]
    if (tra) {
      if (ch === '"' && t[i + 1] === '"') { campo += '"'; i++ }
      else if (ch === '"') tra = false
      else campo += ch
    } else if (ch === '"') tra = true
    else if (ch === separatore) { riga.push(campo); campo = '' }
    else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && t[i + 1] === '\n') i++
      riga.push(campo); campo = ''
      if (riga.some((c) => c.trim() !== '')) righe.push(riga)
      riga = []
    } else campo += ch
  }
  riga.push(campo)
  if (riga.some((c) => c.trim() !== '')) righe.push(riga)
  return righe
}

/** Legge il CSV ISTAT e restituisce i capoluoghi { istat, comune }, ordinati per nome. */
export function capoluoghiDaCsv(testo) {
  if (/^\s*<(!doctype|html)/i.test(testo)) {
    throw new Error('Formato del CSV ISTAT non riconosciuto: è arrivata una pagina HTML invece del CSV')
  }
  const righe = leggiCsv(testo)
  // Le intestazioni ISTAT possono andare a capo: normalizziamo gli spazi.
  const intestazioneOriginale = (righe.shift() ?? []).map((c) => c.replace(/\s+/g, ' ').trim())
  const intestazione = intestazioneOriginale.map((c) => c.toLowerCase())
  const trova = (...parole) => intestazione.findIndex((c) => parole.every((p) => c.includes(p)))
  const colCodice = trova('codice', 'comune', 'alfanumerico')
  const colNome = intestazione.findIndex((c) => c.startsWith('denominazione') && c.includes('italian'))
  const colCapoluogo = trova('capoluogo')
  if (colCodice < 0 || colNome < 0 || colCapoluogo < 0) {
    throw new Error(
      'Formato del CSV ISTAT non riconosciuto: colonne mancanti. Intestazioni trovate:\n  ' +
        intestazioneOriginale.join('\n  '),
    )
  }
  return righe
    .map((c) => c.map((v) => v.trim()))
    .filter((c) => c[colCapoluogo] === '1')
    .map((c) => ({ istat: (c[colCodice] ?? '').padStart(6, '0'), comune: c[colNome] ?? '' }))
    .sort((a, b) => a.comune.localeCompare(b.comune, 'it'))
}

async function leggiJson(percorso, predefinito) {
  try {
    return JSON.parse(await readFile(new URL(percorso, import.meta.url), 'utf8'))
  } catch {
    return predefinito
  }
}

async function main() {
  console.log('Scarico l’elenco dei comuni dall’ISTAT…')
  const risposta = await fetch(ISTAT_CSV)
  if (!risposta.ok) throw new Error(`ISTAT ha risposto ${risposta.status} ${risposta.statusText}`)
  // Il file ISTAT è codificato in Windows-1252.
  const testo = new TextDecoder('windows-1252').decode(await risposta.arrayBuffer())
  const capoluoghi = capoluoghiDaCsv(testo)

  const bozza = new Map((await leggiJson('../data/bozza-wikidata.json', [])).map((v) => [v.istat, v]))
  const patroni = new Map((await leggiJson('../data/patroni.json', [])).map((v) => [v.istat, v]))

  const righe = capoluoghi.map(({ istat, comune }) => {
    const p = patroni.get(istat)
    const b = bozza.get(istat)
    const fatto = p?.stato === 'verificato'
    const santi = b?.patroni.map((s) => s.nome).join(', ') ?? '—'
    const date = b?.patroni.map((s) => s.data ?? (s.dateCandidate.join(' / ') || '?')).join(', ') ?? '—'
    return `| ${fatto ? '[x]' : '[ ]'} | ${comune} | ${istat} | ${santi} | ${date} |`
  })
  const verificati = capoluoghi.filter(({ istat }) => patroni.get(istat)?.stato === 'verificato').length

  const md = [
    '# Capoluoghi da verificare',
    '',
    `Verificati: **${verificati} su ${capoluoghi.length}**. Generato da \`npm run dati:capoluoghi\`.`,
    '',
    'Santo e data vengono dalla bozza di Wikidata: sono solo un punto di partenza.',
    'La data liturgica del santo non sempre coincide con la festa civile del comune.',
    '',
    '| | Comune | ISTAT | Santo (bozza) | Data (bozza) |',
    '|---|---|---|---|---|',
    ...righe,
    '',
  ].join('\n')

  await writeFile(new URL('../data/capoluoghi.md', import.meta.url), md)
  console.log(`Capoluoghi: ${capoluoghi.length}, verificati: ${verificati}`)
  console.log('Elenco scritto in data/capoluoghi.md')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
