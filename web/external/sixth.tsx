import { useMemo, useState, useRef } from 'react'
import {
  Bike,
  BookOpen,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  ListFilter,
  MessagesSquare,
  Split,
  Undo2,
} from 'lucide-react'
import { External, SearchBox, github, normal, base } from '../ui.tsx'
import { groups6, inGroup6, pins6, titles6 } from '../../checks/external/sixth-report.ts'
import type { Group6 } from '../../checks/external/sixth-labels.ts'
import type { Fraction } from '../../checks/external/score.ts'
import { items6, filters6, keywords, root6, studies6, type Filter6 } from './sixth-data.ts'
import { Case6 } from './sixth-record.tsx'
import report from '../../checks/external/sixth-report.json' with { type: 'json' }
import './sixth.css'

const pct = (p: number) => (p * 100).toFixed(1) + '%'
const ratio = (v: Fraction) => (v.total ? v.n + ' / ' + v.total : '対象なし')
const perPage = 8
const labels = ['生活相談', '自転車', '別件で2判定', '片方だけ判定']
const icons = [MessagesSquare, Bike, Layers, Split]
const tab6 = (g: Group6) =>
  studies6.includes(g) ? g : ['labor', 'tax', 'benefit'].includes(g) ? 'consult' : 'road'
const candidates = Object.keys(filters6) as Filter6[]
const categories = ['exact', 'some', 'none'] as const
const searchIndex = new Map(items6.map((r) => [r.sample.id, keywords(r)]))

function Scores({ g, show }: { g: Group6; show: (f: Filter6) => void }) {
  const { before, after: m } = report.groups[g]
  const items = [
    ['必要な判定が一致', m.inScopeExact, before.inScopeExact, m.intervals.inScopeExact],
    ['不要な判定を開始', m.outOfScopeOpened, before.outOfScopeOpened, m.intervals.outOfScopeOpened],
    ['判定を開始したうち一致', m.exactWhenOpened, before.exactWhenOpened, m.intervals.exactWhenOpened],
    ['必要な案内が一致', m.guideInScope, before.guideInScope],
    ['判定・案内の一致', m.direct, before.direct],
    ['応答なしで取りこぼし', m.missedDirect, before.missedDirect],
    ['明記された値の取込み', m.explicit.exact, before.explicit.exact],
    ['指定した空欄の維持', m.blank.exact, before.blank.exact],
    ['入力を含めた一致', m.withInputs, before.withInputs],
  ] as const
  const n = m.direct.n,
    total = m.requested
  const counts = [n, m.anyRelevant.n - n, m.noRelevant.n]
  const paired = g === 'mixed' || g === 'two'
  return (
    <>
      <div className="s6-summary">
        <section>
          <h2>判定・案内が期待どおり</h2>
          <div className="s6-number">
            <strong>
              {n}
              <small>
                {' '}
                / {total}
                {paired ? '組' : '問'}
              </small>
            </strong>
            <span>道路の拡充前　{ratio(before.direct)}</span>
          </div>
          <div className="s6-track" aria-hidden>
            {counts.map((v, i) => (
              <i key={i} style={{ width: (total ? (v / total) * 100 : 0) + '%' }} />
            ))}
          </div>
          <div className="s6-legend">
            {categories.map((k, i) => (
              <button key={k} type="button" disabled={!counts[i]} onClick={() => show(k)}>
                <i aria-hidden />
                {['一致', '一部一致', '必要な応答なし'][i]} <b>{counts[i]}</b>
              </button>
            ))}
          </div>
          <p>
            {paired
              ? '2件を正しい順に分け、必要な判定・案内を過不足なく選んだ組です。'
              : '判定か案内を用意できた質問を集計しています。対象外の' +
                m.unaddressed +
                '問は分母に含みません。'}
          </p>
        </section>
        <dl>
          <div>
            <dt>必要な判定が一致</dt>
            <dd>{ratio(m.inScopeExact)}</dd>
          </div>
          <div>
            <dt>{paired ? '順序と判定が一致' : '不要な判定を開始'}</dt>
            <dd>{ratio(paired ? m.topicsOrdered : m.outOfScopeOpened)}</dd>
          </div>
          <div>
            <dt>明示された値を取得</dt>
            <dd>{ratio(m.explicit.exact)}</dd>
          </div>
          <div>
            <dt>指定した空欄を維持</dt>
            <dd>{ratio(m.blank.exact)}</dd>
          </div>
        </dl>
      </div>
      <details className="s6-method">
        <summary>
          <BookOpen size={16} />
          追加前との比較・採点方法
          <ChevronDown size={16} />
        </summary>
        <p>
          自転車を含む道路の7テーマを追加した時点で、最初に選んだ判定と案内を検査しました。法律上の結論や交通問題の正誤は採点していません。案内は公的資料に基づく説明です。
        </p>
        <table className="s6-table">
          <thead>
            <tr>
              <th scope="col">指標</th>
              <th scope="col">追加前</th>
              <th scope="col">追加後</th>
            </tr>
          </thead>
          <tbody>
            {items.map(([title, current, prior, range]) => (
              <tr key={title}>
                <th scope="row">
                  {title}
                  {range && (
                    <small>
                      95%区間　{pct(range.low)}〜{pct(range.high)}
                    </small>
                  )}
                </th>
                <td>{ratio(prior)}</td>
                <td>{ratio(current)}</td>
              </tr>
            ))}
          </tbody>
        </table>
        <p>
          一部一致は必要な項目を少なくとも一つ返したものの、抜けや余分な項目がある質問です。候補や聞き返しだけの場合と、的外れな表示は「必要な応答なし」に含みます。判定が開かなかったときは空欄も未達です。
        </p>
        <p>
          上段3項目の区間は追加後のWilsonの95%区間です。出題元の偏りや問題同士の関連は補正していません。期待値は開発を担当したAIが作成し、第三者の監修はありません。別件66組は同じ設問を組み合わせた追加検査です。
        </p>
        <div className="s6-stack">
          <External href={github('docs/external-sixth-results.md')}>再現手順と結果</External>
          <External href={github('docs/external-sixth-labels.md')}>事前の採点基準</External>
          <External href={base + '/compare/' + pins6.reference + '...' + pins6.candidate}>
            2版の変更点
          </External>
        </div>
      </details>
    </>
  )
}

export default function Sixth({ group, initial }: { group?: string; initial?: string }) {
  const g = groups6.find((k) => k === group) ?? 'consult'
  const tab = tab6(g)
  const rows = useMemo(() => items6.filter((r) => inGroup6(r.sample, g)), [g])
  const region = useRef<HTMLHeadingElement>(null)
  const index = rows.findIndex((r) => r.sample.id === initial)
  const [page, pageTo] = useState(Math.max(0, Math.floor(index / perPage)))
  const [filter, change] = useState<Filter6>('all')
  const [query, setQuery] = useState('')
  const [opened, reset] = useState(initial)
  const list = rows.filter((r) => !query || searchIndex.get(r.sample.id)?.includes(normal(query)))
  const filtered = list.filter((r) => filters6[filter][1](r))
  const visible = filtered.slice(page * perPage, (page + 1) * perPage)
  const pages = Math.ceil(filtered.length / perPage)
  function focus() {
    requestAnimationFrame(() => {
      region.current?.focus({ preventScroll: true })
      region.current?.scrollIntoView({ block: 'start' })
    })
  }
  function apply(f: Filter6, q: string) {
    reset(undefined)
    change(f)
    pageTo(0)
    setQuery(q)
  }
  function move(n: number) {
    reset(undefined)
    pageTo(n)
    focus()
  }
  return (
    <div className="s6">
      <button type="button" className="s6-jump text-link" onClick={focus}>
        <ListFilter size={15} />
        記録を絞り込む
      </button>
      <nav className="s6-selector" aria-label="第6回の質問の種類">
        {studies6.map((k, i) => {
          const Icon = icons[i]
          return (
            <a key={k} aria-current={tab === k ? 'page' : undefined} href={root6 + '/' + k}>
              <Icon size={18} />
              <span>{labels[i]}</span>
              <b>{report.groups[k].after.size}</b>
            </a>
          )
        })}
      </nav>
      {tab !== g && (
        <div className="s6-scope">
          <strong>{titles6[g]}</strong>
          <a className="text-link" href={root6 + '/' + tab}>
            分野全体へ戻る
          </a>
        </div>
      )}
      <Scores
        g={g}
        show={(f) => {
          apply(f, '')
          focus()
        }}
      />
      <div className="s6-toolbar">
        <h2 tabIndex={-1} ref={region}>
          質問ごとの記録{' '}
          <span role="status">
            {filtered.length} / {rows.length}
          </span>
        </h2>
        {['consult', 'road'].includes(tab) && (
          <label className="s6-select">
            <span className="sr-only">出題元の絞り込み</span>
            <select
              value={g}
              onChange={(e) => {
                window.location.hash = root6 + '/' + e.target.value
              }}
            >
              {groups6
                .filter((t) => tab6(t) === tab)
                .map((k) => (
                  <option key={k} value={k}>
                    {k === tab ? 'すべての出題元' : titles6[k]}
                  </option>
                ))}
            </select>
          </label>
        )}
        <label className="s6-select s6-pick">
          <span className="sr-only">応答の状態を絞り込む</span>
          <select value={filter} onChange={(e) => apply(e.target.value as Filter6, query)}>
            {candidates
              .filter((f) => f === 'all' || rows.some(filters6[f][1]))
              .map((f) => (
                <option key={f} value={f}>
                  {f === 'all' ? 'すべての状態' : filters6[f][0]}　{list.filter(filters6[f][1]).length}
                </option>
              ))}
          </select>
        </label>
        <SearchBox value={query} setValue={(v) => apply(filter, v)} placeholder="要旨・ID・論点で検索" />
      </div>
      <div className="s6-filters" role="group" aria-label="応答の状態">
        <ListFilter size={17} aria-hidden />
        {candidates.map((f) => {
          const [label, test] = filters6[f]
          const n = list.filter(test).length
          if (!rows.some(test) && f !== 'all') return null
          return (
            <button key={f} aria-pressed={filter === f} type="button" onClick={() => apply(f, query)}>
              {label} <b>{n}</b>
            </button>
          )
        })}
      </div>
      <p className="s6-caption">各質問は要旨で表示しています。行を開くと、採点理由と原典を確認できます。</p>
      {initial && index === -1 && (
        <p role="status">この分類に該当する記録がないため、先頭から表示しました。</p>
      )}
      <div className="s6-list">
        {visible.map((row) => (
          <Case6 key={row.sample.id} group={g} initial={opened} item={row} />
        ))}
        {!visible.length && (
          <div className="s6-no">
            <p>条件に合う記録がありません。</p>
            <button className="button outline" onClick={() => apply('all', '')}>
              <Undo2 size={16} />
              絞り込みを解除
            </button>
          </div>
        )}
      </div>
      {pages > 1 && (
        <div className="s6-pages">
          <button type="button" className="button outline" disabled={!page} onClick={() => move(page - 1)}>
            <ChevronLeft size={16} />
            前へ
          </button>
          <span>
            {page + 1} / {pages}
          </span>
          <button
            type="button"
            className="button outline"
            disabled={page + 1 >= pages}
            onClick={() => move(page + 1)}
          >
            次へ
            <ChevronRight size={16} />
          </button>
        </div>
      )}
    </div>
  )
}
