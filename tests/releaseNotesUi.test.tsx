import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { APP_VERSION } from '../src/appInfo'
import { SettingsPage } from '../src/pages/settings/SettingsPage'

vi.mock('dexie-react-hooks', () => ({ useLiveQuery: () => undefined }))

afterEach(cleanup)

describe('版本更新內容', () => {
  it('點設定頁版本號才開啟內容，並能關閉', async () => {
    render(<MemoryRouter><SettingsPage /></MemoryRouter>)
    expect(screen.queryByRole('dialog', { name: '這次更新了什麼' })).toBeNull()

    fireEvent.click(screen.getByRole('button', { name: `查看周家計帳簿版本 ${APP_VERSION} 更新內容` }))
    const dialog = screen.getByRole('dialog', { name: '這次更新了什麼' })
    expect(within(dialog).getByText(`周家計帳簿 ${APP_VERSION}`)).toBeTruthy()
    expect(within(dialog).getByText('這次更新 · 1.8.0')).toBeTruthy()
    expect(within(dialog).getByText('家庭支出統一計入')).toBeTruthy()
    expect(within(dialog).getByText('卡費狀態更好辨識')).toBeTruthy()
    expect(within(dialog).getByText('上一版更新 · 1.7.0')).toBeTruthy()
    expect(within(dialog).getByText('繳費紀錄更完整')).toBeTruthy()

    fireEvent.click(within(dialog).getByRole('button', { name: '關閉' }))
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '這次更新了什麼' })).toBeNull())
  })
})
