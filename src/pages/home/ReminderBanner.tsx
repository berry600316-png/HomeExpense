import { BellRing, ChevronRight } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import { computeReminders, type BillReminder } from '../../domain/reminders'
import { formatYmdShort, weekdayLabel } from '../../domain/ym'
import type { AllData } from '../../hooks/useData'
import './reminder.css'

function whenText(r: BillReminder): string {
  if (r.overdue) return `已逾期 ${-r.daysLeft} 天`
  if (r.daysLeft === 0) return '今天截止'
  return `剩 ${r.daysLeft} 天`
}

/**
 * 卡費截止提醒（使用者決策 R1–R5）：
 * - 截止前 N 天起（N 由每張卡各自設定），每次打開 App 都跳全畫面提醒。
 * - 「確定」只關掉這一次；首頁頂端常駐提醒條仍可手動打開。
 */
export function ReminderBanner({ data, today }: { data: AllData; today: string }) {
  const reminders = useMemo(() => computeReminders(today, data.cards, data.cardBills), [today, data.cards, data.cardBills])
  const [snoozed, setSnoozed] = useState(false)

  // 從背景回到前景 = 再次打開 App → 重新提醒
  useEffect(() => {
    let wasHidden = false
    const onVis = () => {
      if (document.visibilityState === 'hidden') wasHidden = true
      else if (wasHidden) {
        wasHidden = false
        setSnoozed(false)
      }
    }
    document.addEventListener('visibilitychange', onVis)
    return () => document.removeEventListener('visibilitychange', onVis)
  }, [])

  const showModal = reminders.length > 0 && !snoozed

  useEffect(() => {
    if (!showModal) return
    const page = document.documentElement
    const body = document.body
    const scrollY = window.scrollY
    const prev = { htmlOverflow: page.style.overflow, bodyOverflow: body.style.overflow, position: body.style.position, top: body.style.top, width: body.style.width }
    page.style.overflow = 'hidden'
    body.style.overflow = 'hidden'
    body.style.position = 'fixed'
    body.style.top = `-${scrollY}px`
    body.style.width = '100%'
    return () => {
      page.style.overflow = prev.htmlOverflow
      body.style.overflow = prev.bodyOverflow
      body.style.position = prev.position
      body.style.top = prev.top
      body.style.width = prev.width
      if (window.scrollY !== scrollY) window.scrollTo(0, scrollY)
    }
  }, [showModal])

  if (reminders.length === 0) return null
  const anyOverdue = reminders.some((r) => r.overdue)

  return (
    <>
      <button type="button" className={`rm-strip${anyOverdue ? ' is-overdue' : ''}`} onClick={() => setSnoozed(false)}>
        <BellRing size={17} strokeWidth={2} />
        <span className="rm-strip-text">
          {reminders.map((r, i) => (
            <span key={`${r.cardId}|${r.dueYm}`}>
              {i > 0 && '、'}
              <b>{r.cardName}</b> {formatYmdShort(r.dueDate).slice(5)} {whenText(r)}
            </span>
          ))}
        </span>
        <ChevronRight size={16} className="rm-strip-chev" />
      </button>

      {showModal &&
        createPortal(
          <div className={`rm-modal${anyOverdue ? ' is-overdue' : ''}`} role="alertdialog" aria-modal="true" aria-labelledby="rm-title">
            <div className="rm-inner">
              <div className="rm-icon">
                <BellRing size={34} strokeWidth={1.8} />
              </div>
              <h2 id="rm-title">{anyOverdue ? '卡費已逾期' : '卡費快到期了'}</h2>
              <p className="rm-lead">請留意以下卡費截止日期。</p>
              <ul className="rm-list">
                {reminders.map((r) => {
                  const key = `${r.cardId}|${r.dueYm}`
                  return (
                    <li key={key} className={r.overdue ? 'is-overdue' : ''}>
                      <div className="rm-card">
                        <div className="rm-name">{r.cardName}</div>
                        <div className="rm-due">
                          {formatYmdShort(r.dueDate)}（{weekdayLabel(r.dueDate)}）截止
                        </div>
                      </div>
                      <div className="rm-left">{whenText(r)}</div>
                    </li>
                  )
                })}
              </ul>
              <button type="button" className="rm-confirm" onClick={() => setSnoozed(true)}>
                確定
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  )
}
