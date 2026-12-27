import { useState, useMemo } from 'react'
import { ArrowLeft, ArrowUpRight, Check, ChevronRight, TriangleAlert, MessagesSquare } from 'lucide-react'
import { groups, inspectTrafficPrompts, type TrafficPrompt } from '../../checks/traffic-prompts.ts'
import { asOf } from '../../src/source.ts'
import { salary } from '../../src/consult/salary/model.ts'
import { getRule } from '../../src/registry.ts'
import { findTrafficEntry, tariffLink, vehicleTypes } from '../../src/traffic-grid.ts'
import { TrafficPanel } from './traffic-lookup.tsx'
import './traffic-report.css'

const home = '#results/traffic'
type Entry = ReturnType<typeof inspectTrafficPrompts>[number]
function Found({ ok }: { ok: boolean }) {
  return (
    <span className={'tp-result' + (ok ? '' : ' tp-fail')}>
      {ok ? <Check size={15} aria-hidden /> : <TriangleAlert size={15} aria-hidden />}
      {ok ? '一致' : '差あり'}
    </span>
  )
}
const statuses: Record<TrafficPrompt['expected'][number]['state'], string> = {
  tariff: '反則金の行',
  points: '点数表の行',
  vehicle: '車種を確認',
  choice: '違反名を確認',
  seat: '座席と道路を確認',
  held: '数値は保留',
  excluded: '対象外',
  motorway: '通行制限で保留',
  bicycle: '免許点数は対象外',
  'rear-local': '一般道・後部座席',
  'check-vehicle': '車種の確認が必要',
}
function Initial({ items }: { items: TrafficPrompt['expected'] }) {
  return items.length ? (
    <ul className="tp-expect">
      {items.map((x, i) => (
        <li key={i}>
          <span>
            {x.codes.map((code) => {
              const entry = findTrafficEntry(code)!
              return (
                <a key={code} href={tariffLink(entry, 'group' in entry ? x.vehicle : undefined)}>
                  {entry.name}
                  <ArrowUpRight size={13} aria-hidden />
                </a>
              )
            })}
          </span>
          <strong>
            {[
              x.vehicle && vehicleTypes[x.vehicle],
              statuses[x.state],
              x.yen !== undefined && x.yen.toLocaleString('ja-JP') + '円',
              x.points !== undefined && x.points + '点',
            ]
              .filter(Boolean)
              .join(' · ')}
          </strong>
        </li>
      ))}
    </ul>
  ) : (
    <p>追加の原表は表示しない</p>
  )
}
function Detail({ entry, ask }: { entry: Entry; ask: (q: string) => void }) {
  const { p, ok, rules, actual, source } = entry
  return (
    <>
      <a href={home} className="tp-back">
        <ArrowLeft size={17} aria-hidden />
        質問一覧
      </a>
      <div className="tp-meta">
        {groups[p.group]}
        <Found ok={ok} />
      </div>
      <h1>{p.title}</h1>
      <section className="tp-case">
        <div className="tp-question">
          <p>{p.question}</p>
          <button type="button" onClick={() => ask(p.question)}>
            <MessagesSquare size={17} aria-hidden />
            この質問を相談する
          </button>
        </div>
        <h2>最初に期待する表示</h2>
        <p>{p.why}</p>
        <Initial items={p.expected} />
        {!ok && (
          <>
            <h2>今回の表示</h2>
            <Initial items={actual} />
          </>
        )}
        {rules.length > 0 && (
          <p className="tp-legend">
            同時に開く個別判定　
            {rules
              .map((id) => (id === 'salary' ? salary.name : (getRule(id)?.name ?? '別の判定')))
              .join('、')}
          </p>
        )}
        <p className="tp-legend">
          違反名の候補と順序、車種、金額、点数、保留の有無を初期状態で照合します。下で条件を選び直しても検査結果は変わりません。
        </p>
      </section>
      {source && <TrafficPanel source={source} primary />}
      <a href={home} className="tp-back">
        <ArrowLeft size={17} aria-hidden />
        ほかの質問を確認する
      </a>
    </>
  )
}
function List({ cases }: { cases: Entry[] }) {
  const [group, choose] = useState<keyof typeof groups | 'all'>('all')
  const visible = cases.filter((x) => group === 'all' || group === x.p.group)
  const passed = cases.filter((x) => x.ok).length
  return (
    <>
      <a className="tp-back" href="#results">
        <ArrowLeft size={17} aria-hidden />
        検証レポート
      </a>
      <div className="tp-meta">
        道路交通<span>{asOf} 基準</span>
      </div>
      <h1>反則金・点数の質問を検査する</h1>
      <div className="tp-intro">
        <div>
          <p>初期表示の一致</p>
          <strong>
            {passed}
            <small> / {cases.length} 問</small>
          </strong>
        </div>
        <p>
          開発用の質問を今のコードで読み、あらかじめ決めた表示と照合します。複数の車種を分ける例や、金額を表示しない例も含みます。未知の質問での正答率は測っていません。
        </p>
      </div>
      <div className="tp-toolbar" role="group" aria-label="検査の種類">
        <button type="button" onClick={() => choose('all')} aria-pressed={group === 'all'}>
          すべて
        </button>
        {(Object.keys(groups) as (keyof typeof groups)[]).map((key) => (
          <button type="button" key={key} aria-pressed={group === key} onClick={() => choose(key)}>
            {groups[key]}
            <span>{cases.filter((x) => x.p.group === key).length}</span>
          </button>
        ))}
      </div>
      <div className="tp-count" role="status">
        {visible.length}問を表示
      </div>
      <div className="tp-list">
        {visible.map(({ p, ok }) => (
          <a href={home + '/' + p.id} key={p.id}>
            <span className="tp-body">
              <span>
                <strong>{p.title}</strong>
                <Found ok={ok} />
              </span>
              <span>{p.question}</span>
            </span>
            <ChevronRight size={18} aria-hidden />
          </a>
        ))}
      </div>
      <p className="tp-legend">
        <a href="#laws/traffic">反則金・点数の原表</a>から、掲載箇所と金額の読み方を確認できます。
      </p>
    </>
  )
}
export default function TrafficReport({ id, ask }: { id?: string; ask: (q: string) => void }) {
  const cases = useMemo(inspectTrafficPrompts, [])
  const entry = cases.find((x) => x.p.id === id)
  return (
    <div className="tp-report">
      {id ? (
        entry ? (
          <Detail key={id} entry={entry} ask={ask} />
        ) : (
          <>
            <h1>この検査は見つかりません</h1>
            <a className="tp-back" href={home}>
              質問一覧へ
            </a>
          </>
        )
      ) : (
        <List cases={cases} />
      )}
    </div>
  )
}
