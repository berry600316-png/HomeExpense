import { cleanup, render, screen, waitFor } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { Sheet } from '../src/ui/Sheet'

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})

describe('底部彈窗背景鎖定', () => {
  it('鎖住頁面並在關閉後回到原捲動位置', async () => {
    let scrollY = 320
    const original = Object.getOwnPropertyDescriptor(window, 'scrollY')
    Object.defineProperty(window, 'scrollY', { configurable: true, get: () => scrollY })
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})

    try {
      const view = render(<Sheet open onClose={() => {}} title="測試">內容</Sheet>)
      expect(screen.getByRole('dialog', { name: '測試' }).textContent).toContain('內容')
      expect(document.documentElement.style.overflow).toBe('hidden')
      expect(document.body.style.position).toBe('fixed')
      expect(document.body.style.top).toBe('-320px')

      scrollY = 0
      view.rerender(<Sheet open={false} immediateClose onClose={() => {}} title="測試">內容</Sheet>)
      await waitFor(() => expect(screen.queryByRole('dialog', { name: '測試' })).toBeNull())
      expect(document.body.style.position).toBe('')
      expect(document.documentElement.style.overflow).toBe('')
      expect(scrollTo).toHaveBeenCalledWith(0, 320)
    } finally {
      if (original) Object.defineProperty(window, 'scrollY', original)
      else delete (window as { scrollY?: number }).scrollY
    }
  })

  it('兩個彈窗交替關閉時，最後一個關閉前仍保持鎖定', async () => {
    const view = render(<>
      <Sheet open onClose={() => {}} title="第一個">一</Sheet>
      <Sheet open onClose={() => {}} title="第二個">二</Sheet>
    </>)
    expect(document.body.style.position).toBe('fixed')

    view.rerender(<>
      <Sheet open={false} immediateClose onClose={() => {}} title="第一個">一</Sheet>
      <Sheet open onClose={() => {}} title="第二個">二</Sheet>
    </>)
    await waitFor(() => expect(screen.queryByRole('dialog', { name: '第一個' })).toBeNull())
    expect(document.body.style.position).toBe('fixed')

    view.unmount()
    expect(document.body.style.position).toBe('')
  })
})
