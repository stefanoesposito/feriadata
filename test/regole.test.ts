import { describe, expect, it } from 'vitest'
import { festivita, isFestivo } from '../src/index.js'
import { iso } from '../src/data.js'
import { risolviData } from '../src/regole.js'

const r = (d: Parameters<typeof risolviData>[0], anno: number) => {
  const g = risolviData(d, anno)
  return g ? iso(g) : undefined
}

describe('risolviData', () => {
  it('data fissa', () => {
    expect(r('09-19', 2027)).toBe('2027-09-19')
  })

  it('n-esimo giorno della settimana del mese', () => {
    expect(r({ mese: 5, giornoSettimana: 'martedì', ordinale: 1 }, 2027)).toBe('2027-05-04')
    expect(r({ mese: 5, giornoSettimana: 'martedi', ordinale: 1 }, 2028)).toBe('2028-05-02')
    expect(r({ mese: 9, giornoSettimana: 'domenica', ordinale: 3 }, 2027)).toBe('2027-09-19')
  })

  it('ultimo giorno della settimana del mese', () => {
    expect(r({ mese: 5, giornoSettimana: 'domenica', ordinale: -1 }, 2027)).toBe('2027-05-30')
    expect(r({ mese: 12, giornoSettimana: 'venerdì', ordinale: -1 }, 2027)).toBe('2027-12-31')
  })

  it('quinto giorno inesistente → nessuna data', () => {
    expect(r({ mese: 2, giornoSettimana: 'lunedì', ordinale: 5 }, 2027)).toBeUndefined()
  })

  it('giorni dopo Pasqua', () => {
    expect(r({ pasqua: 50 }, 2027)).toBe('2027-05-17')
  })

  it('valori non validi', () => {
    expect(() => r({ mese: 13, giornoSettimana: 'lunedì', ordinale: 1 }, 2027)).toThrow(RangeError)
    expect(() => r({ mese: 5, giornoSettimana: 'lun', ordinale: 1 }, 2027)).toThrow(RangeError)
  })
})

describe('patroni con data mobile', () => {
  it('Asti: primo martedì di maggio', () => {
    expect(isFestivo('2027-05-04', { comune: '005005', strict: true })).toBe(true)
    expect(isFestivo('2028-05-02', { comune: '005005' })).toBe(true)
    expect(isFestivo('2028-05-04', { comune: '005005' })).toBe(false)
  })

  it('patronoOverride accetta anche le regole', () => {
    const elenco = festivita(2027, { comune: '063049', patronoOverride: [{ pasqua: 50 }] })
    expect(elenco.filter((f) => f.tipo === 'patrono').map((f) => f.data)).toEqual(['2027-05-17'])
  })
})
