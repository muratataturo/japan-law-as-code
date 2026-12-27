import { QuestionVariants } from './question-variants.tsx'
import { NoticeSource } from './notice-source.tsx'
import { JourneyLink } from './journey-menu.tsx'
import { useRef, useState } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  MessagesSquare,
  TriangleAlert,
} from 'lucide-react'
import { inspectAllQuestions, type IntakeRow } from '../../checks/compound-report.ts'
import { topicRule } from '../../src/consult/plan/topics.ts'
import { yen } from '../../src/rules/tax.ts'
import { Article, External, SearchBox, downloadJson, github, normal } from '../ui.tsx'
import { Overview } from './overview.tsx'
import './compound-report.css'

const report = __INTAKE_REPORT__ ?? inspectAllQuestions()
const { rows, matched, themes, amounts } = report
const names = (ids: string[]) => ids.map((id) => topicRule(id)?.name ?? id).join('、') || 'なし'
const clean = (s: string) => normal(s).replace(/[、,・。！？!?]/g, '')
const areas = ['すべて', ...new Set(rows.flatMap((row) => row.areas))]
const size = 8
const samples = rows.map((row, index) => ({
  row,
  index,
  search: clean(
    [
      row.question,
      names(row.expected),
      ...row.areas,
      ...row.fieldChecks.map((f) => f.label),
      ...row.warningChecks.map((w) => w.fragment),
    ].join(' '),
  ),
}))
// Interleave domains on the first page. Keep all other examples in source order.
const first = [
  '年収5000万のそれぞれの税金',
  '東京でバイト',
  '妻と子供2人',
  'クーリングオフと返品',
  '年収500万円と700万円',
  '借金の利息',
  '役所の処分に不服',
  '17歳で結婚',
]
const picks = first
  .map((key) => samples.find((s) => s.row.question.includes(key)))
  .filter((s) => s !== undefined)
const ordered = [...new Set([...picks, ...samples])].sort((a, b) => Number(a.row.match) - Number(b.row.match))

function Result({
  row,
  open,
  ask,
}: {
  row: IntakeRow
  open: (id: string) => void
  ask: (s: string) => void
}) {
  const { actual, expected, notices } = row
  return (
    <div className="intake-details">
      <div className="intake-expected">
        <b>期待したテーマ</b>
        <span>{names(expected)}</span>
        {!row.labelMatch && (
          <>
            <b>検出したテーマ</b>
            <span>{names(actual)}</span>
          </>
        )}
        {row.expectedGross !== undefined && (
          <>
            <b>期待した年収</b>
            <span>{row.expectedGross === null ? '一つの金額に決めずに確認' : yen(row.expectedGross)}</span>
          </>
        )}
      </div>
      {row.fieldChecks.length > 0 && (
        <>
          <h3>入力欄の照合</h3>
          <dl className="intake-field-checks">
            {row.fieldChecks.map((f) => (
              <div key={f.id + '.' + f.key} className={f.match ? '' : 'intake-failed'}>
                <dt>
                  <span>{f.topic}</span>
                  {f.label}
                </dt>
                <dd>
                  {f.match ? (
                    <>
                      <Check aria-hidden size={15} />
                      <span className="sr-only">期待値と一致　</span>
                      {f.actualText}
                    </>
                  ) : (
                    <>
                      期待　{f.expectedText}
                      <br />
                      実際　{f.actualText}
                    </>
                  )}
                </dd>
              </div>
            ))}
          </dl>
        </>
      )}
      <h3>質問から読み取った内容</h3>
      <ul className="intake-parts">
        {row.parts.map((p) => (
          <li key={p.id}>
            <div>
              <strong>{p.name}</strong>
              {p.trigger && <small>「{p.trigger}」</small>}
            </div>
            {p.proposed.length > 0 && (
              <p>入力候補　{p.proposed.map((x) => x.name + ' ' + x.value).join('、')}</p>
            )}
            {row.comparison && p.id === 'salary' && (
              <p>
                比較候補　{yen(row.comparison[0])} と {yen(row.comparison[1])}
              </p>
            )}
            <p>{p.first ? '最初の確認　' + p.first : '入力した条件の確認へ進みます。'}</p>
          </li>
        ))}
      </ul>
      {row.warningChecks.length > 0 && (
        <>
          <h3>注意書きに含める言葉</h3>
          <ul className="intake-warning-checks">
            {row.warningChecks.map((w) => (
              <li key={w.fragment} className={w.match ? '' : 'intake-failed'}>
                {w.match ? <Check aria-hidden size={15} /> : <TriangleAlert aria-hidden size={15} />}
                <span className="sr-only">{w.match ? '一致' : '不足'}　</span>
                {w.fragment}
              </li>
            ))}
          </ul>
        </>
      )}
      {notices.length > 0 && (
        <div className="intake-notices">
          {notices.map((n) => (
            <p key={n}>
              {n}
              <NoticeSource text={n} />
            </p>
          ))}
        </div>
      )}
      {actual.length > 0 && <Overview ids={actual} expanded={false} open={open} />}
      <QuestionVariants question={row.question} ask={ask} />
      <button type="button" className="button primary" onClick={() => ask(row.question)}>
        <MessagesSquare size={16} />
        この質問で相談する
        <ArrowRight size={16} />
      </button>
    </div>
  )
}

export default function CompoundReport({ ask }: { ask: (s: string) => void }) {
  const [area, choose] = useState(areas[0])
  const [text, search] = useState('')
  const [page, setPage] = useState(0)
  const [active, expand] = useState<number>()
  const [article, open] = useState('')
  const [flagged, onlyFailed] = useState(false)
  const [detailed, onlyDetailed] = useState(false)
  const list = useRef<HTMLHeadingElement>(null)
  const hits = ordered.filter(
    ({ row, search }) =>
      (area === areas[0] || row.areas.includes(area)) &&
      (!flagged || !row.match) &&
      (!detailed || row.fieldChecks.length > 0 || row.warningChecks.length > 0) &&
      search.includes(clean(text)),
  )
  const start = page * size
  function reset() {
    setPage(0)
    expand(undefined)
  }
  function turn(index: number) {
    setPage(index)
    expand(undefined)
    list.current?.focus({ preventScroll: true })
    list.current?.scrollIntoView({ block: 'start' })
  }
  return (
    <div className="intake">
      <div className="reading-nav">
        <a className="text-link" href="#results">
          <ArrowLeft size={16} />
          検証レポート
        </a>
        <JourneyLink />
        <a className="text-link" href="#results/traffic">
          反則金・点数の検査
          <ArrowRight size={16} />
        </a>
        <a className="text-link" href="#results/consult">
          事例ごとの検査記録
          <ArrowRight size={16} />
        </a>
      </div>
      <header className="intake-header">
        <div>
          <h1>複合質問の検査</h1>
          <p>一つの質問から、必要なテーマを過不足なく選べたかを確認できます。</p>
        </div>
        <div className={'intake-stat' + (matched !== rows.length ? ' has-error' : '')}>
          <span>期待値との一致</span>
          <b>
            {matched.toLocaleString('ja-JP')}
            <small> / {rows.length.toLocaleString('ja-JP')}文</small>
          </b>
          <span>{themes}テーマを収録</span>
        </div>
      </header>
      <div className="intake-guide">
        <p>
          {__INTAKE_REPORT__ ? 'この版の公開前に計算した結果です。' : '開発中のコードで計算した結果です。'}
          {amounts}文で給与年収を照合し、{report.checkedQuestions}文ではさらに
          {report.fields}項目の入力候補と{report.warnings}
          件の注意書きの文言を確かめます。各質問で表記を変えた場合も照合できます。実際の相談の正答率や法的結論の正しさを示す数値ではありません。
        </p>
        <button
          type="button"
          className="plain"
          onClick={() =>
            downloadJson(
              { format: 'jp-law-intake-check/v1', commit: __COMMIT__, ...report },
              'intake-' + __COMMIT__.slice(0, 7),
            )
          }
        >
          <Download size={15} />
          全件の検査結果
        </button>
      </div>
      <section className="intake-browser" aria-labelledby="example-title">
        <div className="intake-toolbar">
          <h2 id="example-title" ref={list} tabIndex={-1}>
            質問例を探す
          </h2>
          <SearchBox
            placeholder="質問やテーマで検索"
            value={text}
            setValue={(v) => {
              search(v)
              reset()
            }}
          />
        </div>
        <div className="intake-filters" role="group" aria-label="分野で絞り込む">
          {areas.map((a) => (
            <button
              type="button"
              key={a}
              aria-pressed={a === area}
              onClick={() => {
                choose(a)
                reset()
              }}
            >
              {a}
            </button>
          ))}
          <button
            type="button"
            aria-pressed={detailed}
            onClick={() => {
              onlyDetailed(!detailed)
              reset()
            }}
          >
            入力欄も照合
          </button>
          {matched !== rows.length && (
            <button
              type="button"
              aria-pressed={flagged}
              onClick={() => {
                onlyFailed(!flagged)
                reset()
              }}
            >
              不一致のみ
            </button>
          )}
        </div>
        <div className="intake-hits" role="status">
          {hits.length
            ? hits.length <= size
              ? hits.length + '件'
              : hits.length + '件中 ' + (start + 1) + '〜' + Math.min(start + size, hits.length) + '件'
            : '該当する質問はありません'}
        </div>
        {!hits.length && (
          <button
            className="button soft"
            type="button"
            onClick={() => {
              choose(areas[0])
              search('')
              onlyFailed(false)
              onlyDetailed(false)
              reset()
            }}
          >
            絞り込みを解除
          </button>
        )}
        {hits.slice(start, start + size).map(({ row, index }) => {
          const shown = index === active
          return (
            <article className={'intake-card' + (shown ? ' opened' : '')} key={row.question}>
              <h3>
                <button
                  className="intake-open"
                  type="button"
                  onClick={() => expand(shown ? undefined : index)}
                  aria-expanded={shown}
                  aria-controls={'question-' + index}
                >
                  <span className="intake-question">{row.question}</span>
                  <span className="intake-tags">
                    {row.actual.map((id) => (
                      <span key={id}>{topicRule(id)?.name}</span>
                    ))}
                  </span>
                  <span className={'intake-mark' + (row.match ? '' : ' has-error')}>
                    {row.match ? (
                      <>
                        <Check size={15} />
                        一致
                      </>
                    ) : (
                      <>
                        <TriangleAlert size={15} />
                        不一致
                      </>
                    )}
                  </span>
                  <ChevronDown size={18} />
                </button>
              </h3>
              <div hidden={!shown} id={'question-' + index}>
                {shown && <Result row={row} open={open} ask={ask} />}
              </div>
            </article>
          )
        })}
        {hits.length > size && (
          <div className="intake-pages">
            <button
              type="button"
              className="button outline"
              disabled={page === 0}
              onClick={() => turn(page - 1)}
            >
              <ChevronLeft size={16} />
              前へ
            </button>
            <span>
              {page + 1} / {Math.ceil(hits.length / size)}
            </span>
            <button
              type="button"
              className="button outline"
              disabled={start + size >= hits.length}
              onClick={() => turn(page + 1)}
            >
              次へ
              <ChevronRight size={16} />
            </button>
          </div>
        )}
      </section>
      <footer>
        <External href={github('checks/compound.ts')}>検査に使った質問と期待値</External>
        <External href={github('checks/compound-report.ts')}>照合のコード</External>
      </footer>
      {article && <Article id={article} close={() => open('')} />}
    </div>
  )
}
