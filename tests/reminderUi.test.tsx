import { cleanup, fireEvent, render, screen, within } from '@testing-library/react'
import { afterEach, describe, expect, it } from 'vitest'
import type { AllData } from '../src/hooks/useData'
import { ReminderBanner } from '../src/pages/home/ReminderBanner'
import { card } from './fixtures'

afterEach(cleanup)

describe('卡費提醒畫面', () => {
  it('只提供確定並固定背景；首頁提醒條仍可重新開啟', () => {
    const c = card('測試信用卡', { dueDay: 24, dueFrom: '2026-10-01' })
    const data: AllData = { cards: [c], cardBills: [], cardMonths: [], sources: [], templates: [], occurrences: [], extras: [], insurance: [], beneficiaries: [], monthNotes: [] }
    render(<ReminderBanner data={data} today="2026-10-21" />)
    const modal = screen.getByRole('alertdialog')
    expect(within(modal).getByText('測試信用卡')).toBeTruthy()
    expect(within(modal).getAllByRole('button').map((button) => button.textContent)).toEqual(['確定'])
    expect(document.body.style.position).toBe('fixed')
    fireEvent.click(within(modal).getByRole('button', { name: '確定' }))
    expect(screen.queryByRole('alertdialog')).toBeNull()
    expect(document.body.style.position).toBe('')
    fireEvent.click(screen.getByRole('button', { name: /測試信用卡/ }))
    expect(screen.getByRole('alertdialog')).toBeTruthy()
  })
})
