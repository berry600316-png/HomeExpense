import { APP_NAME, APP_VERSION } from '../../appInfo'
import { Sheet } from '../../ui/Sheet'

const release = {
  version: '1.7.0',
  previousVersion: '1.6.3',
  changes: [
    {
      title: '繳費紀錄更完整',
      detail: '固定信用卡支出的自動列入月份也會出現在繳費紀錄；需要核對的月份會標示待確認。',
    },
    {
      title: '不計家庭支出',
      detail: '固定支出可設定不計入家庭支出，也能逐期調整；卡片扣款明細仍保留原金額供核對。',
    },
  ],
  previousChanges: [
    {
      title: '已繳日期看得見',
      detail: '卡費已繳後會顯示實際繳款日期；點日期可更正，儲存後才更新。',
    },
  ],
} as const

export function ReleaseNotesSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <Sheet open={open} onClose={onClose} title="這次更新了什麼">
      <div className="release-notes">
        <p className="release-version">{APP_NAME} {APP_VERSION}</p>
        {release.version === APP_VERSION ? (
          <>
            <p className="release-compare">這次更新 · {release.version}</p>
            <ul className="release-list">
              {release.changes.map((change) => (
                <li key={change.title}>
                  <h3>{change.title}</h3>
                  <p>{change.detail}</p>
                </li>
              ))}
            </ul>
            <p className="release-compare release-previous">上一版更新 · {release.previousVersion}</p>
            <ul className="release-list">
              {release.previousChanges.map((change) => (
                <li key={change.title}>
                  <h3>{change.title}</h3>
                  <p>{change.detail}</p>
                </li>
              ))}
            </ul>
          </>
        ) : <p className="release-compare">這個版本的更新內容尚未整理。</p>}
      </div>
    </Sheet>
  )
}
