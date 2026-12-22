import { entryFields } from '../../src/consult/fields.ts'
import { Check, CheckCheck, ChevronRight, BookOpenText, Pencil, Clock3 } from 'lucide-react'
import { confirmCrossing, type Dialog } from '../../src/consult/dialog.ts'
import { formatValue } from '../../src/consult/options.ts'
import { fieldError } from '../../src/engine.ts'

export function Summary({
  session,
  active,
  edit,
  held,
  origins,
}: {
  session: Dialog
  active?: string
  edit: (key: string) => void
  held: boolean
  origins?: Record<string, { from: string }>
}) {
  const { rule, proposed, facts, skipped } = session
  const fields = entryFields(rule, facts)
  const signal = confirmCrossing(session)
  const count = signal
    ? 0
    : fields.filter(([key, f]) => facts[key] !== undefined && !fieldError(f, facts[key])).length
  return (
    <div className="ask-overview">
      <section tabIndex={-1} aria-label="相談の条件" className="ask-facts">
        <div className="ask-facts-title">
          <h2>判定条件</h2>
          <span>
            {count} <span>/ {fields.length} 項目</span>
          </span>
        </div>
        <div className="ask-progress" aria-hidden="true">
          {fields.map(([key], i) => (
            <i key={key} className={i < count ? 'done' : ''} />
          ))}
        </div>
        <div className="ask-list">
          {fields.map(([key, field], i) => {
            const value = facts[key]
            const pending = skipped.includes(key)
            const current = active === key
            const has = value !== undefined
            const completed = !signal && has && !fieldError(field, value)
            return (
              <button
                key={key}
                type="button"
                data-fact={key}
                aria-current={current ? 'step' : undefined}
                className={(current ? 'current ' : '') + (completed ? 'done' : '')}
                onClick={() => edit(key)}
              >
                <i>{completed ? <Check size={14} /> : pending ? <Clock3 size={13} /> : i + 1}</i>
                <span>
                  <span className="ask-list-key">
                    {field.label}
                    {proposed.includes(key) && <small>{signal ? '信号を確認' : '質問から'}</small>}
                    {origins?.[key] && <small>引き継ぎ</small>}
                  </span>
                  <b>
                    {has
                      ? formatValue(field, value)
                      : current
                        ? '回答中'
                        : pending
                          ? 'あとで回答'
                          : held
                            ? '未確認'
                            : '未入力'}
                  </b>
                </span>
                {has ? <Pencil size={14} /> : <ChevronRight size={16} />}
              </button>
            )
          })}
        </div>
      </section>
      <div className="ask-scope">
        <h2>
          <BookOpenText size={15} />
          確認できる範囲
        </h2>
        <p>{rule.scope}</p>
      </div>
    </div>
  )
}

const shortLabels: Record<string, Record<string, string>> = {
  leave: { months: '勤続期間', minutes: '週所定労働時間', days: '所定労働日数', period: '日数の単位' },
  wage: { prefecture: '勤務先', hourly: '時給' },
  break: { work: '実労働時間', rest: '休憩時間' },
}

export function Readback({
  session,
  recent,
  edit,
}: {
  session: Dialog
  recent?: string
  edit: (key: string) => void
}) {
  const { rule, facts, skipped, proposed } = session
  const items = entryFields(rule, facts).filter(([key]) => (recent ? recent === key : proposed.includes(key)))
  if (!items.length) return null
  const many = items.length > 2
  return (
    <div className={'ask-read' + (many ? ' many' : '')}>
      <span>
        <CheckCheck size={15} />
        {recent ? '前の回答' : many ? '質問から' + items.length + '項目を仮入力' : '質問から'}
      </span>
      {items.map(([key, field]) => (
        <button key={key} type="button" onClick={() => edit(key)}>
          <span className="read-content">
            <span>{shortLabels[rule.id]?.[key] ?? field.label}</span>
            <b>{skipped.includes(key) ? 'あとで回答' : formatValue(field, facts[key])}</b>
          </span>
          <span className="sr-only">を変更</span>
          <Pencil size={12} />
        </button>
      ))}
    </div>
  )
}
