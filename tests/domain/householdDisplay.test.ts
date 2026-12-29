import { expect, it } from 'vitest'
import { computeMonth } from '../../src/domain/compute'
import { fixedSlot } from '../../src/pages/home/homeText'
import { card, cardSource, emptyInput, month, template } from '../fixtures'

it('舊旗標不再使首頁顯示 0，卡片扣除明細保留原額', () => {
  const c = card('家裡卡')
  const s = cardSource(c)
  const t = template('A', { defaultSourceId: s.id, defaultAmount: 1000, excludeFromHousehold: true })
  const r = computeMonth('2026-10', {
    ...emptyInput(), cards: [c], sources: [s], templates: [t], cardMonths: [month(c, '2026-10', 1000)],
  }, '2026-10')
  expect(fixedSlot(r.fixed[0]!).text).toBe('$1,000')
  expect(r.fixed[0]?.amount).toBe(1000)
  expect(r.cards[0]?.deductions[0]?.amount).toBe(1000)
  expect(r.totals.total).toBe(1000)
})
