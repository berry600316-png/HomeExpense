import { APP_NAME, APP_VERSION } from '../../appInfo'
import { Sheet } from '../../ui/Sheet'

const release = {
  version: '1.6.3',
  previousVersion: '1.6.2',
  changes: [
    {
      title: '已繳日期看得見',
      detail: '卡費已繳後會顯示實際繳款日期；點日期可更正，儲存後才更新。',
    },
  ],
  previousChanges: [
    {
      title: '卡費操作更整齊',
      detail: '卡片月明細的繳款按鈕排列更清楚。未繳時可選「已繳」或「本月無須繳」；已繳後只顯示繳款狀態與「改回未繳」。',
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
