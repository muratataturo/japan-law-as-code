import { useMemo, useRef, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  BookOpen,
  BriefcaseBusiness,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  House,
  LayoutGrid,
  Layers3,
  ReceiptJapaneseYen,
  Route,
  Search,
  ShieldAlert,
  ShoppingBag,
  SlidersHorizontal,
  X,
} from 'lucide-react'
import { base, External, downloadJson, github, normal } from '../ui.tsx'
import { totals9, type Comparison9, type Rate9 } from '../../checks/external/ninth-grade.ts'
import {
  type Study9,
  type Scope9,
  type Filter9,
  keys9,
  topics9,
  tags9,
  matches9,
  source9,
  text9,
  ratio9,
  percent9,
  method9,
  filters9,
} from './ninth-data.ts'
import NinthRecord, { Status9 } from './ninth-record.tsx'
import './ninth.css'

const icons = [LayoutGrid, Route, BriefcaseBusiness, ReceiptJapaneseYen, House, ShoppingBag, Layers3]
const nPerPage = 12
const byRate = (x: Rate9) => (x.total ? x.n / x.total : 0)
function Snapshot({
  data,
  rows,
  paired,
  select,
}: {
  data: Study9
  rows: Comparison9[]
  paired: boolean
  select: (v: Filter9) => void
}) {
  const s = totals9(rows, 'candidate'),
    before = totals9(rows, 'reference')
  const count = s.direct.total
  const improved = rows.filter((r) => matches9(r, 'improve')).length,
    declined = rows.filter((r) => matches9(r, 'decline')).length
  const lines: [string, string, Rate9, Filter9][] = paired
    ? [
        ['2件に分割', '元の順序を保持', s.paired, 'aligned'],
        ['片方だけ一致', '残り1件に差', s.oneOnly, 'one'],
        ['入力も一致', '判定・案内を含む', s.includingInputs, 'inputs'],
        ['単独との入力差', '分割できた組', s.changedInputs, 'changed'],
      ]
    : [
        ['対応可能', '判定・案内が一致', s.full, 'full'],
        ['一部対応', '扱える部分で一致', s.partial, 'partial'],
        ['要確認', '必要な聞き返し', s.clarify, 'clarify'],
        ['対応外', '誤って開かず保留', s.outside, 'outside'],
      ]
  return (
    <section className="n9-panel" aria-label="質問への応答の集計">
      <div className="n9-overview">
        <div className="n9-lead">
          <div className="n9-label">
            <h2>{paired ? '両方の判定・案内が一致' : '判定・案内が一致'}</h2>
            <button type="button" onClick={() => select('all')}>
              記録を見る
              <ArrowDownRight size={14} aria-hidden />
            </button>
          </div>
          {count ? (
            <>
              <div className="n9-value">
                <strong>{s.direct.n}</strong>
                <b>
                  / {count}
                  {paired ? ' 組' : ' 問'}
                </b>
                <em>{percent9(s.direct)}</em>
              </div>
              <div className="n9-scale" aria-hidden>
                <span style={{ width: 100 * byRate(s.direct) + '%' }} />
                <i style={{ left: 100 * byRate(before.direct) + '%' }} />
              </div>
              <div className="n9-prev">
                <span>比較版 {ratio9(before.direct)}</span>
                <span>入力も一致 {ratio9(s.includingInputs)}</span>
              </div>
            </>
          ) : (
            <div className="n9-none">判定や案内を期待した質問はありません</div>
          )}
          <p>
            {paired
              ? '別分野の2問を組にして、元の質問ごとに確認しました。'
              : rows.length + '問のうち、判定か案内が役立つ質問が対象です。'}
            最終的な法律判断の正答率ではありません。
          </p>
        </div>
        <div className="n9-bars">
          {lines.map(([name, desc, rate, key]) => (
            <button type="button" key={key} disabled={!rate.total} onClick={() => select(key)}>
              <span>
                <b>{name}</b>
                <small>{desc}</small>
              </span>
              <span className="n9-bar" aria-hidden>
                <i style={{ width: 100 * byRate(rate) + '%' }} />
              </span>
              <strong>{ratio9(rate)}</strong>
              <ArrowDownRight size={15} aria-hidden />
            </button>
          ))}
        </div>
      </div>
      <div className="n9-findings">
        {!paired && (
          <button type="button" onClick={() => select('unsafe')} disabled={!s.startedOutside.total}>
            <ShieldAlert size={16} aria-hidden />
            対応外で判定を開始 <b>{ratio9(s.startedOutside)}</b>
            <ArrowDownRight size={15} aria-hidden />
          </button>
        )}
        <button type="button" onClick={() => select('improve')} disabled={!improved}>
          比較版から改善 <b>{improved}</b>
          <ArrowDownRight size={15} aria-hidden />
        </button>
        <button type="button" disabled={!declined} onClick={() => select('decline')}>
          後退 <b>{declined}</b>
          <ArrowDownRight size={15} aria-hidden />
        </button>
        <details className="n9-method">
          <summary>
            <BookOpen size={16} aria-hidden />
            内訳・採点方法
            <ChevronDown size={15} aria-hidden />
          </summary>
          <div>
            <p>
              質問文だけを使いました。あらかじめ選んだ判定と案内の組が、余分も不足もなく一致するかを見ます。条件を尋ねている途中の判定も含みます。期待値は作成者が付け、外部の専門家による審査は受けていません。
            </p>
            <p>
              {paired
                ? '別件と明示した合成問です。入力差は単独時の値との違いで、同じ誤りを繰り返した場合は「入力も一致」に反映されます。'
                : '「一部対応」では、答えられる部分だけを照合します。「要確認」では、先に指定した語が聞き返しの見出しか選択肢に含まれるかを見ます。「対応外」では判定・案内・条文を自動で表示しないことを確認します。'}
            </p>
            <dl>
              <div>
                <dt>応答を表示した中で一致</dt>
                <dd>{ratio9(s.precision)}</dd>
              </div>
              <div>
                <dt>明示した値の一致</dt>
                <dd>{ratio9(s.filled.exact)}</dd>
              </div>
              <div>
                <dt>空欄の維持</dt>
                <dd>{ratio9(s.blank.exact)}</dd>
              </div>
              <div>
                <dt>判定が開かず未観測</dt>
                <dd>{s.filled.unavailable + s.blank.unavailable}項目</dd>
              </div>
            </dl>
            <p>
              明示した値や空欄の分母には未観測も含みます。分母が0なら未測定です。比較版と対象版は固定しており、更新後の応答とは異なることがあります。
            </p>
            <div className="n9-links">
              <External href={base + '/tree/' + data.report.reference}>
                比較版 {data.report.reference.slice(0, 7)}
              </External>
              <External href={base + '/tree/' + data.report.candidate}>
                対象版 {data.report.candidate.slice(0, 7)}
              </External>
              <External href={base + '/blob/' + data.report.labels + method9(data.side)}>採点基準</External>
              <External href={github('docs/ninth-sample.md')}>全資料と除外記録</External>
              <External
                href={github(
                  data.side === 'reserve' ? 'docs/ninth-confirm-results.md' : 'docs/ninth-results.md',
                )}
              >
                検証の再現
              </External>
            </div>
          </div>
        </details>
      </div>
    </section>
  )
}
type Props = { data: Study9; group?: string; initial?: string }
export default function Ninth({ data, group, initial }: Props) {
  const scope: Scope9 = group && Object.hasOwn(topics9, group) ? (group as Scope9) : 'single'
  const paired = scope === 'pairs',
    unit = paired ? '組' : '問'
  const [filter, choose] = useState<Filter9>('all'),
    [query, search] = useState(''),
    [page, go] = useState(0),
    [source, limit] = useState('')
  const list = useRef<HTMLElement>(null),
    back = useRef(false)
  const all = useMemo(() => data.group(scope), [data, scope])
  const sources = useMemo(
    () =>
      Array.from(
        new Map(all.flatMap((r) => r.targets.map((t) => [t.section, source9(t)] as const))).values(),
      ),
    [all],
  )
  const sourceRows = useMemo(
    () => (source ? all.filter((x) => x.targets.some((t) => t.section === source)) : all),
    [all, source],
  )
  const matched = useMemo(() => {
    const tokens = query.trim().split(/\s+/u).map(normal)
    return sourceRows.filter((x) => tokens.every((k) => data.search.get(x.id)!.includes(k)))
  }, [sourceRows, query, data])
  const displayed = matched.filter((x) => matches9(x, filter)),
    pages = Math.ceil(displayed.length / nPerPage)
  const active = initial && all.find((x) => x.id === initial)
  const scopeUrl = (k: Scope9) => data.root + '/' + k
  function scroll() {
    requestAnimationFrame(() => {
      const el = list.current
      el?.focus({ preventScroll: true })
      el?.scrollIntoView({ block: 'start' })
    })
  }
  function reset(f: Filter9, focus = false) {
    choose(f)
    go(0)
    if (focus) {
      search('')
      scroll()
    }
  }
  const fixed: Filter9[] = paired
    ? ['all', 'direct', 'one', 'failed']
    : ['all', 'miss', 'extra', 'ask', 'field']
  const available = (Object.keys(filters9) as Filter9[]).filter((x) =>
    x === 'annotated'
      ? data.side === 'reserve'
      : paired
        ? !['full', 'partial', 'clarify', 'outside', 'unsafe', 'ask', 'skip'].includes(x)
        : !['one', 'aligned', 'changed'].includes(x),
  )
  const total = (f: Filter9) => matched.filter((r) => matches9(r, f)).length
  function clear() {
    limit('')
    search('')
    reset('all')
  }
  function close() {
    if (back.current) {
      back.current = false
      window.history.back()
    } else window.location.replace(scopeUrl(scope))
  }
  return (
    <div className="n9">
      {((group && group !== scope) || (initial && !active)) && (
        <p role="alert">
          この分野に指定の記録がありません。<a href={data.root}>全分野に戻る</a>
        </p>
      )}
      <div className="n9-round">
        <nav aria-label="第9回の資料">
          <a
            aria-current={data.side === 'first' ? 'page' : undefined}
            href={'#results/unknown/ninth' + (scope === 'single' ? '' : '/' + scope)}
          >
            初回 <strong>210問</strong>
          </a>
          <a
            aria-current={data.side === 'reserve' ? 'page' : undefined}
            href={'#results/unknown/ninth-confirm' + (scope === 'single' ? '' : '/' + scope)}
          >
            別資料 <strong>212問</strong>
          </a>
        </nav>
        <span>
          比較版 <a href={base + '/tree/' + data.report.reference}>{data.report.reference.slice(0, 7)}</a> →
          対象版 <a href={base + '/tree/' + data.report.candidate}>{data.report.candidate.slice(0, 7)}</a>
        </span>
      </div>
      <nav className="n9-nav" aria-label="調べる分野">
        {keys9.map((k, i) => {
          const Icon = icons[i]
          return (
            <a href={scopeUrl(k)} aria-current={scope === k ? 'page' : undefined} key={k}>
              <Icon size={17} aria-hidden />
              <span>{topics9[k]}</span>
              <small>{data.group(k).length}</small>
            </a>
          )
        })}
      </nav>
      <Snapshot data={data} rows={sourceRows} paired={paired} select={(k) => reset(k, true)} />
      {data.side === 'reserve' && sourceRows.some((x) => matches9(x, 'annotated')) && (
        <aside className="n9-review-links">
          <div>
            <strong>採点を読み解く</strong>
            <p>期待した答えに別の案内が加わると不一致になります。採点後の見直しと元の判定を比べられます。</p>
          </div>
          <button type="button" onClick={() => reset('annotated', true)}>
            注記のある{sourceRows.filter((x) => matches9(x, 'annotated')).length}
            {unit}
            <ArrowDownRight size={16} aria-hidden />
          </button>
        </aside>
      )}
      <section className="n9-records" ref={list} tabIndex={-1} aria-label="質問と応答を探す">
        <div className="n9-head">
          <h2>
            質問ごとの記録{' '}
            <span role="status">
              {displayed.length} / {all.length}
              {unit}
            </span>
          </h2>
          <div className="n9-actions">
            <label className="n9-search">
              <Search size={16} aria-hidden />
              <input
                type="search"
                aria-label="要旨・制度・出典を検索"
                placeholder="要旨・制度・出典を検索"
                value={query}
                onChange={(e) => {
                  search(e.target.value)
                  go(0)
                }}
              />
            </label>
            <select
              aria-label="資料で絞り込む"
              value={source}
              onChange={(e) => {
                limit(e.target.value)
                search('')
                reset('all')
              }}
            >
              <option value="">すべての資料</option>
              {sources.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.owner}・{s.topic}
                </option>
              ))}
            </select>
            <button
              className="n9-export"
              type="button"
              disabled={!displayed.length}
              onClick={() => downloadJson(data.bundle(displayed), 'ask-9-' + data.side + '-' + scope)}
            >
              <Download size={16} aria-hidden />
              保存
            </button>
          </div>
        </div>
        <div className="n9-tools">
          {fixed.map((k) => (
            <button type="button" key={k} aria-pressed={filter === k} onClick={() => reset(k)}>
              {filters9[k]} <small>{total(k)}</small>
            </button>
          ))}
          <label>
            <SlidersHorizontal size={15} aria-hidden />
            <select
              aria-label="応答の種類で絞り込む"
              value={filter}
              onChange={(e) => reset(e.target.value as Filter9)}
            >
              {available.map((k) => (
                <option key={k} value={k}>
                  {k === 'all' ? 'その他の条件' : filters9[k] + '　' + total(k)}
                </option>
              ))}
            </select>
          </label>
        </div>
        <p className="n9-tip">
          質問は要旨です。{paired ? '別件ごとの' : '記録を開くと、'}期待値・応答・根拠を確認できます。
          {!paired && '判定の不足と余分は重複することがあります。'}
        </p>
        {!displayed.length ? (
          <div className="n9-empty">
            <p>この条件に合う記録はありません。</p>
            <button type="button" className="text-link" onClick={clear}>
              <X size={16} aria-hidden />
              条件を解除
            </button>
          </div>
        ) : (
          <>
            <ol className="n9-list" start={page * nPerPage + 1}>
              {displayed.slice(page * nPerPage, (page + 1) * nPerPage).map((x) => {
                const t = x.targets[0],
                  g = x.grades.candidate
                return (
                  <li key={x.id}>
                    <a
                      href={scopeUrl(scope) + '/' + x.id}
                      onClick={(e) => {
                        if (!e.metaKey && !e.shiftKey && !e.ctrlKey && !e.altKey && e.button === 0)
                          back.current = true
                      }}
                    >
                      <span className="n9-by">
                        {paired ? x.targets.map((t) => topics9[t.group]).join('・') : source9(t).owner}
                        <small>{paired ? x.targets.map((t) => t.id).join(' ＋ ') : t.id}</small>
                      </span>
                      <span className="n9-subject">
                        <b>{text9(x)}</b>
                        <small>
                          {paired
                            ? x.targets.map((t) => source9(t).owner).join('・')
                            : topics9[t.group] + '　／　' + tags9[t.status]}
                        </small>
                      </span>
                      <Status9 grade={g} />
                      <ChevronRight size={17} aria-hidden />
                    </a>
                  </li>
                )
              })}
            </ol>
            {pages > 1 && (
              <div className="n9-navpages">
                <button
                  disabled={!page}
                  type="button"
                  onClick={() => {
                    go(page - 1)
                    scroll()
                  }}
                >
                  <ChevronLeft size={16} aria-hidden />
                  前へ
                </button>
                <span>
                  {page + 1} / {pages} ページ
                </span>
                <button
                  disabled={page >= pages - 1}
                  type="button"
                  onClick={() => {
                    go(page + 1)
                    scroll()
                  }}
                >
                  次へ
                  <ChevronRight size={16} aria-hidden />
                </button>
              </div>
            )}
          </>
        )}
      </section>
      <div className="n9-foot">
        <External
          href={base + '/blob/' + data.rev + '/checks/external/ninth-' + data.side + '-observed.jsonl'}
        >
          全件の記録
        </External>
        <a href="#results/unknown/eighth-confirm">
          第8回の別資料を見る
          <ArrowUpRight size={15} aria-hidden />
        </a>
      </div>
      {active && <NinthRecord row={active} close={close} data={data} />}
    </div>
  )
}
