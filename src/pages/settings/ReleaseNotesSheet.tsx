import { APP_NAME, APP_VERSION } from '../../appInfo'
import { Sheet } from '../../ui/Sheet'

const release = {
  version: '1.8.0',
  previousVersion: '1.7.0',
  changes: [
    {
      title: '家庭支出統一計入',
      detail: '移除不計家庭支出選項；原先勾選的月份也會計入家庭支出，匯入舊備份時同樣處理。',
    },
    {
      title: '卡費狀態更好辨識',
      detail: '首頁已填金額但當月卡費尚未繳的信用卡變動消費，金額改用待確認顏色。',
    },
  ],
  previousChanges: [
    {
      title: '繳費紀錄更完整',
      detail: '固定信用卡支出的自動列入月份也會出現在繳費紀錄；需要核對的月份會標示待確認。',
    },
    {
      title: '不計家庭支出',
      detail: '固定支出曾可設定不計入家庭支出；此選項已在 1.8.0 移除。',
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
