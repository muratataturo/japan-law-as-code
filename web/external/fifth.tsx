import { useEffect, useRef, useState } from 'react'
import { ArrowUpRight, BookOpenText, ChevronDown, ChevronLeft, ChevronRight, ListFilter } from 'lucide-react'
import { External, SearchBox, normal, github, base } from '../ui.tsx'
import { names } from './entries.tsx'
import { Row4, state4, type Guides } from './fourth-row.tsx'
import {
  gradeFifth,
  groups5,
  inGroup5,
  pins5,
  titles5,
  type Graded5,
  type Attempt5,
} from '../../checks/external/fifth-report.ts'
import type { Group5 } from '../../checks/external/fifth-labels.ts'
import type { Fraction } from '../../checks/external/score.ts'
import raw from '../../checks/external/fifth-observed.jsonl?raw'
import report from '../../checks/external/fifth-report.json' with { type: 'json' }
import './fourth.css'
import './fifth.css'

const root = '#results/unknown/fifth'
const originals: Attempt5[] = raw
  .trimEnd()
  .split('\n')
  .map((line) => JSON.parse(line))
const all = originals.map(gradeFifth)
const byId = new Map(all.map((r) => [r.sample.id, r]))
const advice: Guides = report.advice
const pageSize = 8
const sections: [Group5, string][] = [
  ['primary', '相談'],
  ['road', '交通'],
  ['two', '別件・判定2つ'],
  ['mixed', '別件・判定1つ'],
]
const filters: [string, (r: Graded5) => boolean][] = [
  ['すべて', () => true],
  ['誤開始', (r) => state4(r.after) === '誤開始'],
  ['判定不足', (r) => !!r.after.row.missed.length],
  ['案内の差', (r) => !r.after.guides.exact || r.after.assigned?.guides === false],
  ['回答なし', (r) => r.after.noDirect],
  ['一致', (r) => r.after.direct && r.after.requested],
]
const display = (r: Fraction) => (r.total ? r.n + ' / ' + r.total : '対象なし')
type Metrics = (typeof report.groups.primary)['after']
function Scale({
  label,
  value,
  previous,
  caution,
}: {
  label: string
  value: Fraction
  previous: Fraction
  caution: boolean
}) {
  return (
    <div className={'fifth-scale' + (caution && value.n ? ' caution' : '')}>
      <div>
        <strong>{label}</strong>
        {value.total ? (
          <span>
            <b>{value.n}</b> / {value.total}
          </span>
        ) : (
          <span>対象なし</span>
        )}
      </div>
      <div className="fifth-track" aria-hidden>
        <span style={{ width: (value.total ? (value.n / value.total) * 100 : 0) + '%' }} />
      </div>
      <small>旧版 {display(previous)}</small>
    </div>
  )
}
function Scores({ before, after, paired }: { before: Metrics; after: Metrics; paired: boolean }) {
  const rows: [
    string,
    keyof Pick<
      Metrics,
      | 'bothOrdered'
      | 'pairsOrdered'
      | 'pairedGuidesOrdered'
      | 'inScopeExact'
      | 'outOfScopeOpened'
      | 'guideRecall'
    >,
  ][] = paired
    ? [
        ['判定の割り当て', 'pairsOrdered'],
        ['案内の割り当て', 'pairedGuidesOrdered'],
        ['両方が一致', 'bothOrdered'],
      ]
    : [
        ['必要な判定が一致', 'inScopeExact'],
        ['対象外で判定を開始', 'outOfScopeOpened'],
        ['必要な案内を表示', 'guideRecall'],
      ]
  return (
    <div className="fifth-scales">
      {rows.map(([label, k]) => (
        <Scale
          key={k}
          label={label}
          value={after[k]}
          previous={before[k]}
          caution={k === 'outOfScopeOpened'}
        />
      ))}
    </div>
  )
}
function Method({ source }: { source: (typeof report.groups)['primary'] }) {
  const { before, after } = source
  const metrics: [string, (r: Metrics) => string][] = [
    ['必要な判定と案内が両方一致', (r) => display(r.directExact)],
    ['判定を始めた質問のうち判定が一致', (r) => display(r.exactWhenOpened)],
    ['表示した案内のうち事前に指定したもの', (r) => display(r.guidePrecision)],
    ['どちらも期待せず何も直接出さなかった', (r) => display(r.noUnrequestedRoute)],
    ['取得した値が正しい', (r) => display(r.factsExplicit.exact)],
    ['値が違う ／ 取得なし', (r) => r.factsExplicit.wrong + ' ／ ' + r.factsExplicit.missing],
    ['判定・案内・条文を直接表示せず', (r) => r.noDirectRoute + '件'],
    ['うち候補だけを表示', (r) => r.suggestionsOnly + '件'],
    ['うち判定または案内が必要', (r) => r.missedDirect + '件'],
  ]
  return (
    <details className="fifth-more">
      <summary>
        集計の内訳と検証方法
        <ChevronDown size={16} />
      </summary>
      <p>
        分母は順に、判定が必要な設問、不要な設問、必要な案内の件数です。合成では別件ごとに正しく割り当てた組数を数えます。分母が0の欄は評価できません。
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">検査した内容</th>
            <th scope="col">旧版</th>
            <th scope="col">対象版</th>
          </tr>
        </thead>
        <tbody>
          {metrics.map(([label, get]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{get(before)}</td>
              <td>{get(after)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        実装を担当したAIが出力を見る前に期待値を記録しました。サイトから取得した少数の設問で、利用者全体の正答率や法的結論の正しさは測れません。
      </p>
      <div className="fresh-links">
        {[
          ['旧版', pins5.reference],
          ['対象版', pins5.candidate],
          ['事前の期待値', pins5.labels],
        ].map(([label, hash]) => (
          <External
            href={base + '/tree/' + hash + (label === '事前の期待値' ? '/checks/external/fifth-labels' : '')}
            key={label}
          >
            {label} {hash.slice(0, 7)}
          </External>
        ))}
        <External href={github('docs/external-fifth.md')}>出典と再現手順</External>
        <External href={github('checks/external/fifth-observed.jsonl')}>全件の記録</External>
      </div>
    </details>
  )
}
function searchTerms(r: Graded5) {
  const { sample: s, after: a } = r
  const ids = [...new Set([...s.guides, ...a.guides.selected])]
  return normal(
    [
      s.title,
      s.id,
      titles5[s.section],
      s.tag === 'paired' ? '' : s.note,
      s.tag === 'paired' ? '' : s.source.owner,
      names(s.expected),
      names(a.row.selected),
      ...s.expected,
      ...a.row.selected,
      ...ids,
      ...ids.map((id) => advice.candidate[id]?.title),
    ].join(' '),
  )
}
export default function Fifth({ group, initial }: { group?: string; initial?: string }) {
  const selected: Group5 = groups5.find((x) => x === group) ?? 'primary'
  const data = report.groups[selected]
  const inside = all.filter((r) => inGroup5(r.sample, selected))
  const start = inside.findIndex((r) => r.sample.id === initial)
  const category: Group5 =
    selected === 'two' || selected === 'mixed'
      ? selected
      : inGroup5(inside[0].sample, 'road')
        ? 'road'
        : 'primary'
  const paired = category === 'two' || category === 'mixed'
  const choices = paired
    ? []
    : groups5.filter(
        (k) =>
          k === category ||
          (!sections.some(([g]) => g === k) &&
            all.some((x) => x.sample.section === k && inGroup5(x.sample, category))),
      )
  const [tab, setTab] = useState(0)
  const [query, setQuery] = useState('')
  const [page, setPage] = useState(Math.max(0, Math.floor(start / pageSize)))
  const [opened, setOpen] = useState(start < 0 ? '' : initial)
  const head = useRef<HTMLHeadingElement>(null)
  const q = normal(query)
  const filtered = inside.filter((r) => !q || searchTerms(r).includes(q))
  const rows = filtered.filter(filters[tab][1])
  const from = page * pageSize
  function reset(next = 0) {
    setOpen('')
    setPage(next)
  }
  function go(n: number) {
    reset(n)
    head.current?.focus({ preventScroll: true })
    head.current?.scrollIntoView({ block: 'start' })
  }
  useEffect(() => {
    if (start < 0) return
    const t = requestAnimationFrame(() =>
      document.getElementById('detail-' + initial)?.parentElement?.scrollIntoView({ block: 'start' }),
    )
    return () => cancelAnimationFrame(t)
  }, [initial, start])
  const { after: a } = data
  const note =
    category === 'road'
      ? '正誤26問と標識2問。図を使わず、最初の案内と判定を検査しました。'
      : category === 'primary'
        ? '問い合わせの原文だけを入力し、目次や回答文は加えていません。'
        : '相談を2件ずつつないだ合成問です。各件の割り当てと順序を調べます。'
  return (
    <div className="fresh fifth">
      <section className="fresh-summary" aria-label="第5回の初見結果">
        <div className="fifth-head">
          <nav aria-label="第5回の設問群">
            {sections.map(([key, label]) => (
              <a key={key} href={root + '/' + key} aria-current={key === category ? 'page' : undefined}>
                {label}
                <span>{report.groups[key].after.size}</span>
              </a>
            ))}
          </nav>
          {!paired && (
            <label className="fifth-select">
              <ListFilter size={16} aria-hidden />
              <select
                value={selected}
                aria-label="出典で絞り込む"
                onChange={(e) => {
                  window.location.hash = root + '/' + e.currentTarget.value
                }}
              >
                {choices.map((k) => (
                  <option key={k} value={k}>
                    {k === category ? 'すべての出典' : titles5[k]}　{report.groups[k].after.size}問
                  </option>
                ))}
              </select>
            </label>
          )}
        </div>
        <Scores paired={paired} before={data.before} after={a} />
        <div className="fifth-insight">
          <b>
            {paired ? '設問と判定・案内の対応' : '判定と案内の両方が一致'}　{' '}
            {display(paired ? a.bothOrdered : a.directExact)}
          </b>
          <span>
            {paired ? '' : 'どちらかが必要な設問が対象です。'}
            {note}
          </span>
        </div>
        <Method source={data} />
      </section>
      <section className="fresh-notes" aria-labelledby="fifth-records">
        <div className="fresh-title">
          <h2 id="fifth-records" tabIndex={-1} ref={head}>
            設問ごとの記録
          </h2>
          <SearchBox
            placeholder="要旨・判定名・記録IDを検索"
            value={query}
            setValue={(v) => {
              setQuery(v)
              reset()
            }}
          />
        </div>
        <div className="fresh-filter" role="group" aria-label="結果で絞り込み">
          {filters.map(([name, take], i) => (
            <button
              type="button"
              key={name}
              onClick={() => {
                setTab(i)
                reset()
              }}
              aria-pressed={tab === i}
            >
              {name}
              <span>{filtered.filter(take).length}</span>
            </button>
          ))}
        </div>
        <div className="fresh-count">
          <p role="status">
            {rows.length}件
            {rows.length > 0 && '中 ' + (from + 1) + '〜' + Math.min(from + pageSize, rows.length) + '件'}
          </p>
          <p>
            {tab === 4
              ? '判定・案内・条文を直接表示しなかった設問です。'
              : '要旨を開くと、期待値・実際の結果・出典を確認できます。'}
          </p>
        </div>
        {rows.length === 0 && (
          <div className="fresh-none">
            <BookOpenText size={23} />
            <strong>該当する記録がありません</strong>
            <button
              type="button"
              onClick={() => {
                setTab(0)
                setQuery('')
                reset()
              }}
            >
              絞り込みを解除
            </button>
          </div>
        )}
        {rows.slice(from, from + pageSize).map((r) => (
          <Row4
            key={r.sample.id}
            item={r}
            opened={opened === r.sample.id}
            onToggle={() => setOpen(opened === r.sample.id ? '' : r.sample.id)}
            index={byId}
            advice={advice}
            fifth={{ title: titles5[r.sample.section], root, pins: pins5 }}
          />
        ))}
        {rows.length > pageSize && (
          <div className="fresh-pager">
            <button type="button" disabled={page === 0} onClick={() => go(page - 1)}>
              <ChevronLeft size={16} />
              前へ
            </button>
            <span>
              {page + 1} / {Math.ceil(rows.length / pageSize)}
            </span>
            <button type="button" disabled={from + pageSize >= rows.length} onClick={() => go(page + 1)}>
              次へ
              <ChevronRight size={16} />
            </button>
          </div>
        )}
        <p className="fifth-back">
          <a className="text-link" href="#ask">
            相談画面で別の質問を試す <ArrowUpRight size={15} />
          </a>
        </p>
      </section>
    </div>
  )
}
