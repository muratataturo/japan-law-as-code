import { useState } from 'react'
import { BookOpen, CalendarDays, Check, ChevronDown, CircleHelp, FileText, Scale } from 'lucide-react'
import type { Decision, Facts } from '../../src/engine.ts'
import { decide } from '../../src/registry.ts'
import { termIds, termSources } from '../../src/rules/term.ts'
import { External } from '../ui.tsx'
import './term.css'

export const showsTerm = (d: Decision) =>
  termIds.has(d.rule) && ['met', 'unmet', 'calculated'].includes(d.status)
export function TermBadge({ d }: { d: Decision }) {
  const label =
    d.rule === 'termnotice'
      ? d.values.actualLead !== undefined
        ? '予告日の比較'
        : '予告の範囲'
      : d.rule === 'termletter'
        ? '理由の証明'
        : d.rule === 'termcap'
          ? '上限の変更'
          : d.rule === 'termlong'
            ? '期間への配慮'
            : d.values.renewOutline
              ? '雇止めの原則'
              : '入力した条件での判断'
  return (
    <span className="badge blue">
      <Scale size={15} aria-hidden />
      {label}
    </span>
  )
}
type Props = { d: Decision; f: Facts }
function showDate(s: string) {
  const [y, m, day] = s.split('-').map(Number)
  return (
    <time dateTime={s}>
      <small>{y}年</small>
      {m}月{day}日
    </time>
  )
}
function Deadline({ d, f }: Props) {
  const due = d.values.termDeadline
  if (!due) return null
  const late = Number(d.values.daysShort) > 0
  return (
    <div className="expiry-grid" aria-label="予告と満了の日付">
      <div>
        <span>予告の期限</span>
        {showDate(String(due))}
      </div>
      {f.termTold && (
        <div className={late ? 'expiry-late' : 'expiry-fine'}>
          <span>届いた日</span>
          {showDate(String(f.termTold))}
        </div>
      )}
      <div>
        <span>満了日</span>
        {showDate(String(f.termEnd))}
      </div>
    </div>
  )
}
function NoticeScale({ d }: { d: Decision }) {
  const n = Number(d.values.actualLead),
    short = Number(d.values.daysShort)
  if (!Number.isFinite(n)) return null
  const width = 100 * Math.min(n / 30, 1)
  return (
    <div className={'expiry-days ' + (short ? 'short' : '')}>
      <div>
        <strong>{n.toLocaleString('ja-JP')}日前</strong>
        <span>
          {short
            ? short + '日不足'
            : n === 30
              ? 'ちょうど30日'
              : (n - 30).toLocaleString('ja-JP') + '日早く予告'}
        </span>
      </div>
      <div aria-hidden className="expiry-bar">
        <i style={{ width: width + '%' }} />
      </div>
      <div className="expiry-markers">
        <span>満了当日</span>
        <span>30日前の基準</span>
      </div>
    </div>
  )
}
function Workshop() {
  const [times, setTimes] = useState('two')
  const [years, setYears] = useState('year')
  const [prior, setPrior] = useState('no')
  const sample = decide('termnotice', {
    termScene: 'end',
    termPrior: prior,
    ...(prior === 'yes'
      ? {}
      : {
          termCount: times,
          ...(times === 'many' ? {} : { termService: years }),
          ...(times === 'many' || years === 'over' ? { termMode: 'rule' } : {}),
        }),
  })
  return (
    <details className="expiry-lab">
      <summary>
        <span>2回と3回で比べる</span>
        <ChevronDown size={17} aria-hidden />
      </summary>
      <div>
        <p>例の条件を変えて試せます。相談内容や判定ログには反映しません。</p>
        {(
          [
            [
              '更新回数',
              times,
              setTimes,
              [
                ['two', '2回'],
                ['many', '3回'],
              ],
            ],
            [
              '継続勤務',
              years,
              setYears,
              [
                ['year', '1年ちょうど'],
                ['over', '1年を超える'],
              ],
            ],
            [
              '不更新の事前明示',
              prior,
              setPrior,
              [
                ['no', 'なし'],
                ['yes', 'あり'],
              ],
            ],
          ] as const
        ).map(([label, current, select, options]) => (
          <div className="expiry-try" key={label} role="group" aria-label={label}>
            <span>{label}</span>
            <div>
              {options.map(([key, t]) => (
                <button type="button" key={key} aria-pressed={key === current} onClick={() => select(key)}>
                  {t}
                </button>
              ))}
            </div>
          </div>
        ))}
        <output aria-live="polite">
          <strong>{sample.values.noticeRequired ? '予告が必要' : '告示の予告対象外'}</strong>
          {sample.steps.at(-1)?.detail}
        </output>
      </div>
    </details>
  )
}

const cases = [
  [
    '博報堂事件',
    '福岡地裁　2020年3月17日',
    '期待を認めた',
    '29回の更新の経緯と、更新上限に例外があったことなどを考慮。会社が更新を拒んだ事情も評価され、同じ条件での承諾が認められました。',
    termSources.cases.url,
  ],
  [
    '日本通運事件',
    '横浜地裁川崎支部　2021年3月30日',
    '期待を認めず',
    '当初から上限が示されたことや実際の運用などを考慮。4回の更新があっても、更新への合理的な期待は認められませんでした。',
    termSources.contrast.url,
  ],
] as const
function Judgments() {
  return (
    <details className="expiry-lab">
      <summary>
        <span>更新への期待をめぐる2つの裁判例</span>
        <ChevronDown size={17} aria-hidden />
      </summary>
      <div>
        <p>判断に使われた事情の違いを比べます。更新回数による線引きはできません。</p>
        {cases.map(([name, court, point, reason, url]) => (
          <article key={name}>
            <div>
              <strong>{name}</strong>
              <span>{point}</span>
            </div>
            <small>{court}</small>
            <p>{reason}</p>
            <External href={url}>厚生労働省の資料を読む</External>
          </article>
        ))}
      </div>
    </details>
  )
}
const legalSteps = [
  ['更新の申込み', '満了までの申込みか、満了後遅滞のない申込み'],
  ['契約の実態・更新期待', '解雇と実質的に同じか、更新を期待する合理的理由があるか'],
  ['拒絶の理由', '客観的に合理的な理由を欠き、社会通念上も相当と認められないか'],
] as const
function Renewal({ f }: { f: Facts }) {
  const checked = [
    f.renewOffer === 'by' || f.renewOffer === 'after',
    f.renewGround === 'equal' || f.renewGround === 'expect' || f.renewGround === 'both',
    f.renewRefusal === 'unjustified',
  ]
  const outside = [false, f.renewGround === 'neither', f.renewRefusal === 'outside']
  const state = (i: number) => (checked[i] ? '条件あり' : outside[i] ? '該当せず' : '個別確認')
  const cycle = f.renewFocus === 'guide'
  return (
    <>
      <ol className="expiry-route">
        {legalSteps.map(([label, body], i) => (
          <li key={label}>
            <span aria-hidden>{checked[i] ? <Check size={16} /> : i + 1}</span>
            <div>
              <div>
                <strong>{label}</strong>
                {!cycle && <small className={checked[i] ? '' : 'pending'}>{state(i)}</small>}
              </div>
              <p>{body}</p>
            </div>
          </li>
        ))}
      </ol>
      <p className="expiry-caution">
        3つがそろうと、従前と同じ労働条件での承諾があったとみなされます。更新の経緯、会社の説明、意思表示の記録を保管してください。
      </p>
      <Judgments />
    </>
  )
}
function Proof({ d }: { d: Decision }) {
  const values = d.values
  return (
    <>
      <div className="expiry-slip">
        <FileText size={23} aria-hidden />
        <div>
          <strong>{values.articlePart === 1 ? '雇止めの予告後' : '満了で更新されなかった後'}</strong>
          <p>
            {values.requested
              ? '請求日と、書面にどんな理由が書かれていたかを記録してください。'
              : '例文を使って会社に請求できます。実際の状況にあわせて調整してください。'}
          </p>
        </div>
      </div>
      <details className="expiry-lab">
        <summary>
          <span>請求文の例を見る</span>
          <ChevronDown size={17} aria-hidden />
        </summary>
        <div>
          <p>
            私の有期労働契約について、
            {values.articlePart === 1
              ? '満了時に更新しないとの予告を受けました'
              : '満了時に更新されませんでした'}
            。更新しない具体的な理由を記載した証明書の交付をお願いします。
          </p>
          <p>これは証明書だけを求める文例です。更新を希望する意思は別に明確に伝えてください。</p>
        </div>
      </details>
    </>
  )
}
export function TermResult({ d, f }: Props) {
  if (!termIds.has(d.rule) || d.status === 'missing' || d.status === 'invalid') return null
  const isRenew = d.rule === 'termrenew'
  const isNotice = d.rule === 'termnotice'
  const unknown = d.status === 'review'
  const part = d.values.articlePart
  const anchor = isNotice
    ? '第2条'
    : d.rule === 'termletter'
      ? '第3条' + (part ? '第' + part + '項' : '')
      : d.rule === 'termcap'
        ? '第1条'
        : '第4条'
  const other =
    (isRenew && f.renewFocus !== 'guide' && f.renewFocus !== 'apply') ||
    (isNotice && f.termScene !== 'end') ||
    (d.rule === 'termletter' && f.letterStage !== 'ended' && f.letterStage !== 'told')
  if (other) return null
  const cite = isRenew ? termSources.circular : termSources.standard
  const threshold = isNotice || d.rule === 'termletter'
  return (
    <section className="expiry" aria-label="有期契約の確認結果">
      {unknown && (
        <div className="expiry-flag">
          <CircleHelp size={18} aria-hidden />
          確認したい事情
        </div>
      )}
      {isNotice && d.values.noticeRequired === 1 && (
        <>
          <Deadline d={d} f={f} />
          <NoticeScale d={d} />
          {d.values.termDeadline && (
            <p className="expiry-note">
              <CalendarDays size={15} aria-hidden />
              満了日から土日・祝日を含む暦日で30日戻した目安です。
            </p>
          )}
        </>
      )}
      {threshold && (
        <div className="expiry-condition">
          <strong>{isNotice ? '予告' : '理由の証明'}の対象</strong>
          <p>
            {f.termPrior === 'yes' ? (
              '今回で終了するとあらかじめ明示された契約は除かれます。'
            ) : (
              <>
                更新<strong>3回以上</strong> または 継続勤務<strong>1年超</strong>
                。あらかじめ不更新が明示された場合を除きます。
              </>
            )}
          </p>
        </div>
      )}
      {d.rule === 'termletter' && part && <Proof d={d} />}
      {isRenew && <Renewal f={f} />}
      {d.rule === 'termcap' && (
        <div className="expiry-condition">
          <strong>上限の明示と変更理由の説明</strong>
          <p>
            契約を結ぶときの上限の有無・内容の明示と、契約後に上限を設けたり短縮したりする理由の説明は別の手続です。
          </p>
        </div>
      )}
      {d.rule === 'termlong' && (
        <div className="expiry-condition">
          <strong>次も更新する場合の確認</strong>
          <p>
            更新済み<strong>1回以上</strong> かつ 継続勤務<strong>1年超</strong>
            。最初の契約は更新回数に含めません。
          </p>
        </div>
      )}
      {isNotice && <Workshop />}
      <External className="expiry-source" href={cite.url}>
        <BookOpen size={16} aria-hidden />
        <span>{isRenew ? '労働契約法第19条の施行通達' : '雇止め等に関する基準 ' + anchor}</span>
      </External>
    </section>
  )
}
