/**
 * 資料模型。所有金額都是整數新台幣；所有日期都是「台灣本地」字串，不經過 UTC。
 *   YM  = 'YYYY-MM'
 *   YMD = 'YYYY-MM-DD'
 * 關聯一律用穩定 ID，不用顯示名稱。
 */
export type ID = string
export type YM = string
export type YMD = string

/** 生效區間：startYm <= ym < endYm（endYm 為 null 表示仍在使用）。 */
export interface ActiveRange {
  startYm: YM
  endYm: YM | null
}

export interface CreditCard extends ActiveRange {
  id: ID
  name: string
  bank: string
  /** 卡片識別名稱或末四碼，選填。 */
  tag: string
  order: number
  /** 每月繳款截止日（1–31），null 表示不提醒。 */
  dueDay: number | null
  /**
   * 提醒起算日：設定或變更截止日當天。早於此日的截止日不提醒，
   * 避免 10/21 新增一張「每月 15 日截止」的卡，立刻跳出 10/15「已逾期」。
   */
  dueFrom: YMD | null
  /** 截止前幾天開始提醒（0 = 截止當天；0–31 整數）。每張卡各自設定（使用者 2026-10-23）。 */
  remindDays: number
  note: string
  createdAt: number
  updatedAt: number
}

/** 某張卡某個月份的原始消費總額。每張卡每月最多一筆（唯一鍵 [cardId+ym]）。 */
export interface CardMonth {
  id: ID
  cardId: ID
  ym: YM
  /** null = 尚未輸入；0 = 已確認當月零消費。可為負數（退款大於消費）。 */
  amount: number | null
  note: string
  updatedAt: number
}

export type SourceKind = 'card' | 'bank' | 'cash' | 'other'

/** 付款來源。kind='card' 時必有 cardId，且與 CreditCard 一對一。 */
export interface PaymentSource {
  id: ID
  kind: SourceKind
  cardId: ID | null
  /** card 類型顯示時以卡片名稱為準，此欄僅作備援。 */
  name: string
  order: number
  archived: boolean
  note: string
}

export type TemplateKind = 'general' | 'insurance'
export type AmountMode = 'fixed' | 'variable'

/** 固定支出長期設定（模板）。實際每一期的扣款存在 Occurrence，不受模板修改影響。 */
export interface FixedTemplate extends ActiveRange {
  id: ID
  name: string
  kind: TemplateKind
  defaultSourceId: ID | null
  amountMode: AmountMode
  /** 參考／預設金額，只是填寫輔助，不代表實際扣款。 */
  defaultAmount: number | null
  /** 本項預設由個人負擔，金額仍保留在卡片扣重明細。 */
  excludeFromHousehold?: boolean
  /** 每幾個月一次（1、2、3、6、12 或自訂 N）；null = 不固定週期。 */
  cycleMonths: number | null
  /** 週期基準年月，例如半年繳、基準 2026-04 → 4 月、10 月到期。 */
  anchorYm: YM
  /** 預計扣款日（1–31），用來預填實際日期；null = 預填當月 1 日。 */
  anchorDay: number | null
  order: number
  note: string
  createdAt: number
  updatedAt: number
}

/** 保險專屬資料，以 templateId 對應 FixedTemplate(kind='insurance')。 */
export interface InsuranceInfo {
  templateId: ID
  beneficiaryId: ID | null
  insurer: string
  policyNo: string
}

export interface Beneficiary {
  id: ID
  name: string
  order: number
  archived: boolean
}

export type OccurrenceStatus = 'confirmed' | 'pending' | 'not-due' | 'hidden' | 'skipped' | 'deferred'

/**
 * 固定支出某一期的實際狀態。只有使用者「動過」的期數才會存在；
 * 「待確認」不存，由週期即時推算，所以不可能重複產生紀錄。
 * 唯一鍵 [templateId+periodKey]：週期性項目 periodKey = 預計年月；不定期項目 periodKey = 'x:' + id。
 */
export interface Occurrence {
  id: ID
  templateId: ID
  periodKey: string
  /** 預計繳費年月；不定期項目為 null。 */
  periodYm: YM | null
  status: OccurrenceStatus
  /** 非信用卡的實際付款日；信用卡按消費歸屬月記帳，可為 null。 */
  actualDate: YMD | null
  /** 計入支出的月份。信用卡週期項目用 periodYm，其他來源用付款日。 */
  actualYm: YM | null
  /** 自動列入的信用卡固定金額快照；未設定代表使用者手動處理。 */
  automatic?: boolean
  /** 舊月份以當時可取得的預設金額回填；可逐月修改。 */
  backfilled?: boolean
  /** 修改模板前保存的該期原設定，讓「重設」不改寫舊月份。 */
  baseline?: { status: 'confirmed' | 'pending'; amount: number | null; sourceId: ID | null; backfilled: boolean }
  amount: number | null
  /** 單期例外；未設定時沿用固定支出設定。 */
  excludeFromHouseholdOverride?: boolean
  sourceId: ID | null
  /** 刷卡時是否已包含在該卡當月總額內（預設 true）。非信用卡來源時無意義。 */
  inCardTotal: boolean
  note: string
  createdAt: number
  updatedAt: number
}

export interface ExtraExpense {
  id: ID
  name: string
  amount: number
  date: YMD | null
  ym: YM
  /** 付款方式選填、不限制。 */
  sourceId: ID | null
  note: string
  createdAt: number
  updatedAt: number
}

export interface MonthNote {
  ym: YM
  note: string
  updatedAt: number
}

/** 卡費繳款：某張卡在某個月份的截止日覆寫與已繳紀錄。唯一鍵 [cardId+dueYm]。 */
export interface CardBill {
  id: ID
  cardId: ID
  /** 截止日所在年月。 */
  dueYm: YM
  /** 個別月份覆寫的截止日；null 用卡片的 dueDay。 */
  dueDateOverride: YMD | null
  /** 按下「已繳」的日期；null = 未繳。只記日期，不記金額。 */
  paidDate: YMD | null
  /** 此截止月份沒有卡費需要繳。 */
  noBill?: boolean
  updatedAt: number
}

export interface SettingRow {
  key: string
  value: unknown
}

export const SETTING_KEYS = {
  lastBackupAt: 'lastBackupAt',
} as const

/**
 * 舊版（資料庫 v1／備份 v1）的全域提前天數設定鍵。新版改存在每張卡的 remindDays，
 * 這個鍵只用於升級舊資料庫與還原舊備份時讀出舊值。
 */
export const LEGACY_REMINDER_DAYS_KEY = 'reminderDaysBefore'

/** 新增卡片的預設提前天數，也是舊資料沒有設定時的退回值。 */
export const DEFAULT_REMINDER_DAYS = 5
export const MAX_REMINDER_DAYS = 31

export function isValidRemindDays(n: unknown): n is number {
  return typeof n === 'number' && Number.isInteger(n) && n >= 0 && n <= MAX_REMINDER_DAYS
}
