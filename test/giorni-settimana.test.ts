import { describe, expect, it } from 'vitest'
import { festivita, festivitaDel, motivi } from '../src/index.js'

describe('giornoSettimana e infrasettimanale', () => {
  it('ogni festività dice in che giorno cade', () => {
    const natale = festivitaDel('2027-12-25')[0]
    expect(natale?.giornoSettimana).toBe('sabato')
    expect(natale?.infrasettimanale).toBe(false)
    expect(festivitaDel('2027-10-04')[0]).toMatchObject({ giornoSettimana: 'lunedì', infrasettimanale: true })
  })

  it('con sabatoLavorativo una festa di sabato è infrasettimanale', () => {
    expect(festivitaDel('2027-12-25', { sabatoLavorativo: true })[0]?.infrasettimanale).toBe(true)
  })

  it('conta le festività che tolgono un giorno di lavoro', () => {
    // 2027: 13 nazionali, di cui 6 nel weekend (Pasqua, 25 aprile, Ferragosto e Santo Stefano
    // di domenica; Primo maggio e Natale di sabato). 261 giorni feriali - 7 = 254 lavorativi.
    expect(festivita(2027).filter((f) => f.infrasettimanale)).toHaveLength(7)
  })
})

describe('motivi', () => {
  it('giorno lavorativo → nessun motivo', () => {
    expect(motivi('2027-01-18')).toEqual([])
  })

  it('weekend', () => {
    expect(motivi('2027-01-16')).toEqual(['sabato'])
    expect(motivi('2027-01-16', { sabatoLavorativo: true })).toEqual([])
    expect(motivi('2027-09-19', { comune: '015146' })).toEqual(['domenica'])
  })

  it('festività, anche insieme alla domenica', () => {
    expect(motivi('2027-12-07', { comune: '015146' })).toEqual(['Sant\'Ambrogio (patrono di Milano)'])
    expect(motivi('2026-10-04')).toEqual(['domenica', "San Francesco d'Assisi, patrono d'Italia"])
  })
})
