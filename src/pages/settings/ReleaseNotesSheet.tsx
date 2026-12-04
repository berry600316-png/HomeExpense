import { APP_NAME, APP_VERSION } from '../../appInfo'
import { Sheet } from '../../ui/Sheet'

const release = {
  version: '1.6.1',
  previousVersion: '1.6.0',
  changes: [
    {
      title: '平板也能閱讀版本說明',
      detail: '在設定頁點版本號，平板也能正常看到更新內容。',
    },
    {
      title: '彈窗閱讀更穩定',
      detail: '開啟彈窗時，後方頁面不會跟著滑動；關閉後會回到原本的位置。',
    },
  ],
  previousChanges: [
    {
      title: '卡費提醒更清楚',
      detail: '卡費快到期時，提醒畫面只顯示到期資訊。按「確定」後再進入記帳簿；要記錄已繳款，可到卡片月明細操作。',
    },
    {
      title: '調整本月截止日更方便',
      detail: '點卡片月明細的「本月截止日」即可修改日期，也能在同一畫面恢復預設。',
    },
    {
      title: '固定支出資訊更簡潔',
      detail: '首頁固定支出只顯示付款來源，不再顯示回填提示。',
    },
    {
      title: '查看這次更新',
      detail: '在設定頁點版本號，就能閱讀目前版本新增的功能與使用上的改善。',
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
