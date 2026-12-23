import { House, Warehouse, Check, CircleAlert, FileCheck2, Send, CalendarDays } from 'lucide-react'
import type { Facts, Decision } from '../../src/engine.ts'
import './garage.css'

const number = (v: number) => v.toLocaleString('ja-JP') + ' m'
export function StraightLine({ metres, limit }: { metres?: number; limit?: number }) {
  const delta = metres !== undefined && limit !== undefined ? metres - limit : undefined
  return (
    <div className="garage-drawing">
      <div className="garage-line" aria-hidden="true">
        <div>
          <House />
          <span>使用の本拠</span>
        </div>
        <div className="garage-ruler">
          <b>{metres === undefined ? '直線距離' : number(metres)}</b>
          <svg viewBox="0 0 172 40" preserveAspectRatio="none">
            <path
              d="M4,5 L42,5 Q47,5 47,10 L47,29 Q47,34 52,34 L116,34 Q121,34 121,29 L121,11 Q121,5 126,5 L168,5"
              className="garage-drive"
            />
            <path d="M4,5 H168" strokeWidth="2.5" stroke="currentColor" />
            <circle cx="4" cy="5" r="4" />
            <circle cx="168" cy="5" r="4" />
          </svg>
        </div>
        <div>
          <Warehouse />
          <span>車庫</span>
        </div>
      </div>
      {delta === undefined ? (
        <p>
          道なりの距離は使いません。
          <br />
          例「1.8km」なら「1,800m」と入力できます。
        </p>
      ) : (
        <p className={delta > 0 ? 'garage-bad' : undefined}>
          <span className="sr-only">使用の本拠から車庫まで直線で{number(metres!)}。</span>
          上限 {number(limit!)}{' '}
          {delta > 0 ? 'を ' + number(delta) + ' 超過' : delta === 0 ? 'ちょうど' : 'まで ' + number(-delta)}
        </p>
      )}
    </div>
  )
}
const tests = [
  ['offroad', '道路以外の場所'],
  ['access', '道路からの出入り'],
  ['whole', '車全体の収容'],
  ['right', '使用権原'],
] as const
export function GarageSummary({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  if (d.status !== 'met' && d.status !== 'unmet') return null
  if (d.rule === 'garagefit') {
    const limit = Number(d.values.limit)
    return (
      <section className="garage-summary" aria-label="車庫の条件ごとの結果">
        <StraightLine metres={Number(facts.metres)} limit={limit} />
        <ul>
          {tests.map(([key, label]) => {
            const ok = facts[key] === 'yes'
            return (
              <li key={key} className={ok ? undefined : 'garage-bad'}>
                {ok ? <Check /> : <CircleAlert />}
                <span>{label}</span>
                <strong>{ok ? '適合' : '条件外'}</strong>
              </li>
            )
          })}
        </ul>
      </section>
    )
  }
  if (d.rule !== 'garageproof' && d.rule !== 'garagekei') return null
  const { certificate, notice, days } = d.values
  return (
    <section className="garage-summary" aria-label="必要な保管場所の手続">
      <ul>
        <li>
          <FileCheck2 />
          <span>車庫証明</span>
          <strong>{certificate ? '必要' : '不要'}</strong>
        </li>
        <li>
          <Send />
          <span>保管場所の届出</span>
          <strong>{notice ? '必要' : '不要'}</strong>
        </li>
        {typeof days === 'number' && (
          <li>
            <CalendarDays />
            <span>変更の日から</span>
            <strong>{days}日以内</strong>
          </li>
        )}
      </ul>
    </section>
  )
}
