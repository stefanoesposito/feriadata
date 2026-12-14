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
    expect(r({ tipo: 'fissa', mese: 9, giorno: 19 }, 2027)).toBe('2027-09-19')
    expect(r('09-19', 2027)).toBe('2027-09-19')
  })

  it('scostamento: il lunedì dopo la prima domenica di settembre', () => {
    // 2027: la prima domenica di settembre è il 5 → lunedì 6
    expect(r({ tipo: 'giorno-settimana', mese: 9, giornoSettimana: 'domenica', ordinale: 1, scostamento: 1 }, 2027)).toBe('2027-09-06')
  })

  it('tipo sconosciuto', () => {
    expect(() => r({ tipo: 'boh' } as never, 2027)).toThrow(RangeError)
  })

  it('n-esimo giorno della settimana del mese', () => {
    expect(r({ tipo: 'giorno-settimana', mese: 5, giornoSettimana: 'martedì', ordinale: 1 }, 2027)).toBe('2027-05-04')
    expect(r({ tipo: 'giorno-settimana', mese: 5, giornoSettimana: 'martedi', ordinale: 1 }, 2028)).toBe('2028-05-02')
    expect(r({ tipo: 'giorno-settimana', mese: 9, giornoSettimana: 'domenica', ordinale: 3 }, 2027)).toBe('2027-09-19')
  })

  it('ultimo giorno della settimana del mese', () => {
    expect(r({ tipo: 'giorno-settimana', mese: 5, giornoSettimana: 'domenica', ordinale: -1 }, 2027)).toBe('2027-05-30')
    expect(r({ tipo: 'giorno-settimana', mese: 12, giornoSettimana: 'venerdì', ordinale: -1 }, 2027)).toBe('2027-12-31')
  })

  it('quinto giorno inesistente → nessuna data', () => {
    expect(r({ tipo: 'giorno-settimana', mese: 2, giornoSettimana: 'lunedì', ordinale: 5 }, 2027)).toBeUndefined()
  })

  it('giorni dopo Pasqua', () => {
    expect(r({ tipo: 'pasqua', giorni: 50 }, 2027)).toBe('2027-05-17')
  })

  it('valori non validi', () => {
    expect(() => r({ tipo: 'giorno-settimana', mese: 13, giornoSettimana: 'lunedì', ordinale: 1 }, 2027)).toThrow(RangeError)
    expect(() => r({ tipo: 'giorno-settimana', mese: 5, giornoSettimana: 'lun', ordinale: 1 }, 2027)).toThrow(RangeError)
  })
})

describe('patroni con data mobile', () => {
  it('Asti: primo martedì di maggio', () => {
    expect(isFestivo('2027-05-04', { comune: '005005', strict: true })).toBe(true)
    expect(isFestivo('2028-05-02', { comune: '005005' })).toBe(true)
    expect(isFestivo('2028-05-04', { comune: '005005' })).toBe(false)
  })

  it('patronoOverride accetta anche le regole', () => {
    const elenco = festivita(2027, { comune: '063049', patronoOverride: [{ tipo: 'pasqua', giorni: 50 }] })
    expect(elenco.filter((f) => f.tipo === 'patrono').map((f) => f.data)).toEqual(['2027-05-17'])
  })
})

describe('dati: Bolzano', () => {
  it('Lunedì di Pentecoste 2026 è il 25 maggio', async () => {
    const { festivita } = await import('../src/index');
    expect(festivita(2026, { comune: '021008' }).some((f) => f.data === '2026-05-25')).toBe(true);
  });
});

describe('tipo annuale', () => {
  const regola = {
    tipo: 'annuale' as const,
    date: [
      { anno: 2025, mese: 9, giorno: 8 },
      { anno: 2026, mese: 9, giorno: 7, fonte: { ente: 'Comune', url: 'https://esempio.it/2026', verificatoIl: '2026-12-14' } },
    ],
  }
  it('usa solo le date documentate', async () => {
    const { risolviData } = await import('../src/regole')
    expect(risolviData(regola, 2026)).toEqual({ anno: 2026, mese: 9, giorno: 7 })
    expect(risolviData(regola, 2027)).toBeUndefined()
  })
  it('funziona anche in patronoOverride', async () => {
    const { festivita } = await import('../src/index')
    expect(festivita(2025, { comune: '074001', patronoOverride: [regola] }).some((f) => f.data === '2025-09-08')).toBe(true)
    expect(festivita(2027, { comune: '074001', patronoOverride: [regola] }).some((f) => f.tipo === 'patrono')).toBe(false)
  })
})

describe('dati: Brindisi', () => {
  it('lunedì dopo la prima domenica di settembre', async () => {
    const { festivita } = await import('../src/index')
    expect(festivita(2026, { comune: '074001' }).some((f) => f.data === '2026-09-07')).toBe(true)
    expect(festivita(2025, { comune: '074001' }).some((f) => f.data === '2025-09-08')).toBe(true)
  })
})
