import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, ChevronDown, Download, Link2 } from 'lucide-react'
import { External, downloadJson, github } from '../ui.tsx'
import { topicRule } from '../../src/consult/plan/topics.ts'
import { resolveRef } from '../../src/consult/guides.ts'
import { formatValue } from '../../src/consult/options.ts'
import { names } from './entries.tsx'
import { pins6, titles6, type Graded6 } from '../../checks/external/sixth-report.ts'
import type { Group6, Original6 } from '../../checks/external/sixth-labels.ts'
import { root6, byId6, advice6, guidance, why6 } from './sixth-data.ts'
import report from '../../checks/external/sixth-report.json' with { type: 'json' }

function Law({ code }: { code: string }) {
  const r = resolveRef(code)
  return (
    <a href={'#laws/text/' + r.volume.key + '/' + r.num + (r.paragraph ? '/' + r.paragraph : '')}>
      {r.title}
      <ArrowUpRight aria-hidden size={14} />
    </a>
  )
}
function Source6({ sample }: { sample: Original6 }) {
  const { source: s } = sample
  return (
    <div className="s6-source">
      <External href={s.url}>
        {s.owner}　{s.page ? s.page + 'ページ　' : ''}第{s.position}問
      </External>
      <code>SHA-256　{s.sha256}</code>
    </div>
  )
}
function Field6({ value }: { value: Graded6['after']['fields'][number] }) {
  const { key, topic, wanted, actual, state } = value
  const rule = topicRule(topic)!
  const field = rule.fields[key]
  const display = (v: number | string | null) => (v === null ? '空欄' : formatValue(field, v))
  return (
    <tr className={state === 'correct' ? '' : 'miss'}>
      <th scope="row">{field.label}</th>
      <td>{display(wanted)}</td>
      <td>{state === 'unavailable' ? '判定なし' : display(actual)}</td>
    </tr>
  )
}
const stepName: Record<string, string> = { review: '個別確認', ready: '入力確認', paused: '回答を保留' }
const equalIds = (a: string[], b: string[]) => a.length === b.length && a.every((id) => b.includes(id))
function Evidence6({ item }: { item: Graded6 }) {
  const { sample: x, after: a, before: b } = item
  const parts = x.tag === 'paired' ? x.parts : [x]
  const guideIds = [...new Set([...a.guides.selected, ...x.guides])]
  const topics = [...new Set([...a.row.selected, ...x.expected])]
  const originals = parts.map((p) => byId6.get(p.id)!.sample as Original6)
  function download() {
    downloadJson(
      {
        format: 'jp-law-ask-sixth-item/v1',
        ...pins6,
        fileSha256: report.sha256,
        sample: x,
        grade: { before: b, after: a },
        sources: originals.map((p) => ({ id: p.id, ...p.source })),
        advice: Object.fromEntries(guideIds.map((id) => [id, advice6[id]])),
      },
      'sixth-' + x.id,
    )
  }
  return (
    <div className="s6-body">
      {parts.map((p, i) => {
        const out = x.candidate.parts[i],
          current = x.candidate.observed.parts?.[i] ?? x.candidate.observed
        const fields = a.fields.filter((f) => f.origin === p.id)
        const follow = Object.entries(out.next).map(
          ([id, key]) => topicRule(id)?.fields[key]?.label ?? stepName[key] ?? key,
        )
        return (
          <section key={p.id} className="s6-piece">
            {x.tag === 'paired' && (
              <h4>
                {i + 1}件目　
                <a href={root6 + '/' + originals[i].section + '/' + p.id}>
                  {p.title}
                  <ArrowUpRight size={14} aria-hidden />
                </a>
              </h4>
            )}
            <p className="s6-note">{p.note}</p>
            {p.gap && (
              <p className="s6-gap">
                <b>この版の未対応</b>
                {p.gap}
              </p>
            )}
            <table className="s6-table">
              <thead>
                <tr>
                  <th scope="col">確認点</th>
                  <th scope="col">期待した応答</th>
                  <th scope="col">初回の実測</th>
                </tr>
              </thead>
              <tbody>
                <tr className={out.origin === p.id && equalIds(p.expected, current.selected) ? '' : 'miss'}>
                  <th scope="row">判定</th>
                  <td>{names(p.expected)}</td>
                  <td>{names(current.selected)}</td>
                </tr>
                <tr className={out.origin === p.id && equalIds(p.guides, out.guides) ? '' : 'miss'}>
                  <th scope="row">案内</th>
                  <td>{guidance(p.guides)}</td>
                  <td>{guidance(out.guides)}</td>
                </tr>
                {fields.map((f) => (
                  <Field6 key={f.topic + f.key} value={f} />
                ))}
              </tbody>
            </table>
            {out.origin !== p.id && <p>原問との対応を確認できません。</p>}
            {current.suggestions.length > 0 && <p>選択候補　{names(current.suggestions)}</p>}
            {out.ask && <p>聞き返し　{out.ask}</p>}
            {follow.length > 0 && <p>次の確認　{follow.join(' ／ ')}</p>}
            <Source6 sample={originals[i]} />
          </section>
        )
      })}
      {(!!guideIds.length || !!topics.length) && (
        <div className="s6-authority">
          {topics.map((id) => (
            <p key={id}>
              {topicRule(id)?.name}　<Law code={topicRule(id)!.primary} />
            </p>
          ))}
          {guideIds.map((id) => {
            const g = advice6[id]
            return (
              <details key={id}>
                <summary>
                  <span>
                    {a.guides.selected.includes(id) ? '提示した案内' : '不足した案内'}　{g.title}
                  </span>
                  <ChevronDown size={16} />
                </summary>
                <p>{g.answer}</p>
                <p>{g.limit}</p>
                <div className="s6-stack">
                  {g.refs.map((ref) => (
                    <Law key={ref} code={ref} />
                  ))}
                  {g.sources.map((s, i) => (
                    <External key={i} href={s.url}>
                      {s.title}
                      {s.locator ? '　' + s.locator : ''}
                    </External>
                  ))}
                </div>
              </details>
            )
          })}
        </div>
      )}
      <details className="s6-before">
        <summary>
          道路7テーマを加える前の応答
          <ChevronDown size={16} />
        </summary>
        <p>判定　{names(b.row.selected)}</p>
        <p>
          案内　
          {b.guides.selected
            .map((id) => (report.advice.reference as Record<string, { title: string }>)[id].title)
            .join(' ／ ') || 'なし'}
        </p>
      </details>
      <div className="s6-actions">
        <button className="button outline" onClick={download}>
          <Download size={15} />
          1件の記録を保存
        </button>
        <External href={github('checks/external/sixth-observed.jsonl')}>全件の記録</External>
      </div>
    </div>
  )
}

export function Case6({ item, group, initial }: { item: Graded6; group: Group6; initial?: string }) {
  const { sample: x, after: a } = item
  const summary = useRef<HTMLButtonElement>(null)
  const [open, toggle] = useState(initial === x.id)
  const href = root6 + '/' + group + '/' + x.id
  useEffect(() => {
    if (initial !== x.id) return
    const t = requestAnimationFrame(() => {
      summary.current?.focus({ preventScroll: true })
      summary.current?.scrollIntoView({ block: 'start' })
    })
    return () => cancelAnimationFrame(t)
  }, [x.id, initial])
  const tone =
    !a.requested && a.noDirect
      ? 'out'
      : a.direct && a.fields.every((f) => f.state === 'correct')
        ? 'ok'
        : a.anyRelevant
          ? 'some'
          : 'miss'
  return (
    <article className={'s6-record' + (open ? ' is-open' : '')} data-case={x.id}>
      <div className="s6-row">
        <h3>
          <button type="button" aria-expanded={open} ref={summary} onClick={() => toggle(!open)}>
            <span className="s6-meta">
              <span>{titles6[x.section]}</span>
              <small>{x.tag === 'paired' ? x.parts.map((p) => p.id).join(' ＋ ') : x.id}</small>
            </span>
            <strong>{x.title}</strong>
            <span className={'s6-status ' + tone}>{why6(item)}</span>
            <ChevronDown size={18} aria-hidden />
          </button>
        </h3>
        <a
          className="s6-permalink"
          aria-label={x.title + 'の固定リンク'}
          href={href}
          title="この質問の固定リンク"
          onClick={() => toggle(true)}
        >
          <Link2 size={16} />
        </a>
      </div>
      {open && <Evidence6 item={item} />}
    </article>
  )
}
