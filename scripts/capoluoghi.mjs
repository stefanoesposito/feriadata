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
export function capoluoghiDaCsv(testo) {
  const righe = testo.split(/\r?\n/).filter((r) => r.trim() !== '')
  const intestazione = (righe.shift() ?? '').split(';').map((c) => c.trim().toLowerCase())
  const colCodice = intestazione.findIndex((c) => c.includes('codice comune formato alfanumerico'))
  const colNome = intestazione.findIndex((c) => c.startsWith('denominazione in italiano'))
  const colCapoluogo = intestazione.findIndex((c) => c.includes('capoluogo'))
  if (colCodice < 0 || colNome < 0 || colCapoluogo < 0) {
    throw new Error('Formato del CSV ISTAT non riconosciuto: colonne mancanti')
  }
  return righe
    .map((r) => r.split(';'))
    .filter((c) => c[colCapoluogo]?.trim() === '1')
    .map((c) => ({ istat: (c[colCodice] ?? '').trim().padStart(6, '0'), comune: (c[colNome] ?? '').trim() }))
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
