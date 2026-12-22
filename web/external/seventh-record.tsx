import { useRef, useEffect, useState } from 'react'
import {
  ArrowUpRight,
  ChevronDown,
  Download,
  Link2,
  MessageCircleQuestion,
  BookOpen,
  ChevronRight,
  Check,
  Plus,
  Minus,
} from 'lucide-react'
import type { Graded7 } from '../../checks/external/seventh-report.ts'
import type { Original7, Target7 } from '../../checks/external/seventh-labels.ts'
import type { Grade6 } from '../../checks/external/sixth-report.ts'
import { External, downloadJson, github } from '../ui.tsx'
import { formatValue } from '../../src/consult/options.ts'
import {
  advice7,
  dictionaries7,
  download7,
  guidance7,
  originals7,
  root7,
  shift7,
  status7,
  targets7,
  topics7,
  type Set7,
  type Side7,
} from './seventh-data.ts'

function Law({ code, side = 'candidate' }: { code: string; side?: Side7 }) {
  const ref = dictionaries7[side].laws[code]
  if (!ref) return <span>{code}</span>
  const [, number, paragraph] = code.split('.')
  return (
    <a href={'#laws/text/' + ref.volume + '/' + number + (paragraph ? '/' + paragraph : '')}>
      {ref.title}
      <ArrowUpRight aria-hidden size={14} />
    </a>
  )
}
function Sources({ item }: { item: Graded7 }) {
  const { sample: x, after: a } = item
  const rules = [...new Set([...x.expected, ...a.row.selected])]
  const guides = [...new Set([...x.guides, ...a.guides.selected])]
  if (!rules.length && !guides.length) return null
  return (
    <section className="s7-basis">
      <h4>
        <BookOpen size={16} aria-hidden />
        判定と案内の根拠
      </h4>
      {rules.map((id) => {
        const r = dictionaries7.candidate.rules[id]
        return (
          <div key={id} className="s7-rule">
            <p>
              <b>{r.name}</b>　<Law code={r.primary} />
            </p>
            <p>{r.scope}</p>
          </div>
        )
      })}
      {guides.map((id) => {
        const guide = advice7.candidate[id]
        const shown = a.guides.selected.includes(id),
          wanted = x.guides.includes(id)
        return (
          <details key={id} className="s7-guide">
            <summary>
              <span>{!shown ? '不足した案内' : !wanted ? '追加の案内' : '提示した案内'}</span>
              <b>{guide.title}</b>
              <ChevronDown size={15} aria-hidden />
            </summary>
            <p>{guide.answer}</p>
            {guide.limit && <p>{guide.limit}</p>}
            <div className="s7-links">
              {guide.refs.map((r) => (
                <Law key={r} code={r} />
              ))}
              {guide.sources.map((s, i) => (
                <External key={i} href={s.url}>
                  {s.title}
                  {s.locator ? '　' + s.locator : ''}
                </External>
              ))}
            </div>
          </details>
        )
      })}
    </section>
  )
}
const phase: Record<string, string> = { review: '個別確認', ready: '入力確認', paused: '回答を保留' }
function Source({ row }: { row: Original7 }) {
  const s = row.source
  return (
    <div className="s7-cite">
      <External href={s.url}>
        {s.owner}　{s.page ? s.page + 'ページ　' : ''}掲載順 {s.position}
      </External>
      {s.url.split('#')[0] !== s.listing && <External href={s.listing}>掲載元の目次</External>}
      <details>
        <summary>
          原文の指紋
          <ChevronDown size={14} aria-hidden />
        </summary>
        <code>SHA-256　{s.sha256}</code>
      </details>
    </div>
  )
}
const same = (a: string[], b: string[]) => a.length === b.length && a.every((x) => b.includes(x))
function FieldRow({ field }: { field: Grade6['fields'][number] }) {
  const { topic, key, wanted, actual, state } = field
  const f = dictionaries7.candidate.rules[topic].fields[key]
  const display = (v: number | string | null) => (v === null ? '空欄' : formatValue(f, v))
  return (
    <tr data-diff={state !== 'correct'}>
      <th scope="row">{f.label}</th>
      <td>{display(wanted)}</td>
      <td>{state === 'unavailable' ? '判定なし' : display(actual)}</td>
    </tr>
  )
}
function Part({ row, index, item }: { row: Target7; index: number; item: Graded7 }) {
  const { sample: x, after } = item
  const source = originals7.get(row.id)!
  const reading = x.candidate
  const out = reading.parts[index]
  const observed = (reading.observed.parts ?? [reading.observed])[index]
  const follows = Object.entries(out?.next ?? {}).map(
    ([id, k]) => dictionaries7.candidate.rules[id]?.fields[k]?.label ?? phase[k] ?? k,
  )
  const matched = out?.origin === row.id
  const fields = after.fields.filter((f) => f.origin === row.id)
  return (
    <section className="s7-part">
      {x.tag === 'paired' && (
        <h4>
          <span>{index + 1}件目</span>
          <a href={root7 + '/' + source.group + '/' + source.id}>
            {row.title}
            <ArrowUpRight size={15} aria-hidden />
          </a>
        </h4>
      )}
      <p className="s7-reason">{row.note}</p>
      {row.gap && (
        <p className="s7-gap">
          <b>この版で扱えない点</b>
          <span>{row.gap}</span>
        </p>
      )}
      {!matched && <p>原問との対応を確認できません。</p>}
      <table className="s7-contrast">
        <thead>
          <tr>
            <th scope="col">確認項目</th>
            <th scope="col">期待した応答</th>
            <th scope="col">初回の応答</th>
          </tr>
        </thead>
        <tbody>
          <tr data-diff={!matched || !same(row.expected, observed?.selected ?? [])}>
            <th scope="row">判定</th>
            <td>{topics7(row.expected)}</td>
            <td>{topics7(observed?.selected ?? [])}</td>
          </tr>
          <tr data-diff={!matched || out?.article || !same(row.guides, out?.guides ?? [])}>
            <th scope="row">案内</th>
            <td>{guidance7(row.guides)}</td>
            <td>{out?.article ? '指定された条文を表示' : guidance7(out?.guides ?? [])}</td>
          </tr>
          {fields.map((f) => (
            <FieldRow key={f.topic + '.' + f.key} field={f} />
          ))}
        </tbody>
      </table>
      {!!observed?.suggestions.length && (
        <p className="s7-suggest">
          <b>選択候補</b>　{topics7(observed.suggestions)}
        </p>
      )}
      {(out?.ask || !!follows.length) && (
        <p className="s7-follow">
          <MessageCircleQuestion size={17} aria-hidden />
          <b>{out?.ask ? '聞き返し' : '次の確認'}</b>
          <span>{out?.ask ?? follows.join(' ／ ')}</span>
        </p>
      )}
      <Source row={source} />
    </section>
  )
}
function Details({ item }: { item: Graded7 }) {
  const { sample: x, before, after } = item
  const targets = targets7(x)
  return (
    <div className="s7-detail">
      {targets.map((row, i) => (
        <Part item={item} index={i} row={row} key={row.id} />
      ))}
      <Sources item={item} />
      <details className="s7-prev">
        <summary>
          <span>旧版と見比べる</span>
          <span>
            {status7(before)[0]} → {status7(after)[0]}
          </span>
          <ChevronDown size={16} aria-hidden />
        </summary>
        {targets.map((t, i) => {
          const prev = x.reference.parts[i],
            res = (x.reference.observed.parts ?? [x.reference.observed])[i]
          return (
            <div key={t.id}>
              {targets.length > 1 && (
                <b>
                  {i + 1}件目　{t.title}
                </b>
              )}
              <p>以前の判定　{topics7(res?.selected ?? [], 'reference')}</p>
              <p>
                以前の案内　
                {prev?.article ? '指定された条文を表示' : guidance7(prev?.guides ?? [], 'reference')}
              </p>
              {prev?.ask && <p>以前の聞き返し　{prev.ask}</p>}
            </div>
          )
        })}
      </details>
      <div className="s7-actions">
        <button
          className="text-link"
          type="button"
          onClick={() => downloadJson(download7(item), 'seventh-' + x.id)}
        >
          <Download size={15} aria-hidden />
          この記録を保存
        </button>
        <External href={github('checks/external/seventh-observed.jsonl')}>全件の観測</External>
      </div>
    </div>
  )
}

export function SeventhRecord({ item, group, initial }: { item: Graded7; group: Set7; initial?: string }) {
  const { sample: x, after } = item
  const [open, toggle] = useState(initial === x.id)
  const anchor = useRef<HTMLButtonElement>(null)
  const shift = shift7(item)
  const [why, tone] = status7(after)
  useEffect(() => {
    if (initial !== x.id) return
    const frame = requestAnimationFrame(() => {
      anchor.current?.focus({ preventScroll: true })
      anchor.current?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(frame)
  }, [initial, x.id])
  return (
    <article className={'s7-entry' + (open ? ' raised' : '')} data-case={x.id}>
      <div className="s7-row">
        <h3>
          <button type="button" ref={anchor} aria-expanded={open} onClick={() => toggle(!open)}>
            <span className="s7-area">
              {x.tag !== 'paired' ? x.area : x.group === 'two' ? '別件で2判定' : '片方だけ判定'}
              <small>{x.id}</small>
            </span>
            <strong>{x.title}</strong>
            <span className={'s7-why ' + tone}>
              {tone === 'hit' && <Check aria-hidden size={14} />}
              {why}
            </span>
            {!!shift && (
              <span className={'s7-move ' + (shift > 0 ? 'up' : 'down')}>
                {shift > 0 ? <Plus size={12} aria-hidden /> : <Minus size={12} aria-hidden />}
                {shift > 0 ? '改善' : '悪化'}
              </span>
            )}
            <ChevronRight className="s7-open" aria-hidden size={17} />
          </button>
        </h3>
        <a
          className="s7-permalink"
          aria-label={x.title + 'の固定リンク'}
          title="固定リンク"
          href={root7 + '/' + group + '/' + x.id}
          onClick={() => toggle(true)}
        >
          <Link2 size={16} />
        </a>
      </div>
      {open && <Details item={item} />}
    </article>
  )
}
