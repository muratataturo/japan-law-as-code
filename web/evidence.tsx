import { useState } from 'react'
import { Check, ChevronRight, CircleAlert, FileCheck2, Download } from 'lucide-react'
import type { Example } from '../src/examples/types.ts'
import { examples } from '../src/examples/index.ts'
import { decide, getRule, rules } from '../src/registry.ts'
import { issue } from '../src/receipt.ts'
import { statusNames } from '../src/engine.ts'
import {
  downloadJson,
  CopyButton,
  Dialog,
  External,
  FactList,
  Kind,
  MethodNote,
  SearchBox,
  SourceNote,
  github,
  normal,
  number,
} from './ui.tsx'
import { metricLabel, metricValue } from './metrics.tsx'
import references from '../data/references.lock.json' with { type: 'json' }

export function checkExample(e: Pick<Example, 'rule' | 'facts' | 'status' | 'expected' | 'absent'>) {
  const decision = decide(e.rule, e.facts)
  const rows = [
    {
      key: '判定の種類',
      expected: statusNames[e.status],
      value: statusNames[decision.status],
      ok: e.status === decision.status,
    },
    ...Object.entries(e.expected).map(([k, v]) => ({
      key: metricLabel(e.rule, k),
      expected: metricValue(e.rule, k, v),
      value: decision.values[k] === undefined ? '値なし' : metricValue(e.rule, k, decision.values[k]),
      ok: v === decision.values[k],
    })),
    ...(e.absent ?? []).map((k) => ({
      key: metricLabel(e.rule, k),
      expected: '出力なし',
      value: Object.hasOwn(decision.values, k) ? metricValue(e.rule, k, decision.values[k]) : '出力なし',
      ok: !Object.hasOwn(decision.values, k),
    })),
  ]
  return { rows, decision, matches: rows.every((x) => x.ok) }
}

export function ComparisonTable({ rows }: { rows: ReturnType<typeof checkExample>['rows'] }) {
  return (
    <table className="comparison-table">
      <caption>指定した期待値と再計算の比較</caption>
      <thead>
        <tr>
          <th>検査項目</th>
          <th>期待値</th>
          <th>再計算</th>
          <th>照合</th>
        </tr>
      </thead>
      <tbody>
        {rows.map((row) => (
          <tr key={row.key}>
            <th scope="row">{row.key}</th>
            <td>{row.expected}</td>
            <td>{row.value}</td>
            <td>
              {row.ok ? (
                <span className="good">
                  <Check size={15} />
                  一致
                </span>
              ) : (
                <span className="red-text">
                  <CircleAlert size={15} />
                  不一致
                </span>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function ExampleAudit({ example: e, altered }: { example: Example; altered: boolean }) {
  const [show, setShow] = useState(false)
  const { rows, matches } = checkExample(e)
  const url = new URL('#case/' + e.id, location.href)
  url.search = ''
  return (
    <div className="example-audit">
      <Kind e={e} />
      <button type="button" className="plain" onClick={() => setShow(true)}>
        {altered ? (
          '変更前の期待値を確認'
        ) : matches ? (
          <>
            <Check size={15} />
            {e.id === 'paymonth-gifu-expression' ? '再計算と一致' : '期待値と一致'}
          </>
        ) : (
          '期待値と不一致'
        )}
        <ChevronRight size={14} />
      </button>
      {show && (
        <Dialog eyebrow={getRule(e.rule)!.name + ' ・ 公開事例'} title={e.title} close={() => setShow(false)}>
          <div className="dialog-content">
            {altered && (
              <MethodNote text="元の公開事例の入力と結果を示しています。編集後の条件はこの照合に含めません。" />
            )}
            <div className="evidence-heading">
              <Kind e={e} />
              <span className="mono muted">{e.id}</span>
            </div>
            <FactList id={e.rule} facts={e.facts} />
            <ComparisonTable rows={rows} />
            {e.source ? (
              <SourceNote example={e} />
            ) : (
              <p className="small muted test-origin">
                この事例は条件の違いや入力の扱いを確認するために作成した設例です。
              </p>
            )}
            <div className="foot-line">
              <button
                className="button outline"
                onClick={async () => downloadJson(await issue(e.rule, e.facts, __ENGINE__, e.id), e.id)}
              >
                <Download size={16} />
                元の事例の JSON
              </button>
              <a className="text-link" href={'#logs/public/' + e.id} onClick={() => setShow(false)}>
                公開ログを照合
                <ChevronRight size={15} />
              </a>
              <CopyButton value={url.href} label="この事例のリンクをコピー" />
            </div>
          </div>
        </Dialog>
      )}
    </div>
  )
}

function titleFor(url: string) {
  const ruleReading = rules.flatMap((r) => r.reading ?? []).find((r) => r.url.split('#')[0] === url)
  const example = examples.find((e) => e.source?.url.split('#')[0] === url)
  return ruleReading?.title ?? example?.source?.title ?? new URL(url).hostname
}
function resourcesForReport() {
  return references.documents.map((r) => {
    const title = titleFor(r.url)
    const cases = r.examples.map((id) => examples.find((x) => x.id === id)!)
    return {
      ...r,
      title,
      cases,
      search: normal(
        [title, r.url, ...cases.map((e) => e.title), ...r.rules.map((id) => getRule(id)?.name)].join(' '),
      ),
    }
  })
}
let catalogue: ReturnType<typeof resourcesForReport> | undefined
export function References() {
  const [seen, setSeen] = useState(false)
  return (
    <details
      className="panel bibliography"
      onToggle={(event) => {
        if (event.currentTarget.open) setSeen(true)
      }}
    >
      <summary>
        <FileCheck2 size={19} />
        設例・補足資料の照合記録<span>{references.documents.length}件</span>
        <ChevronRight size={18} />
      </summary>
      {seen && <SourceIndex />}
    </details>
  )
}
function SourceIndex() {
  const resources = (catalogue ??= resourcesForReport())
  const [query, setQuery] = useState('')
  const subset = resources.filter((r) => r.search.includes(normal(query)))
  const pdf = resources.filter((r) => r.type === 'application/pdf').length
  return (
    <div className="bibliography-body">
      <p>
        {references.checkedOn} に照合した PDF {pdf}件、HTML {resources.length - pdf}
        件です。ページが異なる同じ資料は1件として数えました。ハッシュは取得したファイルの内容についての記録です。
      </p>
      <p className="recheck-note">
        配信のたびに変わる識別子などの差と、ファイル全体の一致を区別します。{' '}
        <External href={github('data/recheck-2026-12-20.md')}>照合方法と差分の例</External>
      </p>
      <SearchBox value={query} setValue={setQuery} placeholder="資料名・関連する事例で検索" />
      <div className="section-line">
        <span className="small muted">{subset.length}件</span>
        <External href={github('data/references.lock.json')}>照合記録の JSON</External>
      </div>
      {subset.map((r) => (
        <details key={r.url} className="reference-row">
          <summary>{r.title}</summary>
          <div className="reference-inner">
            <External href={r.cases[0]?.source?.url ?? r.url}>
              {new URL(r.url).hostname} ・ {r.type === 'text/html' ? 'HTML' : 'PDF'}
            </External>
            <p className="hash">
              {number(r.bytes)} bytes　SHA-256　{r.sha256}
              {r.deliverySha256 && (
                <>
                  <br />
                  配信ID・時刻を除く照合用 SHA-256　{r.deliverySha256}
                </>
              )}
            </p>
            <div className="ref-list">
              {r.cases.map((e) => (
                <a className="ref-link" key={e.id} href={'#case/' + e.id}>
                  {e.title}
                  <ChevronRight size={14} />
                </a>
              ))}
              {r.rules.map((id) => (
                <a className="ref-link" key={id} href={'#rule/' + id}>
                  {getRule(id)?.name}の入力へ
                  <ChevronRight size={14} />
                </a>
              ))}
            </div>
          </div>
        </details>
      ))}
    </div>
  )
}
