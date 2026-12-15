import { APP_NAME, APP_VERSION } from '../../appInfo'
import { Sheet } from '../../ui/Sheet'

const release = {
  version: '1.6.2',
  previousVersion: '1.6.1',
  changes: [
    {
      title: '卡費操作更整齊',
      detail: '卡片月明細的繳款按鈕排列更清楚。未繳時可選「已繳」或「本月無須繳」；已繳後只顯示繳款狀態與「改回未繳」。',
    },
  ],
  previousChanges: [
    {
      title: '平板也能閱讀版本說明',
      detail: '在設定頁點版本號，平板也能正常看到更新內容。',
    },
    {
      title: '彈窗閱讀更穩定',
      detail: '開啟彈窗時，後方頁面不會跟著滑動；關閉後會回到原本的位置。',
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
