import { describe, expect, it } from 'vitest'
// @ts-expect-error script .mjs senza tipi
import { capoluoghiDaCsv } from '../scripts/capoluoghi.mjs'

const CSV = [
  'Codice Regione;Codice Comune formato alfanumerico;Denominazione in italiano;Flag Comune capoluogo di provincia/città metropolitana/libero consorzio',
  '15;063049;Napoli;1',
  '15;063064;Pozzuoli;0',
  '01;001272;Torino;1',
  '',
].join('\r\n')

describe('capoluoghiDaCsv', () => {
  it('estrae solo i capoluoghi, ordinati per nome', () => {
    expect(capoluoghiDaCsv(CSV)).toEqual([
      { istat: '063049', comune: 'Napoli' },
      { istat: '001272', comune: 'Torino' },
    ])
  })

  it('tollera BOM e virgolette nelle intestazioni', () => {
    const conVirgolette = '\uFEFF' + CSV.replace(/^([^\r\n]+)/, (h) => h.split(';').map((c) => `"${c}"`).join(';'))
    expect(capoluoghiDaCsv(conVirgolette)).toHaveLength(2)
  })

  it('gestisce intestazioni tra virgolette che vanno a capo', () => {
    const csv = [
      '"Codice Regione";"Codice dell\'Unità territoriale sovracomunale\n(valida a fini statistici)";"Codice Comune formato alfanumerico";"Denominazione in italiano";"Flag Comune capoluogo di provincia/città metropolitana/libero consorzio"',
      '15;263;063049;Napoli;1',
      '15;263;063064;"Pozzuoli; NA";0',
    ].join('\r\n')
    expect(capoluoghiDaCsv(csv)).toEqual([{ istat: '063049', comune: 'Napoli' }])
  })

  it('segnala un formato non riconosciuto', () => {
    expect(() => capoluoghiDaCsv('a;b;c\n1;2;3')).toThrow(/non riconosciuto/)
  })
})
