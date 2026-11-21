import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import type { CardLine } from '../src/domain/compute'
import type { AllData, Lookups } from '../src/hooks/useData'
import { CardMonthSheet } from '../src/pages/sheets/CardMonthSheet'
import { card } from './fixtures'

const { setBillDueDate } = vi.hoisted(() => ({ setBillDueDate: vi.fn(async () => {}) }))
vi.mock('../src/db/repo', () => ({ setBillDueDate, saveCardMonth: vi.fn(), markBillPaid: vi.fn(), markBillNoPayment: vi.fn() }))

afterEach(() => { cleanup(); setBillDueDate.mockClear() })

const c = card('測試信用卡', { dueDay: 24 })
const line: CardLine = { card: c, raw: null, record: null, status: 'missing', required: true, deductionTotal: 0, extraDeductionTotal: 0, exceedsTotal: false, deductions: [], variable: null, rawNegative: false }
const data: AllData = { cards: [c], cardBills: [], cardMonths: [], sources: [], templates: [], occurrences: [], extras: [], insurance: [], beneficiaries: [], monthNotes: [] }
const lk: Lookups = { cardBillByKey: new Map(), sourceById: new Map(), insuranceByTemplate: new Map(), beneficiaryById: new Map(), monthNoteByYm: new Map() }
const view = () => render(<MemoryRouter><CardMonthSheet open onClose={() => {}} ym="2026-10" line={line} data={data} lk={lk} /></MemoryRouter>)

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
