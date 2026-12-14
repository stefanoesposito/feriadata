import Ajv2020 from 'ajv/dist/2020.js'
import datiJson from '../data/patroni.json'
import schema from '../data/patroni.schema.json'
import { describe, expect, it } from 'vitest'
import { iso } from '../src/data.js'
import { risolviData } from '../src/regole.js'

const dati = datiJson as unknown as Array<{
  istat: string
  comune: string
  patroni: Array<Record<string, unknown>>
  fonte: { verificatoIl: string }
}>

describe('data/patroni.json', () => {
  it('rispetta lo schema', () => {
    const ajv = new Ajv2020({ allErrors: true })
    const valida = ajv.compile(schema)
    const ok = valida(dati)
    expect(ok, JSON.stringify(valida.errors, null, 2)).toBe(true)
  })

  it('codici ISTAT unici e in ordine', () => {
    const codici = dati.map((v) => v.istat)
    expect(new Set(codici).size).toBe(codici.length)
    expect(codici).toEqual([...codici].sort())
  })

  it('ogni data esiste davvero (es. niente 31 febbraio) negli anni 2000-2100', () => {
    for (const v of dati) {
      for (const p of v.patroni) {
        for (const anno of [2000, 2024, 2027, 2100]) {
          expect(() => risolviData(p as never, anno), `${v.comune}: ${p.nome}`).not.toThrow()
        }
      }
    }
  })

  it('le date di verifica non sono nel futuro', () => {
    const oggi = iso({ anno: new Date().getFullYear(), mese: new Date().getMonth() + 1, giorno: new Date().getDate() })
    for (const v of dati) expect(v.fonte.verificatoIl <= oggi, v.comune).toBe(true)
  })
})

describe('lo schema blocca i dati sbagliati', () => {
  const valida = new Ajv2020({ allErrors: true }).compile(schema)
  const base = {
    istat: '063049',
    comune: 'Napoli',
    provincia: 'NA',
    patroni: [{ nome: 'San Gennaro', tipo: 'fissa', mese: 9, giorno: 19 }],
    fonte: { ente: 'Comune di Napoli', url: 'https://www.comune.napoli.it/', verificatoIl: '2026-12-14' },
  }

  it('accetta una voce corretta', () => {
    expect(valida([base])).toBe(true)
  })

  it.each([
    ['senza fonte', { ...base, fonte: undefined }],
    ['mese 13', { ...base, patroni: [{ nome: 'X', tipo: 'fissa', mese: 13, giorno: 1 }] }],
    ['tipo sconosciuto', { ...base, patroni: [{ nome: 'X', tipo: 'mobile', mese: 5 }] }],
    ['campi del tipo sbagliato', { ...base, patroni: [{ nome: 'X', tipo: 'fissa', giorni: 50 }] }],
    ['giorno della settimana scritto male', { ...base, patroni: [{ nome: 'X', tipo: 'giorno-settimana', mese: 5, giornoSettimana: 'mar', ordinale: 1 }] }],
    ['ISTAT corto', { ...base, istat: '63049' }],
    ['campo in più', { ...base, stato: 'verificato' }],
  ])('rifiuta: %s', (_nome, voce) => {
    expect(valida([JSON.parse(JSON.stringify(voce))])).toBe(false)
  })
})

describe('date annuali nel dataset', () => {
  it('ogni data documentata esiste davvero nel suo anno', () => {
    for (const v of dati) for (const p of v.patroni)
      if (p.tipo === 'annuale')
        for (const d of p.date as Array<{ anno: number }>)
          expect(() => risolviData(p as never, d.anno), `${v.comune} ${d.anno}`).not.toThrow()
  })
})

describe('lo schema accetta il tipo annuale', () => {
  it('voce annuale valida', () => {
    const valida = new Ajv2020({ allErrors: true }).compile(schema)
    const voce = {
      istat: '074001', comune: 'Brindisi', provincia: 'BR',
      patroni: [{ nome: 'Santi Teodoro e Lorenzo', tipo: 'annuale', date: [{ anno: 2026, mese: 9, giorno: 7 }] }],
      fonte: { ente: 'Comune di Brindisi', url: 'https://www.comune.brindisi.it/', verificatoIl: '2026-12-14' },
    }
    expect(valida([voce]), JSON.stringify(valida.errors)).toBe(true)
  })
})
