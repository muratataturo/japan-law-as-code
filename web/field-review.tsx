import { useEffect, useRef } from 'react'
import {
  ArrowLeft,
  ArrowRight,
  BookMarked,
  BookOpenText,
  ChevronLeft,
  ChevronRight,
  Download,
  FileSearch,
  FileText,
  NotepadText,
  RotateCcw,
  SlidersHorizontal,
} from 'lucide-react'
import handout from '../checks/break-handout.json' with { type: 'json' }
import { studies, studyFor, studyCount, studyLink } from '../checks/readings.ts'
import { examples } from '../src/examples/index.ts'
import { decide } from '../src/registry.ts'
import { cite } from '../src/source.ts'
import { External, Kind, StatusBadge, github } from './ui.tsx'

function Folios() {
  return (
    <svg
      className="folios"
      viewBox="0 0 164 108"
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.25"
      strokeLinejoin="round"
      strokeLinecap="round"
    >
      <g transform="translate(11 4)">
        <path d="M7 79H129M0 84H138M14 90H56M69 90H96M112 94H141" opacity=".6" />
        <g transform="rotate(5 65 50)">
          <rect x="40" y="9" width="87" height="63" rx="6" fill="var(--cover)" />
          <path d="M47 9V72M52 9V72M59 19H117M59 26H97" />
        </g>
        <path d="M9 29Q39 24 71 36Q105 21 133 29L142 76Q110 68 77 80H65Q34 69 0 76Z" fill="var(--cover)" />
        <path d="M7 26Q43 24 71 34Q99 23 132 26L138 73Q103 65 71 77Q40 65 3 73Z" fill="var(--page)" />
        <path d="M11 20Q45 18 71 32Q98 18 129 20L133 68Q101 64 71 77Q41 64 8 68Z" fill="var(--page)" />
        <path
          d="M71 32V76M17 30Q43 29 61 38M17 36Q43 35 61 44M17 42Q43 41 61 50M17 48Q43 47 61 56M16 54Q35 54 49 58M83 37Q102 28 122 30M83 43Q102 34 122 36M83 49Q102 40 122 42M83 55Q102 46 122 48M83 61Q101 53 114 54"
          opacity=".78"
        />
        <path d="M92 24L105 21L106 51L99 46L92 54Z" fill="var(--ribbon)" />
      </g>
    </svg>
  )
}
const pad = (n: number) => String(n).padStart(2, '0')
export function ReadingLink() {
  return (
    <a className="reading-start" href="#results/readings">
      <Folios />
      <span>
        <strong>事例を根拠から読み解く</strong>
        <small>{studyCount}件の事例で、資料の事実と検証のための仮定を見比べます。</small>
      </span>
      <b>
        {studies.length}の論点 <ArrowRight size={16} />
      </b>
    </a>
  )
}
export function ReadingNote({ id }: { id: string }) {
  const s = studyFor(id)
  return s ? (
    <a className="study-note" href={studyLink(s)}>
      <BookMarked size={17} />
      <span>
        この事例の検討を読む<b>{s.title}</b>
      </span>
      <ChevronRight size={16} />
    </a>
  ) : null
}
export function FieldReview({ id }: { id?: string }) {
  const menu = useRef<HTMLElement>(null)
  const s = id ? studyFor(id) : studies[0]
  const index = s ? studies.indexOf(s) : -1
  useEffect(() => {
    const current = menu.current?.querySelector<HTMLElement>('[aria-current]')
    const parent = menu.current
    if (current && parent)
      parent.scrollTop = current.offsetTop - parent.clientHeight / 2 + current.offsetHeight / 2
  }, [index])
  if (!s)
    return (
      <section className="panel empty">
        <h1>指定された検討記録はありません</h1>
        <a href="#results/readings" className="text-link">
          最初の論点を開く
        </a>
      </section>
    )
  const rows = s.cases.map(([key, label, observed]) => {
    const e = examples.find((x) => x.id === key)!
    const d = decide(e.rule, e.facts)
    const same =
      d.status === e.status &&
      d.headline === observed &&
      d.refs.includes(s.ref) &&
      (e.absent ?? []).every((k) => !Object.hasOwn(d.values, k)) &&
      Object.entries(e.expected).every(([k, v]) => d.values[k] === v)
    return { e, d, label, observed, same }
  })
  const [first, second] = rows
  const matches = rows.every((row) => row.same)
  const previous = studies[index - 1],
    next = studies[index + 1]
  const action = second ? '#pair/' + first.e.id + '/' + second.e.id : '#case/' + first.e.id
  const code = cite(s.ref)
  return (
    <div className="field-review">
      <div className="reading-nav">
        <a className="text-link" href="#results">
          <ArrowLeft size={16} />
          検証レポート
        </a>
        <External href={github('docs/review.md')}>検討の記録と限界</External>
      </div>
      <div className="field-heading">
        <h1>事例を読み解く</h1>
        <div className="study-counter">
          <b>{pad(index + 1)}</b> / {studies.length}
          <a
            className="icon-button"
            aria-label={previous ? '前の論点' : '最後の論点'}
            href={studyLink(previous ?? studies.at(-1)!)}
          >
            <ChevronLeft size={18} />
          </a>
          <a
            className="icon-button"
            aria-label={next ? '次の論点' : '最初の論点'}
            href={studyLink(next ?? studies[0])}
          >
            <ChevronRight size={18} />
          </a>
        </div>
      </div>
      <label className="mobile-studies">
        <BookMarked size={16} />
        <select
          aria-label="論点を選ぶ"
          value={index}
          onChange={(e) => (location.hash = studyLink(studies[Number(e.target.value)]))}
        >
          {studies.map((t, i) => (
            <option key={t.topic} value={i}>
              {pad(i + 1)}　{t.topic}
            </option>
          ))}
        </select>
      </label>
      <div className="study-layout">
        <article className="study-paper panel">
          <header>
            <div>
              <div className="study-tag">
                <BookMarked size={15} />
                {s.tag}
                <span /> {s.topic}
              </div>
              <h2>{s.title}</h2>
            </div>
            <Folios />
          </header>
          <div className="study-body">
            <div className="study-given">
              <section>
                <h3>
                  <FileSearch size={17} />
                  {first.e.source ? '資料から分かること' : '設例の条件'}
                </h3>
                <p>{s.given}</p>
                {first.e.source && <External href={first.e.source.url}>{first.e.source.title}</External>}
              </section>
              <section>
                <h3>
                  <SlidersHorizontal size={16} />
                  検証で置いた前提
                </h3>
                <p>{s.assume}</p>
              </section>
            </div>
            <section className="study-outcomes">
              <h3>
                <NotepadText size={17} />
                コードの判定
              </h3>
              <div className="study-records">
                {rows.map(({ e, d, label, same, observed }) => (
                  <a key={e.id} href={'#logs/public/' + e.id} className="study-outcome">
                    <div>
                      <span>{label}</span>
                      <Kind e={e} />
                    </div>
                    <b>{d.headline}</b>
                    {!same && <p>検討時の表示　{observed}</p>}
                    <div className="study-outcome-foot">
                      <StatusBadge value={d.status} />
                      <span>
                        公開ログ <ChevronRight size={14} />
                      </span>
                    </div>
                  </a>
                ))}
              </div>
            </section>
            {matches ? (
              <section className="study-reason">
                <h3>
                  <BookOpenText size={17} />
                  結果の読み方
                </h3>
                <p>{s.reason}</p>
                <a className="text-link" href={'#laws/article/' + s.ref}>
                  {code.label}を読む <ChevronRight size={14} />
                </a>
              </section>
            ) : (
              <p role="alert">
                検討時と現在の表示・根拠・判定のいずれかが異なります。公開ログを確認してください。
              </p>
            )}
            <div className="study-limit">
              <h3>人が確認すること</h3>
              <p>{s.limit}</p>
            </div>
            <div className="study-actions">
              <a className="button primary" href={action}>
                {second ? '条件を並べて比較' : '判定条件を変更'}
                <ArrowRight size={16} />
              </a>
              {handout.pages.some((p) => p.id === first.e.id) && (
                <a className="button outline" href={'./' + handout.file} download={handout.file}>
                  <Download size={16} />
                  休憩の5例をPDFで保存
                </a>
              )}
              <a className="text-link" href={studyLink(next ?? studies[0])}>
                {next ? (
                  <>
                    {next.topic}へ <ChevronRight size={16} />
                  </>
                ) : (
                  <>
                    最初に戻る <RotateCcw size={16} />
                  </>
                )}
              </a>
            </div>
            <p className="study-disclaimer">
              検討日　2026.12.18　／　公開資料と実装の読み合わせです。専門家の監修は受けていません。
            </p>
          </div>
        </article>
        <aside className="study-index panel">
          <h2>
            <FileText size={16} />
            論点一覧 <span>{studyCount}事例</span>
          </h2>
          <nav ref={menu} aria-label="事例の検討一覧">
            {studies.map((t, i) => (
              <a key={t.topic} href={studyLink(t)} aria-current={i === index ? 'page' : undefined}>
                <span>{pad(i + 1)}</span>
                {t.topic}
                {i === index && <ChevronRight size={14} />}
              </a>
            ))}
          </nav>
        </aside>
      </div>
    </div>
  )
}
