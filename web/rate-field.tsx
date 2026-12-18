import { useState } from 'react'
import { Minus, Plus, CircleAlert } from 'lucide-react'
import { parsePercent, printPercent } from '../src/consult/percent.ts'
import type { Field } from '../src/engine.ts'

type Value = number | string
type Mode = 'percent' | 'bp'
export function RateField({
  id,
  field,
  value,
  change,
  issue,
}: {
  id: string
  field: Field & { type: 'integer' }
  value?: Value
  change: (v: Value) => void
  issue?: string
}) {
  const [preferred, setMode] = useState<Mode>('percent')
  const [input, setInput] = useState<{ value: Value; text: string; mode: Mode }>()
  const valid = typeof value === 'number' && Number.isSafeInteger(value) && value >= 0
  const mode = value !== undefined && !valid && input?.value !== value ? 'bp' : preferred
  const percent = mode === 'percent'
  const editable = !issue || value === undefined
  const raw =
    input && input.value === value && input.mode === mode
      ? input.text
      : valid && percent
        ? printPercent(value)
        : String(value ?? '')
  function enter(text: string) {
    const normalized = text.normalize('NFKC').trim()
    const v = percent
      ? parsePercent(normalized)
      : /^\d+$/.test(normalized) && Number.isSafeInteger(Number(normalized))
        ? Number(normalized)
        : normalized
    setInput({ text, value: v, mode })
    setMode(mode)
    change(v)
  }
  function step(delta: number) {
    if (!valid) return
    setInput(undefined)
    change(value + delta)
  }
  const action = percent ? '年率を0.01ポイント' : '年率を1bp'
  const error =
    issue && percent
      ? '年率は0〜' + printPercent(field.max) + '%の範囲で小数第2位まで入力してください。'
      : issue
  return (
    <div className={'form-field rate-field' + (error ? ' needs-edit' : '')}>
      <div className="field-label">
        <label htmlFor={id}>契約年率</label>
        <div className="rate-toggle" role="group" aria-label="年率の入力単位">
          {(['percent', 'bp'] as const).map((key) => (
            <button
              type="button"
              key={key}
              aria-pressed={mode === key}
              disabled={!editable && key !== mode}
              onClick={() => {
                if (key !== mode) {
                  setMode(key)
                  setInput(undefined)
                }
              }}
            >
              {key === 'percent' ? '%' : 'bp'}
            </button>
          ))}
        </div>
      </div>
      <div className="numeric">
        <button
          type="button"
          aria-label={action + '減らす'}
          disabled={!valid || value <= field.min}
          onClick={() => step(-1)}
        >
          <Minus size={17} />
        </button>
        <input
          type="text"
          id={id}
          autoComplete="off"
          maxLength={20}
          value={raw}
          spellCheck={false}
          inputMode={percent ? 'decimal' : 'numeric'}
          placeholder={percent ? '例 14.6' : '例 1460'}
          onChange={(e) => enter(e.target.value)}
          onBlur={() => {
            if (valid) setInput(undefined)
          }}
          aria-invalid={issue ? true : undefined}
          aria-describedby={id + '-help'}
        />
        <span>{percent ? '%' : 'bp'}</span>
        <button
          type="button"
          aria-label={action + '増やす'}
          disabled={!valid || value >= field.max}
          onClick={() => step(1)}
        >
          <Plus size={17} />
        </button>
      </div>
      {error ? (
        <p className="inline-issue" id={id + '-help'}>
          <CircleAlert size={15} aria-hidden="true" />
          {error}
        </p>
      ) : (
        <p className="hint rate-help" id={id + '-help'}>
          <span>{percent ? '%で入力（小数第2位まで）' : '1bp は 0.01ポイント'}</span>
          {valid && <b>{percent ? '記録 ' + value + ' bp' : '年 ' + printPercent(value) + '%'}</b>}
        </p>
      )}
    </div>
  )
}
