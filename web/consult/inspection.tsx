import { useEffect, useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  TriangleAlert,
} from 'lucide-react'
import { examples } from '../../src/examples/index.ts'
import { getRule } from '../../src/registry.ts'
import { statusNames } from '../../src/engine.ts'
import { inspectConsultation, recording, type Inspection, type Trace } from '../../src/consult/inspection.ts'
import {
  Article,
  External,
  RefLink,
  SearchBox,
  StatusBadge,
  base,
  downloadJson,
  github,
  normal,
} from '../ui.tsx'
import './inspection.css'

const path = '#results/consult'
const groups = ['全件', '判定', '個別確認', '未回答', '入力エラー']
const items = recording.rows.map((row) => {
  const e = examples.find((example) => example.id === row.id)!
  const name = getRule(row.rule)!.name
  const group = e.status === 'invalid' ? 4 : e.status === 'missing' ? 3 : e.status === 'review' ? 2 : 1
  return {
    e,
    row,
    name,
    group,
    search: normal([e.id, e.title, name, statusNames[e.status], row.headline, row.message].join(' ')),
  }
})
const filters = groups.map((label, i) => ({
  label,
  count: i ? items.filter((c) => c.group === i).length : items.length,
}))
const turns = items.reduce((n, c) => n + c.row.questions.length, 0)
const names = new Set(items.map((c) => c.row.rule))
const paper = (id: string) => path + '/' + id

function Outcome({ row, report }: { row: Trace; report: Inspection }) {
  const rule = getRule(row.rule)!
  const incomplete = row.status === 'missing'
  const review = row.status === 'review'
  const refused = row.status === 'invalid'
  return (
    <>
      <div className={'trace-outcome tone-' + row.status}>
        <strong>
          {report.inactive
            ? '画面では入力できない組み合わせ'
            : refused
              ? '入力を確定せず、修正を案内'
              : row.headline}
        </strong>
        <span role="status">
          <CheckCircle2 size={15} />
          {refused ? '入力検査が一致' : '判定ログが一致'}
        </span>
        {report.inactive && (
          <p>
            回答に合わせて不要な欄が消えたところで、画面の操作を終了しました。別途、古い値を含む事例を判定コードに渡し、入力エラーになることを確認しました。
          </p>
        )}
        {refused && <p>{row.message}</p>}
        {incomplete && <p>未回答を空欄のまま残し、判定画面で情報不足を確認しました。</p>}
        {review && <p>この条件では自動で結論を出せないため、ここで質問を終えました。</p>}
      </div>
      <ol className="trace-turns" aria-label="聞き返した順番">
        {report.turns.map((item, i) => (
          <li key={item.key} className={'turn-' + item.kind}>
            <span className="turn-index" aria-hidden>
              {i + 1}
            </span>
            <div>
              <h3>{item.prompt}</h3>
              <p>
                <b>{item.reply}</b>
                {item.kind === 'rejected' && (
                  <span>{row.reason === 'choice' ? '選択できない値' : '入力を拒否'}</span>
                )}
              </p>
            </div>
          </li>
        ))}
      </ol>
      {report.inactive && (
        <div className="trace-omitted" role="group" aria-label="画面に出なかった入力欄">
          <b>事例にはあっても画面で入力できなかった値</b>
          {report.inactive.map(({ label, value }) => (
            <div key={label}>
              {label}　<strong>{value}</strong>
            </div>
          ))}
        </div>
      )}
      {report.omitted.length > 0 && (
        <p className="trace-omitted">
          <b>聞かずに済んだ項目</b>
          {report.omitted.map((key) => rule.fields[key].label).join('、')}
        </p>
      )}
    </>
  )
}
function TraceSheet({ item }: { item: (typeof items)[number] }) {
  const { row, e, name } = item
  const [state, setState] = useState<Inspection | string>()
  const [article, setArticle] = useState('')
  useEffect(() => {
    let live = true
    inspectConsultation(row, __ENGINE__).then(
      (result) => {
        if (live) setState(result)
      },
      (err) => {
        if (live) setState(err instanceof Error ? err.message : '記録を確認できません。')
      },
    )
    return () => {
      live = false
    }
  }, [row])
  return (
    <article className="panel trace-sheet" aria-labelledby="trace-subject" tabIndex={-1}>
      <div className="trace-topic">
        <span>{name}</span>
        <StatusBadge value={e.status} />
      </div>
      <h2 id="trace-subject">{e.title}</h2>
      {state === undefined ? (
        <p role="status">記録を照合中…</p>
      ) : typeof state === 'string' ? (
        <p role="alert" className="trace-error">
          <TriangleAlert size={18} />
          要確認　{state}
        </p>
      ) : (
        <>
          <Outcome row={row} report={state} />
          {state.receipt && (
            <div className="trace-refs">
              <h3>{e.status === 'missing' ? '参考条文' : '記録した条文'}</h3>
              {state.receipt.record.decision.refs.map((key) => (
                <RefLink key={key} id={key} open={setArticle} />
              ))}
            </div>
          )}
          <div className="trace-buttons">
            <a className="button primary" href={'#case/' + row.id}>
              条件を変えて試す
              <ArrowRight size={16} />
            </a>
            <a className="button outline" href={'#logs/public/' + row.id}>
              <FileText size={16} />
              事例の公開ログ
            </a>
          </div>
          <details className="trace-evidence">
            <summary>照合の詳細とデータ</summary>
            <p>
              収録時の質問順と、現在のコードで再現した回答を照合しました。
              {state.receipt
                ? '判定ログは実際に回答した項目だけで再計算します。設例を含む公開ログとはハッシュが異なります。'
                : state.inactive
                  ? '画面で別の条件を確定しないため、相談の判定ログはありません。入力エラーの根拠は「事例の公開ログ」で確認できます。'
                  : '確定前に入力を止めたため、相談の判定ログはありません。'}
            </p>
            {state.receipt && (
              <>
                <b>相談の判定ログ　SHA-256</b>
                <code>{state.receipt.sha256}</code>
              </>
            )}
            <b>コマンドで再現</b>
            <code>npm run replay:consult -- --online --compare {row.id}</code>
            <div className="trace-buttons">
              {state.receipt && (
                <button
                  className="button outline"
                  onClick={() => downloadJson(state.receipt, 'consult-' + row.id)}
                >
                  <Download size={15} />
                  判定 JSON
                </button>
              )}
              <button
                className="plain"
                onClick={() =>
                  downloadJson(
                    { commit: recording.commit, checkedAt: recording.checkedAt, row },
                    'trace-' + row.id,
                  )
                }
              >
                <Download size={15} />
                検査記録 JSON
              </button>
            </div>
          </details>
        </>
      )}
      {article && <Article id={article} close={() => setArticle('')} />}
    </article>
  )
}

export default function ConsultInspector({ id }: { id?: string }) {
  const [group, filter] = useState(0)
  const [text, search] = useState('')
  const current = id ? items.find((x) => x.e.id === id) : items[0]
  const list = useRef<HTMLDivElement>(null)
  const term = normal(text)
  const hits = items.filter((item) => (!group || item.group === group) && item.search.includes(term))
  const index = current ? hits.indexOf(current) : -1
  // Browser back/forward may point to a case hidden by a more recent filter.
  useEffect(() => {
    if (current && group && current.group !== group) filter(0)
    if (current && !current.search.includes(term)) search('')
  }, [id])
  useEffect(() => {
    const pane = list.current
    const active = pane?.querySelector<HTMLElement>('[aria-current]')
    if (!pane) return
    if (!active) {
      pane.scrollTop = 0
      return
    }
    const y = active.offsetTop
    if (y < pane.scrollTop || y + active.offsetHeight > pane.scrollTop + pane.clientHeight)
      pane.scrollTop = Math.max(0, y - 80)
  }, [id, group, text])
  function selectGroup(i: number) {
    filter(i)
    search('')
    if (i && current?.group !== i) location.hash = paper(items.find((x) => x.group === i)!.row.id)
  }
  if (!current)
    return (
      <div className="panel empty">
        <h1>該当する検査記録はありません</h1>
        <a className="text-link" href={path}>
          一覧に戻る
        </a>
      </div>
    )
  const page = (offset: -1 | 1) => {
    const at = index < 0 ? (offset === 1 ? 0 : hits.length - 1) : (index + offset + hits.length) % hits.length
    return paper(hits[at].e.id)
  }
  return (
    <div className="inspector">
      <div className="reading-nav">
        <a className="text-link" href="#results">
          <ArrowLeft size={16} />
          検証レポート
        </a>
        <External href={github('docs/consult-replay.md')}>検査の方法</External>
      </div>
      <header className="trace-heading">
        <h1>相談の検査記録</h1>
        <span>
          {names.size}テーマ　{items.length}事例　{turns}問
        </span>
      </header>
      <p className="trace-intro">
        公開事例の質問順と結果を、この端末で照合します。　
        <a className="text-link" href="#results/compound">
          複合質問の検査
          <ArrowRight size={15} />
        </a>
      </p>
      <div className="trace-tabs" role="group" aria-label="検査結果で絞り込む">
        {filters.map(({ label, count }, i) => (
          <button
            key={label}
            aria-label={label + ' ' + count + '件'}
            aria-pressed={group === i}
            onClick={() => selectGroup(i)}
          >
            {label}
            <b>{count}</b>
          </button>
        ))}
      </div>
      <div className="trace-split">
        <section className="trace-browser panel" aria-label="検査した事例">
          <form
            onSubmit={(event) => {
              event.preventDefault()
              if (hits.length) location.hash = paper(hits[0].e.id)
            }}
          >
            <SearchBox value={text} setValue={search} placeholder="事例名・テーマ・ID" />
          </form>
          <div className="trace-list-header">
            <span role="status">
              {hits.length}件{index >= 0 ? '中 ' + (index + 1) + '件目' : ''}
            </span>
            {hits.length > 1 && (
              <div>
                <a className="icon-button" aria-label="前の事例" href={page(-1)}>
                  <ChevronLeft size={17} />
                </a>
                <a className="icon-button" aria-label="次の事例" href={page(1)}>
                  <ChevronRight size={17} />
                </a>
              </div>
            )}
          </div>
          {hits.length > 0 ? (
            <>
              {index >= 0 && (
                <button
                  className="skip-link trace-skip"
                  onClick={() => document.querySelector<HTMLElement>('.trace-sheet')?.focus()}
                >
                  選択した記録へ移動
                </button>
              )}
              <div ref={list} className="trace-cases">
                {hits.map((hit) => (
                  <a
                    key={hit.e.id}
                    href={paper(hit.e.id)}
                    aria-current={current === hit ? 'true' : undefined}
                  >
                    <span>
                      <small>{hit.name}</small>
                      <b>{hit.e.title}</b>
                    </span>
                    <ChevronRight size={16} />
                  </a>
                ))}
              </div>
              <select
                aria-label="表示する事例"
                className="trace-select"
                value={index < 0 ? '' : current.e.id}
                onChange={(ev) => {
                  if (ev.target.value) location.hash = paper(ev.target.value)
                }}
              >
                {index < 0 && <option value="">{hits.length}件から選択</option>}
                {hits.map((hit, i) => (
                  <option key={hit.e.id} value={hit.e.id}>
                    {i + 1} / {hits.length}　{hit.name}　{hit.e.title}
                  </option>
                ))}
              </select>
            </>
          ) : (
            <button className="plain trace-reset" onClick={() => selectGroup(0)}>
              絞り込みを解除
            </button>
          )}
        </section>
        {index >= 0 ? (
          <TraceSheet key={current.e.id} item={current} />
        ) : (
          <div className="panel trace-empty">
            <h2>{hits.length ? '事例を選んでください' : '一致する事例はありません'}</h2>
            <p>
              {hits.length
                ? '検索結果から、確認したい事例を選べます。'
                : '別の言葉に変えるか、絞り込みを解除してください。'}
            </p>
          </div>
        )}
      </div>
      <footer className="trace-footer">
        <div>
          <span>検査時の版</span>
          <External href={base + '/tree/' + recording.commit}>{recording.commit.slice(0, 7)}</External>
          <External href={github('docs/consult-replay.json')}>全件の記録</External>
        </div>
        <p>
          テーマ名から開始した自動検査です。質問と回答の表示は、記録した項目順と設例から復元しています。利用者の相談履歴は含みません。
        </p>
      </footer>
    </div>
  )
}
