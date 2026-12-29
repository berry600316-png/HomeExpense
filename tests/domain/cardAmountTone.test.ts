import { describe, expect, it } from 'vitest'
import { computeMonth } from '../../src/domain/compute'
import type { CardBill } from '../../src/domain/types'
import { cardAmountTone } from '../../src/pages/home/homeText'
import { card, emptyInput, month } from '../fixtures'

const c = card('台新')
const line = (amount: number | null) => computeMonth('2026-10', {
  ...emptyInput(), cards: [c], cardMonths: [month(c, '2026-10', amount)],
}, '2026-10').cards[0]!
const bill = (patch: Partial<CardBill>): CardBill => ({
  id: 'bill', cardId: c.id, dueYm: '2026-10', dueDateOverride: null,
  paidDate: null, updatedAt: 0, ...patch,
})

describe('首頁信用卡變動消費金額顏色', () => {
  it('已填金額但當月未繳時用待確認色，0 元也一樣', () => {
    expect(cardAmountTone(line(100), undefined)).toBe(' t-warn')
    expect(cardAmountTone(line(0), bill({}))).toBe(' t-warn')
  })

  it('未填總額、已繳或本月無須繳維持一般顏色', () => {
    expect(cardAmountTone(line(null), undefined)).toBe('')
    expect(cardAmountTone(line(100), bill({ paidDate: '2026-10-20' }))).toBe('')
    expect(cardAmountTone(line(100), bill({ noBill: true }))).toBe('')
  })

  it('負數錯誤色優先於未繳提示', () => {
    expect(cardAmountTone(line(-100), undefined)).toBe(' t-danger')
  })
})
