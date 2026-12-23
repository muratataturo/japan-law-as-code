import { useMemo, useRef, useState } from 'react'
import {
  ArrowDownRight,
  ArrowUpRight,
  BriefcaseBusiness,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  House,
  Layers3,
  LayoutGrid,
  ListChecks,
  MessageCircleQuestion,
  Route,
  Search,
  ShieldAlert,
  Split,
  TableProperties,
  TextSearch,
  X,
} from 'lucide-react'
import { External, downloadJson, github } from '../ui.tsx'
import {
  useEighth,
  kinds,
  groupKeys,
  targets,
  principal,
  filters,
  test8,
  type Filter,
  type Stats,
} from './eighth-data.ts'
import Entry8, { Status8 } from './eighth-record.tsx'
import type { Fraction } from '../../checks/external/score.ts'
import './eighth.css'

const icons = { single: LayoutGrid, work: BriefcaseBusiness, life: House, road: Route, pairs: Layers3 }
const ratio = (x: Fraction) => (x.total ? x.n + ' / ' + x.total : '対象なし')
const percent = (x: Fraction) => (x.total ? ((100 * x.n) / x.total).toFixed(1) + '%' : '対象なし')
function Notes({ r }: { r: Stats }) {
  const { confirm, versions, report8 } = useEighth()
  const { candidate: a, reference: b } = r
  const columns: [string, Fraction, Fraction][] = [
    ['判定と案内が一致', b.direct, a.direct],
    ['指定の入力も一致', b.withInputs, a.withInputs],
    ['判定の選択が一致', b.inScopeExact, a.inScopeExact],
    ['案内の選択が一致', b.guideInScope, a.guideInScope],
    ['何らかの応答のうち一致', b.exactAmongResponses, a.exactAmongResponses],
    ['対象外で判定を開始', b.startedOutside, a.startedOutside],
    ['対象外に判定か案内', b.irrelevant, a.irrelevant],
    ['判定が不要な相談で開始', b.outOfScopeOpened, a.outOfScopeOpened],
    ['明示値を取得', b.explicit.exact, a.explicit.exact],
    ['指定の空欄を維持', b.blank.exact, a.blank.exact],
  ]
  return (
    <details className="e8-notes">
      <summary>
        <span>
          <TableProperties size={16} aria-hidden />
          比較版との違い・採点方法
        </span>
        <ChevronDown size={16} aria-hidden />
      </summary>
      <div>
        <table>
          <thead>
            <tr>
              <th scope="col">検査項目</th>
              <th scope="col">比較版</th>
              <th scope="col">対象版</th>
            </tr>
          </thead>
          <tbody>
            {columns
              .filter(([, x, y]) => x.total || y.total)
              .map(([label, l, r]) => (
                <tr key={label}>
                  <th scope="row">{label}</th>
                  <td>{ratio(l)}</td>
                  <td>{ratio(r)}</td>
                </tr>
              ))}
          </tbody>
        </table>
        <section>
          <h3>この検査で分かること</h3>
          <p>
            質問だけを入力し、最初の判定と案内を比較しました。AIが実行前に選んだ項目と説明がすべてそろい、余計な項目がないときに「一致」とします。複合では、相談ごとの対応と順序も確認します。
          </p>
          <p>
            {confirm
              ? '初回と重ならない10資料の159問を使いました。複合19組は別件をつないだ合成です。明示された値を採点する欄はありません。'
              : '全393問は14資料から集めた初見の相談です。複合76組は別件をつないだ合成です。'}
            対象外の質問を保留しただけでは一致に含めません。最終的な法的結論の正答率ではありません。
          </p>
          <p>
            明示値がある欄で誤入力 {a.explicit.wrong}、未取得 {a.explicit.missing}、判定なし{' '}
            {a.explicit.unavailable}。空欄指定で誤入力 {a.blank.wrong}、判定なし {a.blank.unavailable}
            。採点外の入力は{a.otherInputs}欄です。
          </p>
          <p>
            「対象外」は判定も案内も不要な質問です。「判定が不要」には、案内だけが役立つ相談も含まれます。
          </p>
          {a.size === 126 && (
            <p>
              道路・交通の126問には、秋田県警察のマイナ免許証に関する100問が含まれます。「掲載元を絞る」で分けて確認できます。
            </p>
          )}
          <div className="e8-links">
            <External href={github(confirm ? 'docs/eighth-confirm-results.md' : 'docs/eighth-results.md')}>
              検査報告
            </External>
            <External href={github('docs/eighth-replay.md')}>再現手順</External>
            <External href={versions('reference')}>比較版 {report8.pins.reference.slice(0, 7)}</External>
            <External href={versions('candidate')}>対象版 {report8.pins.candidate.slice(0, 7)}</External>
          </div>
        </section>
      </div>
    </details>
  )
}
function Summary({ r, paired, choose }: { r: Stats; paired: boolean; choose: (key: Filter) => void }) {
  const { confirm } = useEighth()
  const { candidate: m, reference: b } = r
  const segments = [
    ['exact', m.direct.n],
    ['part', m.partly.n],
    ['miss', m.noRelevant.n],
  ] as const
  const measures: [Filter, string, Fraction, typeof ShieldAlert][] = [
    ['joint', '入力も含めて一致', m.withInputs, ListChecks],
    paired
      ? ['separated', '元の順序で分割', m.assigned, Split]
      : ['start', '対象外で判定を開始', m.startedOutside, ShieldAlert],
    confirm && !paired
      ? ['unwanted', '判定が不要なのに開始', m.outOfScopeOpened, ShieldAlert]
      : confirm
        ? ['part', '一部だけ一致', m.partly, Layers3]
        : ['filled', '明示された値を取得', m.explicit.exact, TextSearch],
    paired || !m.ambiguous
      ? ['blank', '指定の空欄を維持', m.blank.exact, TableProperties]
      : [
          'asked',
          '曖昧な質問に聞き返し',
          { n: m.ambiguousWithPrompt, total: m.ambiguous },
          MessageCircleQuestion,
        ],
  ]
  return (
    <section className="e8-score" aria-label="選んだ範囲の集計">
      <div className="e8-overview">
        <div className="e8-core">
          <div className="e8-caption">
            <h2>{paired ? '両方の相談で判定・案内が一致' : '必要な判定・案内が一致'}</h2>
            {!!m.direct.total && <span>比較版 {ratio(b.direct)}</span>}
          </div>
          {m.direct.total ? (
            <>
              <div className="e8-value">
                <b>{m.direct.n}</b>
                <span>
                  {' '}
                  / {m.direct.total} {paired ? '組' : '問'}
                </span>
                <em>{percent(m.direct)}</em>
              </div>
              <p>
                {paired
                  ? '2件の相談を正しい順序で処理できたかを確認'
                  : m.size + '問のうち、判定か案内が役立つ' + m.requested + '問を集計'}
              </p>
              <div className="e8-bar" aria-hidden>
                {segments.map(([key, n]) => n > 0 && <i key={key} data-verdict={key} style={{ flex: n }} />)}
              </div>
              <div className="e8-legend">
                {segments.map(([key, n]) => (
                  <button key={key} type="button" disabled={!n} onClick={() => choose(key)}>
                    <i data-verdict={key} />
                    {principal[key]} <b>{n}</b>
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="e8-allout">
              <b>すべて対象外</b>
              <p>
                この{m.size}
                問に対して直接役立つ判定や案内は対象版にありません。余計な応答がないか確認できます。
              </p>
            </div>
          )}
        </div>
        <div className="e8-numbers">
          {measures.map(([k, label, x, Icon]) => (
            <button type="button" key={k} disabled={!x.total} onClick={() => choose(k)}>
              <Icon aria-hidden size={17} />
              <span>{label}</span>
              <b>{ratio(x)}</b>
              <ArrowDownRight aria-hidden size={15} />
            </button>
          ))}
        </div>
      </div>
      <Notes r={r} />
    </section>
  )
}

const pageSize = 10
const standard: Filter[] = ['all', 'exact', 'part', 'miss', 'extra', 'pass']
export default function Eighth({ group, initial }: { group?: string; initial?: string }) {
  const { root8, items8, groupFor, labelGroup, summary, search8, entry8, sources8, confirm, split } =
    useEighth()
  const scope = group && Object.hasOwn(items8, group) ? group : 'single'
  const cat = groupFor(scope)
  const paired = cat === 'pairs'
  const [query, setQuery] = useState(''),
    [filter, set] = useState<Filter>('all'),
    [page, go] = useState(0)
  const list = useRef<HTMLElement>(null)
  const canBack = useRef(false)
  const all = items8[scope]
  const matches = useMemo(() => search8(all, query), [query, all])
  const records = matches.filter((x) => test8(x, filter))
  const current = initial && all.find((x) => x.row.id === initial)
  const pages = Math.ceil(records.length / pageSize)
  function scroll() {
    requestAnimationFrame(() => {
      const el = list.current
      el?.focus({ preventScroll: true })
      el?.scrollIntoView({ block: 'start' })
    })
  }
  function select(key: Filter, jump = false) {
    set(key)
    go(0)
    if (jump) {
      setQuery('')
      scroll()
    }
  }
  function move(n: number) {
    go(n)
    scroll()
  }
  const groupUrl = (g: string) => root8 + '/' + g
  const sources = paired
    ? ['two', 'mixed']
    : Object.keys(items8).filter(
        (k) =>
          !Object.hasOwn(kinds, k) &&
          !['two', 'mixed'].includes(k) &&
          (cat === 'single' || groupFor(k) === cat),
      )
  const options = standard.filter((k) => !paired || !['extra', 'pass'].includes(k))
  return (
    <div className="e8">
      {((group && scope !== group) || (initial && !current)) && (
        <p role="alert">
          指定の記録がこの範囲に見つかりません。<a href={root8}>全分野に戻る</a>
        </p>
      )}
      <nav aria-label="第8回の検査資料" className="e8-round">
        <a aria-current={confirm ? undefined : 'page'} href={'#results/unknown/eighth/' + cat}>
          初回 <b>393問</b>
        </a>
        <a aria-current={confirm ? 'page' : undefined} href={'#results/unknown/eighth-confirm/' + cat}>
          別資料で確認 <b>159問</b>
        </a>
      </nav>
      <nav aria-label="検査の分野" className="e8-nav">
        {groupKeys.map((k) => {
          const Icon = icons[k]
          return (
            <a key={k} href={groupUrl(k)} aria-current={cat === k ? 'page' : undefined}>
              <Icon aria-hidden size={17} />
              <span>{kinds[k]}</span>
              <b>{items8[k].length}</b>
            </a>
          )
        })}
        <label>
          <select
            aria-label={paired ? '組合せを絞る' : '掲載元を絞る'}
            value={scope}
            onChange={(e) => (location.hash = groupUrl(e.target.value))}
          >
            <option value={cat}>{paired ? 'すべての組合せ' : 'すべての掲載元'}</option>
            {sources.map((k) => (
              <option value={k} key={k}>
                {labelGroup(k)}（{items8[k].length}）
              </option>
            ))}
          </select>
          <ChevronDown size={15} aria-hidden />
        </label>
      </nav>
      <Summary r={summary[scope]} paired={paired} choose={(k) => select(k, true)} />
      <section className="e8-ledger" aria-label="質問の記録" ref={list} tabIndex={-1}>
        <div className="e8-tools">
          <h2>
            質問ごとの記録{' '}
            <span aria-live="polite">
              {records.length} / {all.length} {paired ? '組' : '問'}
            </span>
          </h2>
          <div className="e8-find">
            <Search size={17} aria-hidden />
            <input
              type="search"
              placeholder="要旨・制度・掲載元を検索"
              aria-label="質問の記録を検索"
              maxLength={140}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value)
                go(0)
              }}
            />
          </div>
          <button
            type="button"
            className="e8-export"
            title="表示条件に合う記録をJSONで保存"
            disabled={!records.length}
            onClick={() =>
              downloadJson(
                { format: 'jp-law-eighth-export/v1', split, scope, filter, records: records.map(entry8) },
                (confirm ? 'law-ask-confirm8-' : 'law-ask-audit8-') + scope,
              )
            }
          >
            <Download aria-hidden size={16} />
            保存
          </button>
        </div>
        <div className="e8-filter" aria-label="一致・見落としで絞り込む" role="group">
          {options.map((k) => (
            <button type="button" aria-pressed={k === filter} key={k} onClick={() => select(k)}>
              {filters[k]} <b>{matches.filter((i) => test8(i, k)).length}</b>
            </button>
          ))}
          <label>
            <select
              aria-label="さらに条件を選択"
              value={options.includes(filter) ? 'all' : filter}
              onChange={(e) => select(e.target.value as Filter)}
            >
              <option value="all">ほかの条件</option>
              {Object.entries(filters)
                .filter(
                  ([k]) =>
                    !standard.includes(k as Filter) &&
                    (paired ? !['asked', 'start', 'unwanted'].includes(k) : k !== 'separated'),
                )
                .map(([k, name]) => (
                  <option value={k} key={k}>
                    {name}（{matches.filter((x) => test8(x, k as Filter)).length}）
                  </option>
                ))}
            </select>
            <ChevronDown size={14} aria-hidden />
          </label>
        </div>
        <div className="e8-hint">
          <p>質問は要旨で表示しています。記録を開くと、採点理由と根拠を読めます。</p>
          {(filter !== 'all' || query) && (
            <button
              type="button"
              onClick={() => {
                setQuery('')
                select('all')
              }}
            >
              <X size={13} aria-hidden />
              絞り込み解除
            </button>
          )}
        </div>
        {records.length ? (
          <ul className="e8-list">
            {records.slice(page * pageSize, page * pageSize + pageSize).map((item) => {
              const { row: r, candidate: g } = item
              const owners = targets(r).map((t) => sources8.get(t.id)!.owner)
              return (
                <li key={r.id}>
                  <a
                    href={groupUrl(scope) + '/' + r.id}
                    onClick={(e) => {
                      if (!e.metaKey && !e.altKey && !e.ctrlKey && !e.shiftKey) canBack.current = true
                    }}
                  >
                    <span className="e8-owner">
                      {r.tag === 'paired' ? labelGroup(r.section) : owners[0]}
                      <small>{r.id}</small>
                    </span>
                    <span className="e8-subject">
                      <b>{r.title}</b>
                      <small>{r.tag === 'paired' ? owners.join('・') : r.area}</small>
                    </span>
                    <Status8 grade={g} />
                    <ChevronRight aria-hidden size={16} />
                  </a>
                </li>
              )
            })}
          </ul>
        ) : (
          <div className="e8-empty">
            <Search size={21} aria-hidden />
            <h3>条件に合う記録がありません</h3>
            <p>別の言葉を試すか、絞り込みを解除してください。</p>
          </div>
        )}
        {pages > 1 && (
          <nav aria-label="記録のページ" className="e8-pages">
            <button type="button" onClick={() => move(page - 1)} disabled={!page}>
              <ChevronLeft size={16} aria-hidden />
              前へ
            </button>
            <span>
              {page + 1} / {pages} ページ
            </span>
            <button type="button" onClick={() => move(page + 1)} disabled={page + 1 >= pages}>
              次へ
              <ChevronRight size={16} aria-hidden />
            </button>
          </nav>
        )}
      </section>
      <p className="e8-foot">
        採点時点の版を表示しています。初回と確認用では、質問も対象版も異なります。
        <External href={github(confirm ? 'docs/eighth-confirm-labels.md' : 'docs/eighth-labels.md')}>
          期待値の決め方
        </External>
        <a href="#results/unknown/seventh">
          第7回の結果 <ArrowUpRight size={13} aria-hidden />
        </a>
      </p>
      {current && (
        <Entry8
          key={current.row.id}
          item={current}
          close={() => {
            if (canBack.current) {
              canBack.current = false
              history.back()
            } else location.replace(groupUrl(scope))
          }}
        />
      )}
    </div>
  )
}
