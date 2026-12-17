import { buildFixedLines, computeMonth, type MonthInput } from './compute'
import { isDueMonth } from './schedule'
import type { FixedTemplate, Occurrence, YM } from './types'
import { addMonths } from './ym'

/** 合併實際處理紀錄與即時計算的自動期數，不把虛擬期數寫入資料庫。 */
export function paymentHistory(t: FixedTemplate, data: MonthInput, throughYm: YM): Occurrence[] {
  const rows = data.occurrences.filter((o) => o.templateId === t.id && o.status !== 'not-due' && o.status !== 'hidden')
  const byPeriod = new Map(rows.map((o) => [o.periodYm, o]))
  const cardMonths = new Set(data.cardMonths.map((o) => o.ym))
  const sourcesById = new Map(data.sources.map((s) => [s.id, s]))
  for (let period = t.startYm, n = 0; period <= throughYm && n < 1200; period = addMonths(period, 1), n++) {
    if (!isDueMonth(t, period)) continue
    const saved = byPeriod.get(period)
    if (saved && !saved.automatic) continue
    // 沒有輸入卡片總額的月份不會發生總額不足，僅推算這個項目即可。
    const line = (cardMonths.has(period)
      ? computeMonth(period, data, throughYm).fixed
      : buildFixedLines(period, [t], saved ? [saved] : [], sourcesById, throughYm)
    ).find((l) => l.template.id === t.id && l.periodYm === period)
    if (!line) continue
    if (line.state === 'automatic' && line.occurrence) {
      if (!saved) rows.push(line.occurrence)
    } else if (line.state === 'pending') {
      const pending: Occurrence = {
      id: `pending:${t.id}:${period}`, templateId: t.id, periodKey: period, periodYm: period,
      status: 'pending', actualDate: null, actualYm: null, amount: line.occurrence?.amount ?? t.defaultAmount,
      sourceId: null, inCardTotal: true, note: '', createdAt: t.createdAt, updatedAt: t.updatedAt,
      }
      if (saved) rows[rows.indexOf(saved)] = pending
      else rows.push(pending)
    }
  }
  return rows.sort((a, b) => (b.actualDate ?? b.periodYm ?? '').localeCompare(a.actualDate ?? a.periodYm ?? ''))
}
