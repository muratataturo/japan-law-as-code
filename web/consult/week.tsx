import { useRef, useState, type ReactNode } from 'react'
import { CalendarDays, ChevronDown, Clock3, ArrowRight, Check } from 'lucide-react'
import { clockWords, weekNames, workdays, type WeekKey } from '../../src/rules/week-overtime.ts'
import type { Decision, Facts } from '../../src/engine.ts'
import type { Dialog } from '../../src/consult/dialog.ts'
import './week.css'

type Draft = { [key in WeekKey]: [string, string] }
export type WeekEntries = [WeekKey, number][]
function write(value: number): [string, string] {
  return [String(Math.floor(value / 60)), String(value % 60).padStart(2, '0')]
}
function time([h, m]: [string, string]) {
  const hours = h.normalize('NFKC'),
    minutes = m.normalize('NFKC')
  if (!h && !m) return undefined
  if (!/^\d{1,2}$/.test(hours) || !/^\d{0,2}$/.test(minutes) || Number(minutes) > 59) return NaN
  const value = Number(hours) * 60 + Number(minutes)
  return value > 1440 ? NaN : value
}
function initial(f: Facts) {
  return Object.fromEntries(
    workdays.map((k) => [k, typeof f[k] === 'number' ? write(f[k]) : ['', '']]),
  ) as Draft
}
function WeekTable({
  session,
  apply,
  close,
}: {
  session: Dialog
  apply: (entries: WeekEntries) => void
  close: () => void
}) {
  const facts = session.facts
  const [draft, set] = useState(() => initial(facts))
  const hours = workdays.map((k) => time(draft[k]))
  const entries: WeekEntries = []
  const invalid = workdays.filter((_, i) => Number.isNaN(hours[i]))
  workdays.forEach((k, i) => {
    const n = hours[i]
    if (n !== undefined && Number.isFinite(n) && n !== facts[k]) entries.push([k, n])
  })
  const filled = hours.filter(Number.isFinite).length
  const empty = workdays.filter((k) => time(draft[k]) === undefined)
  const weekdays = empty.filter((k) => k !== 'sun' && k !== 'sat')
  const weekend = empty.filter((k) => k === 'sun' || k === 'sat')
  const holiday = facts.holiday as string
  const conflict = hours.some((v, i) => v === 0 && workdays[i] === holiday)
  const seven = holiday === 'none' && hours.every((v) => v !== undefined && v > 0)
  const note = invalid.length
    ? invalid.map((k) => weekNames[k] + '曜').join('・') +
      'は0時間00分〜24時間00分で入力してください。分は0〜59です。'
    : conflict
      ? '「働いた法定休日」の実働が0分です。勤務した日か、曜日の選択を確認してください。'
      : seven
        ? '7日とも勤務があります。法定休日に働いたかを確認してください。'
        : ''
  function preset(keys: WeekKey[], n: number) {
    const next = { ...draft }
    for (const key of keys) next[key] = write(n)
    set(next)
  }
  function change(key: WeekKey, part: 0 | 1, s: string) {
    const next = [...draft[key]] as [string, string]
    next[part] = s
    set({ ...draft, [key]: next })
  }
  return (
    <form
      className="week-table"
      aria-label="曜日別の実働をまとめて入力"
      onSubmit={(e) => {
        e.preventDefault()
        if (!note && entries.length) apply(entries)
      }}
    >
      <p>休憩を除いた同じ週の実働です。休みは0時間、未確認の日は空欄にします。</p>
      <div className="week-tools">
        <span>空欄だけに反映</span>
        <button type="button" disabled={!weekdays.length} onClick={() => preset(weekdays, 480)}>
          月〜金 8時間
        </button>
        <button type="button" disabled={!weekdays.length} onClick={() => preset(weekdays, 540)}>
          月〜金 9時間
        </button>
        <button type="button" disabled={!weekend.length} onClick={() => preset(weekend, 0)}>
          土日 休み
        </button>
      </div>
      <div className="week-lines">
        {workdays.map((k, i) => {
          const day = weekNames[k] + '曜',
            legal = holiday === k
          const bad = invalid.includes(k) || (conflict && legal)
          return (
            <div key={k} className={legal ? 'week-legal' : ''}>
              <b>
                {weekNames[k]}
                {legal && <small>法休</small>}
              </b>
              {([0, 1] as const).map((j) => (
                <label key={j}>
                  <input
                    type="text"
                    autoComplete="off"
                    inputMode="numeric"
                    aria-label={day + 'の実働' + (j === 0 ? '・時間' : '・分')}
                    placeholder={j === 0 ? '—' : '00'}
                    aria-invalid={bad}
                    value={draft[k][j]}
                    onChange={(e) => change(k, j, e.currentTarget.value)}
                  />
                  {j === 0 ? '時間' : '分'}
                </label>
              ))}
              <button
                type="button"
                aria-label={day + 'を休みにする'}
                aria-pressed={hours[i] === 0}
                onClick={() => preset([k], 0)}
              >
                休み
              </button>
            </div>
          )
        })}
      </div>
      {holiday !== 'none' && <p>「法休」は勤務した法定休日です。</p>}
      {note && (
        <p className="week-alert" role="alert">
          {note}
        </p>
      )}
      <footer>
        <span aria-live="polite">{filled} / 7日 入力</span>
        <button type="button" onClick={close}>
          戻る
        </button>
        <button disabled={!!note || !entries.length} type="submit">
          <Check size={16} aria-hidden />
          反映する
        </button>
      </footer>
    </form>
  )
}
export function WeekAnswer({
  session,
  id,
  children,
  apply,
}: {
  session: Dialog
  id?: string
  children: ReactNode
  apply: (entries: WeekEntries) => void
}) {
  const [open, setOpen] = useState(false)
  const toggle = useRef<HTMLButtonElement>(null)
  if (session.rule.id !== 'weekextra' || !workdays.some((k) => k === id)) return children
  const close = () => {
    setOpen(false)
    toggle.current?.focus()
  }
  return (
    <>
      <button
        ref={toggle}
        type="button"
        className="week-toggle"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <CalendarDays size={18} aria-hidden />
        曜日別にまとめて入力
        <ChevronDown size={17} aria-hidden />
      </button>
      {open ? <WeekTable session={session} close={close} apply={apply} /> : children}
    </>
  )
}

const series = [
  ['normal', '法定内'],
  ['dayExtra', '1日8時間超'],
  ['weekExtra', '週で追加'],
  ['holidayWork', '法定休日'],
] as const
export function WeekResult({ decision: d, facts }: { decision: Decision; facts: Facts }) {
  if (d.rule !== 'weekextra' || d.status !== 'calculated') return null
  const count = (k: string) => Number(d.values[k])
  return (
    <section className="week-result" aria-label="実働の内訳">
      <h3>
        <Clock3 aria-hidden size={18} />
        実働 <strong>{clockWords(count('all'))}</strong>
      </h3>
      {count('all') > 0 && (
        <div className="week-bar" aria-hidden>
          {series.map(([k]) => (
            <i key={k} data-kind={k} style={{ width: (100 * count(k)) / count('all') + '%' }} />
          ))}
        </div>
      )}
      <dl>
        {series.map(([k, name]) => (
          <div key={k}>
            <dt>
              <i data-kind={k} aria-hidden />
              {name}
            </dt>
            <dd>{clockWords(count(k))}</dd>
          </div>
        ))}
      </dl>
      <div className="week-equation">
        <span>法定時間外</span>
        <span>
          {clockWords(count('dayExtra'))} ＋ {clockWords(count('weekExtra'))}
        </span>
        <strong>
          <ArrowRight size={15} aria-hidden />
          {clockWords(count('legalExtra'))}
        </strong>
      </div>
      <p>
        {facts.holiday !== 'none' && weekNames[facts.holiday as WeekKey] + '曜の法定休日労働を除き、'}
        {clockWords(count('counted'))}から日ごとの超過を引き、残りが40時間を超えた分だけを追加しました。
      </p>
    </section>
  )
}
