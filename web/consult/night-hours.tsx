import { nightWindow } from '../../src/consult/plan/night-work.ts'

function clock(m: number) {
  return (m >= 1440 ? '翌' : '') + Math.floor((m % 1440) / 60) + ':' + String(m % 60).padStart(2, '0')
}
export function NightHours({ question }: { question: string }) {
  const window = nightWindow(question)
  if (!window) return null
  const { from, end, nightStart, nightEnd } = window
  const percent = (n: number) => `${(100 * n) / (end - from)}%`
  return (
    <div className="night-hours">
      <div>通常の深夜帯と重なる時間</div>
      <strong>
        {clock(nightStart)} 〜 {clock(nightEnd)}
      </strong>
      <div className="night-hours-bar" aria-hidden="true">
        <i style={{ left: percent(nightStart - from), right: percent(end - nightEnd) }} />
      </div>
      <div className="night-hours-times">
        <span>{clock(from)} 開始</span>
        <span>{clock(end)} 終了</span>
      </div>
      <p>質問の時刻から読み取りました。休憩を除いた実働分が対象です。時間外・休日の区分は別に確認します。</p>
    </div>
  )
}
