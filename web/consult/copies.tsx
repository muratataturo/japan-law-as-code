import { ArrowRight, Check, ClipboardCheck, FileText, Minus, TriangleAlert } from 'lucide-react'
import { decide } from '../../src/registry.ts'
import type { Decision, Facts, Rule } from '../../src/engine.ts'
import { copiesIds, type CopiesGuide } from '../../src/router/copies.ts'
import './copies.css'

const steps: Record<string, string> = {
  copyrequest: '誰が請求できるか確認する',
  copyentry: '必要な項目を載せられるか確認する',
  copywide: '住民票の広域交付を確認する',
  familywide: '戸籍の広域交付を確認する',
}
const routes: Partial<Record<CopiesGuide, string[]>> = {
  'copy-compare': ['copywide', 'familywide'],
  'copy-person': ['copyrequest'],
  'copy-written': ['copyentry'],
  'copy-address': ['copyrequest'],
  'copy-desk': ['copywide'],
  'copy-number': ['copyentry'],
  'copy-central': ['copywide'],
  'copy-counter': ['copywide'],
  'copy-network': ['copywide', 'familywide'],
  'copy-old': ['copyrequest'],
  'copy-evidence': ['copyrequest'],
  'copy-ancestry': ['familywide'],
}

export function CopiesNext({ guides, choose }: { guides: { id: string }[]; choose: (id: string) => void }) {
  const next = Array.from(
    new Set(guides.flatMap((g) => (Object.hasOwn(routes, g.id) ? (routes[g.id as CopiesGuide] ?? []) : []))),
  )
  if (!next.length) return null
  return (
    <div className="copies-next" role="group" aria-label="自分の場合を確認する">
      {next.map((id) => (
        <button key={id} type="button" onClick={() => choose(id)}>
          <FileText size={18} aria-hidden />
          <span>{steps[id]}</span>
          <ArrowRight size={17} aria-hidden />
        </button>
      ))}
    </div>
  )
}

type Line = { label: string; detail: string; state?: 'ok' | 'stop' | 'skip' | 'pending' }
const proofLabels = { valid: '所定の顔写真付き書類あり', none: '必要な書類が不足' }
const routeLabels: Record<string, string> = {
  self: '記録に載った本人',
  house: '現在または当時の同一世帯員',
  agent: '委任を受けた代理人',
  other: '別世帯の親族など',
}
const channelLabels: Record<string, string> = {
  ordinary: '住所地の本人・同一世帯員',
  wide: '住所地以外での広域交付',
  former: '本人による除票の請求',
  other: '第三者の申出',
  past: '第三者の申出による除票',
}
const atDesk: Record<string, string> = {
  current: '住民票の写し',
  domicile: '本籍入りの住民票',
  removed: '除票',
  extract: '住民票記載事項証明書',
  full: '戸籍謄本',
  archive: '除籍謄本',
  original: '改製原戸籍謄本',
  history: '戸籍の附票',
  unsupported: '未対応の記録',
}
function breakdown(d: Decision, rule: Rule, f: Facts): Line[] {
  const label = (key: string) => {
    const field = rule.fields[key]
    return field.type === 'choice' ? field.choices[f[key]] : ''
  }
  const fail = d.status === 'unmet'
  if (d.rule === 'copyentry') {
    const assess = d.values.additionalReview === 1
    return [
      { label: '手続', detail: channelLabels[f.channel] },
      { label: '表示したい項目', detail: label('mark') },
      {
        label: '写しへの記載',
        detail: fail ? 'この請求では表示不可' : assess ? '必要な理由を示して審査' : '請求時に希望を伝える',
        state: fail ? 'stop' : assess ? 'pending' : 'ok',
      },
    ]
  }
  if (d.rule === 'copyrequest') {
    const who =
      f.caller === 'house'
        ? f.record === 'current'
          ? '住民票上の同一世帯員'
          : '当時の同一世帯員'
        : routeLabels[f.caller]
    return [
      { label: '記録', detail: label('record') },
      { label: '請求する人', detail: who },
      ...(f.purpose !== undefined ? [{ label: '理由', detail: label('purpose') }] : []),
      {
        label: '申請経路',
        detail: fail
          ? 'この目的だけでは不可'
          : d.values.byAgent
            ? '委任状などで代理権を確認'
            : d.values.byPetition
              ? '第三者の申出を審査'
              : '本人等の請求',
        state: fail ? 'stop' : d.values.byPetition ? 'pending' : 'ok',
      },
    ]
  }
  const deniedPaper = fail && f.who === undefined
  const deniedCaller = fail && !deniedPaper && f.photo === undefined
  return [
    {
      label: '証明書',
      detail: d.rule === 'familywide' && f.paper === 'extract' ? '戸籍抄本・個人事項証明' : atDesk[f.paper],
      state: deniedPaper ? 'stop' : 'ok',
    },
    {
      label: '請求方法・資格',
      detail: deniedPaper ? '対象外のため省略' : label('who'),
      state: deniedPaper ? 'skip' : deniedCaller ? 'stop' : 'ok',
    },
    {
      label: '本人確認',
      detail:
        f.photo === undefined
          ? '対象外のため省略'
          : f.photo === 'valid'
            ? proofLabels.valid
            : proofLabels.none,
      state: f.photo === undefined ? 'skip' : fail ? 'stop' : 'ok',
    },
  ]
}
export function CopiesResult({ rule, d, facts }: { rule: Rule; d: Decision; facts: Facts }) {
  if (!copiesIds.has(d.rule) || !['met', 'unmet', 'calculated'].includes(d.status)) return null
  const items = breakdown(d, rule, facts)
  return (
    <section className="copies-path" aria-label="証明書の確認結果">
      <div className="copies-title">
        <ClipboardCheck size={18} aria-hidden />
        確認した条件
      </div>
      <ol>
        {items.map(({ label, detail, state }, i) => (
          <li key={label} data-state={state}>
            <span className="copies-symbol" aria-hidden>
              {state === 'ok' ? (
                <Check size={17} />
              ) : state === 'skip' ? (
                <Minus size={15} />
              ) : state === 'stop' || state === 'pending' ? (
                <TriangleAlert size={15} />
              ) : (
                i + 1
              )}
            </span>
            <div>
              <span>{label}</span>
              <strong>{detail}</strong>
            </div>
            {state === 'stop' && <b>対象外</b>}
            {state === 'pending' && <b>要審査</b>}
          </li>
        ))}
      </ol>
    </section>
  )
}

// Each line uses the same rule and can open its own complete decision record.
export function CopyMarks({
  rule,
  facts,
  inspect,
}: {
  rule: Rule
  facts: Facts
  inspect: (facts: Facts) => void
}) {
  const field = rule.fields.mark
  if (rule.id !== 'copyentry' || field.type !== 'choice') return null
  return (
    <section className="copy-fields" aria-label="同じ請求での記載項目の比較">
      <strong>同じ請求での記載項目</strong>
      <p>項目を選ぶと個別の判定と根拠を開きます。</p>
      {Object.entries(field.choices).map(([mark, label]) => {
        const next = { ...facts, mark }
        const d = decide(rule.id, next)
        const tag =
          d.status === 'met'
            ? '指定可'
            : d.status === 'unmet'
              ? '対象外'
              : d.values.additionalReview
                ? '要審査'
                : '要確認'
        return (
          <button
            type="button"
            key={mark}
            data-code={d.status}
            aria-current={mark === facts.mark ? 'true' : undefined}
            onClick={() => inspect(next)}
          >
            <span>{label}</span>
            <b>{tag}</b>
            <ArrowRight size={15} aria-hidden />
          </button>
        )
      })}
    </section>
  )
}
