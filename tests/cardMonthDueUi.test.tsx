import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CardLine } from '../src/domain/compute'
import type { CardBill } from '../src/domain/types'
import type { AllData, Lookups } from '../src/hooks/useData'
import { CardMonthSheet } from '../src/pages/sheets/CardMonthSheet'
import { card } from './fixtures'

const { setBillDueDate, markBillPaid } = vi.hoisted(() => ({ setBillDueDate: vi.fn(async () => {}), markBillPaid: vi.fn(async () => {}) }))
vi.mock('../src/db/repo', () => ({ setBillDueDate, saveCardMonth: vi.fn(), markBillPaid, markBillNoPayment: vi.fn() }))

afterEach(() => { cleanup(); setBillDueDate.mockClear(); markBillPaid.mockClear() })

const c = card('測試信用卡', { dueDay: 24 })
const line: CardLine = { card: c, raw: null, record: null, status: 'missing', required: true, deductionTotal: 0, extraDeductionTotal: 0, exceedsTotal: false, deductions: [], variable: null, rawNegative: false }
const data: AllData = { cards: [c], cardBills: [], cardMonths: [], sources: [], templates: [], occurrences: [], extras: [], insurance: [], beneficiaries: [], monthNotes: [] }
const lk: Lookups = { cardBillByKey: new Map(), sourceById: new Map(), insuranceByTemplate: new Map(), beneficiaryById: new Map(), monthNoteByYm: new Map() }
const bill = (over: Partial<CardBill> = {}): CardBill => ({ id: 'bill-1', cardId: c.id, dueYm: '2026-10', dueDateOverride: null, paidDate: null, updatedAt: 0, ...over })
const view = (record?: CardBill) => render(<MemoryRouter><CardMonthSheet open onClose={() => {}} ym="2026-10" line={line} data={data} lk={record ? { ...lk, cardBillByKey: new Map([[`${c.id}|2026-10`, record]]) } : lk} /></MemoryRouter>)

describe('本月截止日編輯', () => {
  it('主畫面只顯示日期與繳款狀態，點標題才可選日期並儲存', async () => {
    view()
    const main = screen.getByRole('dialog', { name: '測試信用卡' })
    expect(within(main).getByRole('button', { name: '修改本月截止日' })).toBeTruthy()
    expect(within(main).getByText('繳款狀態')).toBeTruthy()
    expect(within(main).queryByText(/可單獨修改/)).toBeNull()
    fireEvent.click(within(main).getByRole('button', { name: '修改本月截止日' }))
    const editor = screen.getByRole('dialog', { name: '本月截止日' })
    const date = editor.querySelector('input[type="date"]') as HTMLInputElement
    expect(date.value).toBe('2026-10-24')
    fireEvent.change(date, { target: { value: '2026-10-26' } })
    expect(setBillDueDate).not.toHaveBeenCalled()
    fireEvent.click(within(editor).getByRole('button', { name: '儲存' }))
    await waitFor(() => expect(setBillDueDate).toHaveBeenCalledWith(c.id, '2026-10', '2026-10-26'))
  })

  it('關閉日期彈層不儲存變更', () => {
    view()
    fireEvent.click(screen.getByRole('button', { name: '修改本月截止日' }))
    const editor = screen.getByRole('dialog', { name: '本月截止日' })
    fireEvent.change(editor.querySelector('input[type="date"]')!, { target: { value: '2026-10-26' } })
    fireEvent.click(within(editor).getByRole('button', { name: '關閉' }))
    expect(setBillDueDate).not.toHaveBeenCalled()
  })
})

describe('卡費繳款操作', () => {
  it('未繳時並列已繳與本月無須繳，操作不在資訊白框內', () => {
    view()
    const main = screen.getByRole('dialog', { name: '測試信用卡' })
    const paid = within(main).getByRole('button', { name: '已繳' })
    const noBill = within(main).getByRole('button', { name: '本月無須繳' })
    expect(paid.parentElement).toBe(noBill.parentElement)
    expect(paid.closest('.breakdown')).toBeNull()
    expect(within(main).getByText('實際繳款日')).toBeTruthy()
    expect(within(main).queryByRole('button', { name: '改回未繳' })).toBeNull()
  })

  it('已繳後只留狀態與白框外的改回未繳', () => {
    view(bill({ paidDate: '2026-10-20' }))
    const main = screen.getByRole('dialog', { name: '測試信用卡' })
    expect(within(main).getByText('繳款狀態')).toBeTruthy()
    expect(within(main).getByRole('button', { name: '修改實際繳款日，目前 2026/10/20' }).textContent).toBe('已繳 2026/10/20')
    expect(within(main).queryByText('實際繳款日')).toBeNull()
    expect(within(main).queryByRole('button', { name: '已繳' })).toBeNull()
    expect(within(main).queryByRole('button', { name: '本月無須繳' })).toBeNull()
    expect(within(main).getByRole('button', { name: '改回未繳' }).closest('.breakdown')).toBeNull()
  })

  it('已繳日期點開可更正，儲存前不變，取消不儲存', async () => {
    view(bill({ paidDate: '2026-10-20' }))
    const main = screen.getByRole('dialog', { name: '測試信用卡' })
    fireEvent.click(within(main).getByRole('button', { name: '修改實際繳款日，目前 2026/10/20' }))
    const editor = screen.getByRole('dialog', { name: '實際繳款日' })
    const date = editor.querySelector('input[type="date"]') as HTMLInputElement
    expect(date.value).toBe('2026-10-20')
    fireEvent.change(date, { target: { value: '2026-10-21' } })
    expect(markBillPaid).not.toHaveBeenCalled()
    fireEvent.click(within(editor).getByRole('button', { name: '關閉' }))
    expect(markBillPaid).not.toHaveBeenCalled()
    fireEvent.click(within(main).getByRole('button', { name: '修改實際繳款日，目前 2026/10/20' }))
    const reopened = screen.getByRole('dialog', { name: '實際繳款日' })
    expect((reopened.querySelector('input[type="date"]') as HTMLInputElement).value).toBe('2026-10-20')
    fireEvent.change(reopened.querySelector('input[type="date"]')!, { target: { value: '2026-10-21' } })
    fireEvent.click(within(reopened).getByRole('button', { name: '儲存' }))
    await waitFor(() => expect(markBillPaid).toHaveBeenCalledWith(c.id, '2026-10', '2026-10-21'))
  })

  it('本月無須繳仍可恢復提醒，尚未繳款時不顯示改回未繳', () => {
    view(bill({ noBill: true }))
    const main = screen.getByRole('dialog', { name: '測試信用卡' })
    expect(within(main).getByText('本月無須繳')).toBeTruthy()
    expect(within(main).getByRole('button', { name: '恢復提醒' })).toBeTruthy()
    expect(within(main).getByRole('button', { name: '已繳' })).toBeTruthy()
    expect(within(main).queryByRole('button', { name: '改回未繳' })).toBeNull()
  })
})
