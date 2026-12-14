import { describe, expect, it } from 'vitest'
// @ts-expect-error script .mjs senza tipi
import { daEtichettaGiorno } from '../scripts/bozza-wikidata.mjs'

describe('daEtichettaGiorno', () => {
  it.each([
    ['24 giugno', '06-24'],
    ['1 novembre', '11-01'],
    ['19 Settembre', '09-19'],
  ])('%s → %s', (etichetta, attesa) => {
    expect(daEtichettaGiorno(etichetta)).toBe(attesa)
  })

  it.each([['June 24'], ['giugno'], [''], [undefined], ['40 giugno']])('%s → null', (etichetta) => {
    expect(daEtichettaGiorno(etichetta)).toBeNull()
  })
})
