import { describe, expect, it } from 'vitest'
import {
  aggiungiGiorniLavorativi,
  dataPasqua,
  festivita,
  festivitaDel,
  giorniLavorativi,
  isFestivo,
  isLavorativo,
  patroniDi,
  prossimoGiornoLavorativo,
  scadenza,
} from '../src/index.js'

describe('dataPasqua', () => {
  it.each([
    [2000, '2000-04-23'],
    [2024, '2024-03-31'],
    [2025, '2025-04-20'],
    [2026, '2026-04-05'],
    [2027, '2027-03-28'],
    [2038, '2038-04-25'],
  ])('%i → %s', (anno, attesa) => {
    expect(dataPasqua(anno)).toBe(attesa)
  })
})

describe('festività nazionali', () => {
  it('un anno recente ha 13 festività nazionali (Pasqua compresa)', () => {
    expect(festivita(2027)).toHaveLength(13)
  })

  it('San Francesco (4 ottobre) è festivo solo dal 2026', () => {
    expect(isFestivo('2025-10-04')).toBe(false) // sabato, e nel 2025 non era festa
    expect(festivitaDel('2025-10-04')).toHaveLength(0)
    expect(festivitaDel('2026-10-04').map((f) => f.nome)).toContain("San Francesco d'Assisi, patrono d'Italia")
    expect(isFestivo('2027-10-04')).toBe(true)
    expect(isLavorativo('2027-10-04')).toBe(false)
  })

  it('il 2 giugno è festivo solo dal 2001', () => {
    expect(isFestivo('2000-06-02')).toBe(false)
    expect(isFestivo('2001-06-02')).toBe(true)
  })

  it('Pasquetta è festiva', () => {
    expect(isFestivo('2027-03-29')).toBe(true)
  })

  it('rifiuta gli anni prima del 2000', () => {
    expect(() => festivita(1999)).toThrow(RangeError)
  })
})

describe('giorni lavorativi', () => {
  // Valori confrontati con calendari pubblicati (254 giorni lavorativi sia nel 2026 sia nel 2027).
  it('il 2026 ha 254 giorni lavorativi', () => {
    expect(giorniLavorativi('2026-01-01', '2026-12-31')).toBe(254)
  })

  it('il 2027 ha 254 giorni lavorativi', () => {
    expect(giorniLavorativi('2027-01-01', '2027-12-31')).toBe(254)
  })

  it('con il patrono di Napoli (19 settembre 2027, domenica) il conto non cambia', () => {
    expect(giorniLavorativi('2027-01-01', '2027-12-31', { comune: '063049' })).toBe(254)
  })

  it('con il patrono di Milano (7 dicembre 2027, martedì) il conto scende di uno', () => {
    expect(giorniLavorativi('2027-01-01', '2027-12-31', { comune: '015146' })).toBe(253)
  })

  it('il sabato lavorativo aggiunge i sabati non festivi', () => {
    const base = giorniLavorativi('2027-01-01', '2027-01-31')
    const conSabato = giorniLavorativi('2027-01-01', '2027-01-31', { sabatoLavorativo: true })
    expect(conSabato - base).toBe(5)
  })

  it('le chiusure aggiuntive vengono escluse', () => {
    expect(isLavorativo('2027-12-24')).toBe(true)
    expect(isLavorativo('2027-12-24', { chiusure: ['2027-12-24'] })).toBe(false)
  })

  it('intervallo invertito → 0', () => {
    expect(giorniLavorativi('2027-12-31', '2027-01-01')).toBe(0)
  })

  it('aggiunge e sottrae giorni lavorativi', () => {
    expect(aggiungiGiorniLavorativi('2027-12-23', 2)).toBe('2027-12-27')
    expect(aggiungiGiorniLavorativi('2027-12-27', -2)).toBe('2027-12-23')
  })

  it('prossimo giorno lavorativo', () => {
    expect(prossimoGiornoLavorativo('2027-12-25')).toBe('2027-12-27')
    expect(prossimoGiornoLavorativo('2027-12-27')).toBe('2027-12-27')
    expect(prossimoGiornoLavorativo('2027-12-27', { includiOggi: false })).toBe('2027-12-28')
  })
})

describe('scadenze', () => {
  it('una scadenza di sabato resta valida, salvo slittaSabato', () => {
    expect(scadenza('2027-01-16')).toBe('2027-01-16')
    expect(scadenza('2027-01-16', { slittaSabato: true })).toBe('2027-01-18')
  })

  it('una scadenza in un festivo slitta al giorno utile successivo', () => {
    expect(scadenza('2027-08-15')).toBe('2027-08-16')
  })
})

describe('patroni', () => {
  it('restituisce i patroni con provincia e fonte', () => {
    const napoli = patroniDi('63049')
    expect(napoli?.comune).toBe('Napoli')
    expect(napoli?.provincia).toBe('NA')
    expect(napoli?.patroni[0]).toMatchObject({ nome: 'San Gennaro', tipo: 'fissa', mese: 9, giorno: 19 })
    expect(napoli?.fonte.ente).toBe('Comune di Napoli')
    expect(napoli?.fonte.url).toMatch(/^https:\/\/www\.comune\.napoli\.it\//)
  })

  it('il patrono del comune è festivo solo se si indica il comune', () => {
    expect(isFestivo('2028-09-19')).toBe(false)
    expect(isFestivo('2028-09-19', { comune: '063049' })).toBe(true)
  })

  it('in modalità strict usa i dati verificati e rifiuta i comuni mancanti', () => {
    expect(isFestivo('2028-09-19', { comune: '063049', strict: true })).toBe(true)
    expect(isFestivo('2028-06-29', { comune: '058091', strict: true })).toBe(true)
    expect(() => isFestivo('2028-09-19', { comune: '999999', strict: true })).toThrow(/non presente/)
  })

  it('patronoOverride sostituisce il dato del dataset', () => {
    expect(isFestivo('2028-09-20', { comune: '063049', patronoOverride: ['09-20'] })).toBe(true)
    expect(isFestivo('2028-09-19', { comune: '063049', patronoOverride: ['09-20'] })).toBe(false)
  })

  it('un comune non presente viene ignorato senza strict', () => {
    expect(isFestivo('2028-09-19', { comune: '999999' })).toBe(false)
  })
})

describe('input', () => {
  it('accetta oggetti Date letti nel fuso locale', () => {
    expect(isFestivo(new Date(2027, 11, 25))).toBe(true)
  })

  it('rifiuta formati e date non valide', () => {
    expect(() => isFestivo('25/12/2027')).toThrow(RangeError)
    expect(() => isFestivo('2027-02-30')).toThrow(RangeError)
  })
})
