#!/usr/bin/env node
/**
 * Scarica da Wikidata (licenza CC0) i santi patroni dei comuni italiani
 * e scrive una BOZZA in data/bozza-wikidata.json.
 *
 * La bozza NON finisce nella libreria: è un elenco di lavoro da verificare
 * sulle fonti primarie (statuti, delibere) prima di copiare una voce in
 * data/patroni.json. La data di Wikidata è quella liturgica del santo, che
 * non sempre coincide con la festa civile del comune.
 *
 * Uso: npm run dati:bozza
 */
import { writeFile } from 'node:fs/promises'
import { pathToFileURL } from 'node:url'

const ENDPOINT = 'https://query.wikidata.org/sparql'
const USER_AGENT = 'festivo-bozza-patroni/0.1 (https://github.com/stefanoesposito/festivo)'

// Comuni italiani attivi (Q747074) con codice ISTAT (P635) e santo patrono (P417).
// Per ogni santo, se presente, il giorno di festa (P841).
const QUERY_PATRONI = `
SELECT ?comune ?comuneLabel ?istat ?santo ?santoLabel ?festaLabel WHERE {
  ?comune wdt:P31 wd:Q747074 ;
          wdt:P635 ?istat ;
          wdt:P417 ?santo .
  FILTER NOT EXISTS { ?comune wdt:P576 ?soppresso }
  OPTIONAL { ?santo wdt:P841 ?festa . }
  SERVICE wikibase:label { bd:serviceParam wikibase:language "it,en". }
}`

const QUERY_TOTALE = `
SELECT (COUNT(DISTINCT ?comune) AS ?n) WHERE {
  ?comune wdt:P31 wd:Q747074 ; wdt:P635 ?istat .
  FILTER NOT EXISTS { ?comune wdt:P576 ?soppresso }
}`

const MESI = {
  gennaio: 1, febbraio: 2, marzo: 3, aprile: 4, maggio: 5, giugno: 6,
  luglio: 7, agosto: 8, settembre: 9, ottobre: 10, novembre: 11, dicembre: 12,
}

/** "24 giugno" → "06-24"; qualsiasi altro formato → null. */
export function daEtichettaGiorno(etichetta) {
  const m = /^(\d{1,2})\s+([a-z]+)$/i.exec((etichetta ?? '').trim())
  if (!m) return null
  const mese = MESI[m[2].toLowerCase()]
  const giorno = Number(m[1])
  if (!mese || giorno < 1 || giorno > 31) return null
  return `${String(mese).padStart(2, '0')}-${String(giorno).padStart(2, '0')}`
}

const attesa = (ms) => new Promise((r) => setTimeout(r, ms))

/** Interroga Wikidata via POST, riprovando su errori temporanei (429, 5xx). */
async function sparql(query, tentativi = 5) {
  for (let i = 1; i <= tentativi; i++) {
    const risposta = await fetch(ENDPOINT, {
      method: 'POST',
      headers: {
        Accept: 'application/sparql-results+json',
        'Content-Type': 'application/x-www-form-urlencoded',
        'User-Agent': USER_AGENT,
      },
      body: new URLSearchParams({ query, format: 'json' }),
    })
    if (risposta.ok) return (await risposta.json()).results.bindings
    const temporaneo = risposta.status === 429 || risposta.status >= 500
    if (!temporaneo || i === tentativi) {
      throw new Error(`Wikidata ha risposto ${risposta.status} ${risposta.statusText}`)
    }
    const secondi = Number(risposta.headers.get('retry-after')) || 5 * i
    console.log(`  Wikidata ${risposta.status}, riprovo tra ${secondi}s (tentativo ${i + 1}/${tentativi})…`)
    await attesa(secondi * 1000)
  }
}

const qid = (uri) => uri.split('/').pop()

async function main() {
  console.log('Interrogo Wikidata…')
  const righe = await sparql(QUERY_PATRONI)
  console.log(`  ${righe.length} righe ricevute, conto il totale dei comuni…`)
  const totale = await sparql(QUERY_TOTALE)
  const totaleComuni = Number(totale[0]?.n.value ?? 0)

  /** @type {Map<string, any>} */
  const perComune = new Map()
  for (const r of righe) {
    const istat = r.istat.value.trim().padStart(6, '0')
    if (!/^\d{6}$/.test(istat)) continue
    const voce = perComune.get(istat) ?? {
      istat,
      comune: r.comuneLabel.value,
      patroni: new Map(),
      wikidata: `https://www.wikidata.org/wiki/${qid(r.comune.value)}`,
    }
    const idSanto = qid(r.santo.value)
    const santo = voce.patroni.get(idSanto) ?? { nome: r.santoLabel.value, date: new Set() }
    const data = daEtichettaGiorno(r.festaLabel?.value)
    if (data) santo.date.add(data)
    voce.patroni.set(idSanto, santo)
    perComune.set(istat, voce)
  }

  const bozza = [...perComune.values()]
    .map((v) => ({
      istat: v.istat,
      comune: v.comune,
      patroni: [...v.patroni.values()].map((s) => ({
        nome: s.nome,
        // Una sola data: candidata. Nessuna o più date: da decidere a mano.
        data: s.date.size === 1 ? [...s.date][0] : null,
        dateCandidate: [...s.date].sort(),
      })),
      stato: 'da-verificare',
      fonte: null,
      wikidata: v.wikidata,
    }))
    .sort((a, b) => a.istat.localeCompare(b.istat))

  await writeFile(new URL('../data/bozza-wikidata.json', import.meta.url), JSON.stringify(bozza, null, 2) + '\n')

  const conData = bozza.filter((v) => v.patroni.every((p) => p.data !== null)).length
  const pct = (n) => (totaleComuni ? ((n / totaleComuni) * 100).toFixed(1) + '%' : '?')
  console.log(`Comuni attivi su Wikidata:          ${totaleComuni}`)
  console.log(`Con almeno un patrono:              ${bozza.length} (${pct(bozza.length)})`)
  console.log(`Con data unica per ogni patrono:    ${conData} (${pct(conData)})`)
  console.log('Bozza scritta in data/bozza-wikidata.json')
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main().catch((err) => {
    console.error(err)
    process.exit(1)
  })
}
