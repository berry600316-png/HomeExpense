import { describe, expect, it } from 'vitest'
import { computeMonth } from '../../src/domain/compute'
import { paymentHistory } from '../../src/domain/paymentHistory'
import { card, cardSource, emptyInput, month, template } from '../fixtures'

describe('繳費紀錄', () => {
  it('補列開始月份至本月的自動期數，卡片總額不足的月份顯示待確認', () => {
    const c = card('家裡卡')
    const s = cardSource(c)
    const t = template('A', { startYm: '2026-08', anchorYm: '2026-08', defaultSourceId: s.id, defaultAmount: 1000 })
    const data = { ...emptyInput(), cards: [c], sources: [s], templates: [t], cardMonths: [month(c, '2026-09', 800)] }
    const rows = paymentHistory(t, data, '2026-10')
    expect(rows.map((o) => [o.periodYm, o.status, o.automatic, o.amount])).toEqual([
      ['2026-10', 'confirmed', true, 1000],
      ['2026-09', 'pending', undefined, 1000],
      ['2026-08', 'confirmed', true, 1000],
    ])
    expect(computeMonth('2026-09', data, '2026-10').totals.fixed).toBe(0)
  })
})
