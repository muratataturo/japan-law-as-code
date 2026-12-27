import { TrafficEntrance } from './traffic-grid.tsx'
import { ParkingTable } from './parking-table.tsx'
import { feeGroups, reductionGroups } from '../src/licence-fee-layout.ts'
import { useRef, useState } from 'react'
import {
  ArrowRight,
  ChevronRight,
  ChevronLeft,
  Files,
  BookOpen,
  BookText,
  ChevronDown,
  Scale,
  ShieldCheck,
} from 'lucide-react'
import { getRule } from '../src/registry.ts'
import { examples } from '../src/examples/index.ts'
import { actLink, articleLink, provisionIndex } from '../src/provision-index.ts'
import type { IndexedParagraph } from '../src/provision-index.ts'
import { baseline, PeriodChange, CopyButton, Empty, External, github, Kind } from './ui.tsx'
import { publicLink } from './published.tsx'
// 児童手当法6条の区分列。原文の空セル・結合セルを、表示では同一条件の行見出しとしてまとめる。
// 同じ文を埋め直すと、画面から抜き出した本文と収録時の原文が一致しなくなる。
const childHeaders: [rows: number, columns: number][][] = [
  [
    [5, 1],
    [2, 1],
    [1, 1],
  ],
  [[1, 1]],
  [
    [2, 1],
    [1, 1],
  ],
  [[1, 1]],
  [[1, 2]],
  [
    [2, 1],
    [1, 2],
  ],
  [[1, 2]],
  [[1, 3]],
]
function ChildTable({ label, cells }: { label: string; cells: string[][] }) {
  const [columns, ...body] = cells
  if (
    columns.length !== 2 ||
    body.length !== childHeaders.length ||
    body.some((r, i) => r.length !== childHeaders[i].length + 1)
  )
    return <p>{cells.map((r) => r.join(' ｜ ')).join('\n')}</p>
  return (
    <>
      <p className="table-guide">表は左右にスクロールできます。</p>
      <div className="statute-grid family-grid" tabIndex={0} role="region" aria-label={label + 'の表'}>
        <table>
          <thead>
            <tr>
              <th colSpan={3} scope="colgroup">
                {columns[0]}
              </th>
              <th scope="col">{columns[1]}</th>
            </tr>
          </thead>
          {[0, 5, 7].map((start, g) => (
            <tbody key={start}>
              {body.slice(start, [5, 7, 8][g]).map((r, j) => (
                <tr key={j}>
                  {childHeaders[start + j].map(([rows, cols], k) => (
                    <th key={k} rowSpan={rows} colSpan={cols} scope={rows > 1 ? 'rowgroup' : 'row'}>
                      {r[k]}
                    </th>
                  ))}
                  <td>{r.at(-1)}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
    </>
  )
}
// 道交法95条の6の表。原文の空欄は本文の抽出時に省かれる。
// 年齢の3区分に共通の行見出しと、違反運転者等の年齢欄の空欄を戻す。
function LicenceTermTable({ label, cells }: { label: string; cells: string[][] }) {
  const [head, first, second, third, last] = cells
  return (
    <>
      <p className="table-guide">表は左右にスクロールできます。</p>
      <div className="statute-grid term-grid" tabIndex={0} role="region" aria-label={label + 'の表'}>
        <table>
          <thead>
            <tr>
              {head.map((h) => (
                <th key={h} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              <th scope="rowgroup" rowSpan={3}>
                {first[0]}
              </th>
              <th scope="row">{first[1]}</th>
              <td>{first[2]}</td>
            </tr>
            {[second, third].map((row) => (
              <tr key={row[0]}>
                <th scope="row">{row[0]}</th>
                <td>{row[1]}</td>
              </tr>
            ))}
          </tbody>
          <tbody>
            <tr>
              <th scope="row">{last[0]}</th>
              <td></td>
              <td>{last[1]}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </>
  )
}

// In Article 35(6), the two left cells continue into the next
// row. e-Gov marks the join with BorderBottom/BorderTop="none" and
// supplies two empty cells below. The indexed text omits those empties.
function SubstitutionTable({ label, cells }: { label: string; cells: string[][] }) {
  return (
    <>
      <p className="table-guide">表は左右にスクロールできます。右の2列で、読み替える前と後を比べられます。</p>
      <div
        className="statute-grid replacement-grid"
        tabIndex={0}
        role="region"
        aria-label={label + 'の読替表'}
      >
        <table>
          <thead>
            <tr>
              {['宅建業者である者', '適用規定', '読み替える前', '読み替えた後'].map((t) => (
                <th key={t} scope="col">
                  {t}
                </th>
              ))}
            </tr>
          </thead>
          {[0, 2].map((i) => (
            <tbody key={i}>
              <tr>
                <th scope="rowgroup" rowSpan={2}>
                  {cells[i][0]}
                </th>
                <th scope="rowgroup" rowSpan={2}>
                  {cells[i][1]}
                </th>
                <td>{cells[i][2]}</td>
                <td>{cells[i][3]}</td>
              </tr>
              <tr>
                <td>{cells[i + 1][0]}</td>
                <td>{cells[i + 1][1]}</td>
              </tr>
            </tbody>
          ))}
        </table>
      </div>
      <p className="editorial">表の列見出しは読みやすさのために補いました。</p>
    </>
  )
}

// Only these two e-Gov tables have been checked here. A blank left cell
// below a cell without a bottom border is its continuation. The article
// index omits these blank cells. Do not infer joins for other table layouts.
function ResidentReadings({ label, cells }: { label: string; cells: string[][] }) {
  const groups: { provision: string; rows: [string, string][] }[] = []
  for (const line of cells) {
    if (line.length === 3) groups.push({ provision: line[0], rows: [] })
    groups.at(-1)!.rows.push([line.at(-2)!, line.at(-1)!])
  }
  return (
    <>
      <p className="table-guide">表は左右にスクロールできます。中央の語句を、右の語句に読み替えます。</p>
      <div
        className="statute-grid resident-readings"
        role="region"
        tabIndex={0}
        aria-label={label + 'の読替表'}
      >
        <table>
          <thead>
            <tr>
              <th scope="col">適用規定</th>
              <th scope="col">読み替える前</th>
              <th scope="col">読み替えた後</th>
            </tr>
          </thead>
          {groups.map(({ provision, rows }) => (
            <tbody key={provision}>
              {rows.map(([from, to], index) => (
                <tr key={index}>
                  {index === 0 && (
                    <th scope={rows.length > 1 ? 'rowgroup' : 'row'} rowSpan={rows.length}>
                      {provision}
                    </th>
                  )}
                  <td>{from}</td>
                  <td>{to}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="editorial">表の列見出しは読みやすさのために補いました。</p>
    </>
  )
}

// 令21条の表の第3列。1項は左折と左への進路変更、右折等と
// 右への進路変更がそれぞれ同じ方法を共有する。原文は一度だけ表示する。
function SignalTable({ label, rows, ring }: { label: string; rows: string[][]; ring: boolean }) {
  const grid = useRef<HTMLDivElement>(null)
  const [headers, ...body] = rows
  const spans = ring ? [1, 1, 1] : [2, 0, 2, 0, 1, 1]
  if (
    headers.length !== 3 ||
    body.length !== spans.length ||
    body.some((r, i) => r.length !== (spans[i] ? 3 : 2))
  )
    return <p>{rows.map((r) => r.join(' ｜ ')).join('\n')}</p>
  const id = ring ? 'ring-signal' : 'road-signal'
  function reveal(method: boolean) {
    const target = grid.current
    if (!target) return
    target.scrollLeft = method ? target.scrollWidth : 0
  }
  return (
    <div className="indicator-frame">
      <div className="table-guide indicator-table-tools">
        <span>表は左右にスクロールできます。</span>
        <div role="group" aria-label="表の列に移動">
          <button type="button" aria-controls={id} onClick={() => reveal(false)}>
            <ChevronLeft size={15} aria-hidden />
            時期を見る
          </button>
          <button type="button" aria-controls={id} onClick={() => reveal(true)}>
            方法を見る
            <ChevronRight size={15} aria-hidden />
          </button>
        </div>
      </div>
      <div
        id={id}
        ref={grid}
        tabIndex={0}
        className="statute-grid indicator-table"
        role="region"
        aria-label={label + 'の表'}
      >
        <table>
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th key={i} id={id + '-col-' + i} scope="col">
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {body.map(([action, when, how], i) => {
              const row = id + '-row-' + i
              return (
                <tr key={i}>
                  <th id={row} scope="row">
                    {action}
                  </th>
                  <td headers={id + '-col-1 ' + row}>{when}</td>
                  {spans[i] > 0 && (
                    <td
                      rowSpan={spans[i]}
                      headers={id + '-col-2 ' + row + (spans[i] === 2 ? ' ' + id + '-row-' + (i + 1) : '')}
                    >
                      {how}
                    </td>
                  )}
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}

function StatuteTable({ entry, lines }: { entry: IndexedParagraph; lines: string[] }) {
  const { key, label } = entry.citation
  const cells = lines.map((s) => s.split(' ｜ '))
  if (key === 'trafficOrder.21.1' || key === 'trafficOrder.21.2')
    return <SignalTable label={label} rows={cells} ring={key === 'trafficOrder.21.2'} />
  if (
    (key === 'resident.15_4.5' && cells.map((r) => r.length).join() === '3,3,3,3,3,3,3,3,3,2,2,2,3') ||
    (key === 'resident.20.5' && cells.map((r) => r.length).join() === '3,2,2,2,3,3,2,2,2,3,3,3,3')
  )
    return <ResidentReadings label={label} cells={cells} />
  if (key === 'realtor.35.6' && cells.map((row) => row.length).join() === '4,2,4,2')
    return <SubstitutionTable label={label} cells={cells} />
  if (key === 'traffic.95_6.1' && cells.map((row) => row.length).join() === '3,3,2,2,2')
    return <LicenceTermTable label={label} cells={cells} />
  if (key === 'childPay.6.1') return <ChildTable label={label} cells={cells} />
  if (key === 'trafficOrder.43.1' || key === 'trafficOrder.43.2' || key === 'trafficOrder.43.3') {
    const main = key === 'trafficOrder.43.1'
    const groups = main ? feeGroups(cells) : reductionGroups(cells, key === 'trafficOrder.43.2' ? '2' : '3')
    if (groups)
      return (
        <>
          <p className="table-guide">
            表は左右にスクロールできます。区分が続く行の見出しをまとめて表示しています。
          </p>
          <div className="statute-grid licence-fees" tabIndex={0} role="region" aria-label={label + 'の表'}>
            <table>
              <colgroup span={1} />
              <colgroup span={main ? 2 : 1} />
              <colgroup span={2} />
              <thead>
                <tr>
                  {cells[0].map((text, i) => (
                    <th
                      key={text}
                      scope={main && i === 1 ? 'colgroup' : 'col'}
                      colSpan={main && i === 1 ? 2 : 1}
                    >
                      {text}
                    </th>
                  ))}
                </tr>
              </thead>
              {groups.map(({ name, rows }) => (
                <tbody key={name}>
                  {rows.map(({ group, span, category, cost, staff }, i) => (
                    <tr key={i}>
                      {i === 0 && (
                        <th scope="rowgroup" rowSpan={rows.length}>
                          {name}
                        </th>
                      )}
                      {group && (
                        <th rowSpan={span} scope="row">
                          {group}
                        </th>
                      )}
                      {category ? (
                        <th scope="row" colSpan={span === 0 ? 2 : 1}>
                          {category}
                        </th>
                      ) : (
                        <td colSpan={2} />
                      )}
                      <td>{cost}</td>
                      <td>{staff}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </>
      )
  }
  const multiple = key === 'workrules.24_3.3'
  const pay = key === 'health.40.1'
  // Both tables in Order 26-8 include their own header. Keep each
  // legal heading in the text and identify the regions independently.
  const transport = ['traffic.75_2.1', 'trafficOrder.26_8.1', 'trafficRules.7_9.1'].includes(key)
  const original = key === 'labor.39.2' || pay || transport
  const rates = ['income.89.1', 'estate.16.1', 'estate.21_7.1', 'special.70_2_5.1']
  const headers =
    multiple || original
      ? cells[0]
      : key === 'holiday.2.1'
        ? ['名称', '日', '趣旨']
        : key === 'pension.87.3'
          ? ['対象月', '改定率を掛ける前の額']
          : rates.includes(key)
            ? ['金額の区分', '税率']
            : cells[0].map((_, i) => '第' + (i + 1) + '列')
  const data = cells.slice(multiple ? 2 : original ? 1 : 0)
  if (data.some((row) => row.length !== (multiple ? 9 : headers.length))) return <p>{lines.join('\n')}</p>
  return (
    <>
      {(multiple || pay || key === 'holiday.2.1') && (
        <p className="table-guide">表は左右にスクロールできます。</p>
      )}
      <div
        className={
          'statute-grid' +
          (multiple ? ' leave-grid' : pay ? ' grades-grid' : key === 'holiday.2.1' ? ' dates-grid' : '')
        }
        tabIndex={0}
        role="region"
        aria-label={label + 'の表' + (transport ? '　' + headers.join('と') : '')}
      >
        <table>
          <thead>
            <tr>
              {headers.map((h, i) => (
                <th
                  key={i}
                  scope={multiple && i === 2 ? 'colgroup' : 'col'}
                  rowSpan={multiple && i < 2 ? 2 : 1}
                  colSpan={multiple && i === 2 ? 7 : 1}
                >
                  {h}
                </th>
              ))}
            </tr>
            {multiple && (
              <tr>
                {cells[1].map((h, i) => (
                  <th key={i} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            )}
          </thead>
          <tbody>
            {data.map((row, i) => (
              <tr key={i}>
                <th scope="row">{row[0]}</th>
                {row.slice(1).map((cell, j) => (
                  <td key={j}>{cell}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!multiple && !original && <p className="editorial">表の列見出しは読みやすさのために補いました。</p>}
    </>
  )
}
function StatuteText({ entry }: { entry: IndexedParagraph }) {
  const lines = entry.citation.text.split('\n')
  const nodes = []
  const number =
    /^(?:[一二三四五六七八九十百]+(?:の[一二三四五六七八九十]+)*|[イロハニホヘトチリヌルヲワカヨタレソツネナラ]|（[一二三四五六七八九十]+）)$/
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes(' ｜ ')) {
      const start = i
      while (lines[i + 1]?.includes(' ｜ ')) i++
      nodes.push(<StatuteTable key={start} lines={lines.slice(start, i + 1)} entry={entry} />)
    } else if (
      number.test(lines[i]) &&
      lines[i + 1] &&
      !number.test(lines[i + 1]) &&
      !lines[i + 1].includes(' ｜ ')
    ) {
      nodes.push(
        <p className="enum-line" key={i}>
          <span>{lines[i]}</span>
          {lines[i + 1]}
        </p>,
      )
      i++
    } else nodes.push(<p key={i}>{lines[i]}</p>)
  }
  return <div className="statute-text">{nodes}</div>
}

export function NotHere() {
  return (
    <div className="panel">
      <Empty title="この項は収録していません" detail="法令名や条番号から、台帳に収録した項を探せます。" />
      <div className="empty-action">
        <a className="button soft" href="#laws/articles">
          条文を探す
        </a>
      </div>
    </div>
  )
}
export function Reader({ entry, back }: { entry: IndexedParagraph; back: string }) {
  const { citation: c, examples: links, rules: used } = entry
  const act = provisionIndex().laws.get(c.lawId)!
  const index = act.paragraphs.indexOf(entry)
  const prior = act.paragraphs[index - 1],
    next = act.paragraphs[index + 1]
  const [wide, setWide] = useState(false)
  const [large, setLarge] = useState(false)
  const url = new URL(articleLink(c.key), location.href)
  url.search = ''
  return (
    <>
      <div className="reading-nav">
        <a className="text-link back-to-index" href={back}>
          <ChevronLeft size={16} />
          索引に戻る
        </a>
        <CopyButton value={url.href} label="この項のリンクをコピー" />
      </div>
      <div className="reading-layout">
        <div>
          <article className={'panel law-page' + (large ? ' bigger' : '')}>
            <div className="page-binding" aria-hidden="true">
              <span />
            </div>
            <a className="act-name" href={actLink(act)}>
              <BookOpen size={18} />
              {c.law}
              <ChevronRight size={15} />
            </a>
            <div className="page-number">
              <h1>{c.location}</h1>
              {c.caption && <p>{c.caption.replace(/[（）]/g, '')}</p>}
            </div>
            <div className="page-type">
              <span>法令基準日　{baseline}</span>
              <button className="plain" aria-pressed={large} onClick={() => setLarge(!large)}>
                <span>あ</span>
                {large ? '標準に戻す' : '文字を拡大'}
              </button>
            </div>
            <StatuteText entry={entry} />
            {['traffic.125.3', 'trafficOrder.45.1', 'trafficOrder.33_2.3', 'trafficOrder.38.5'].includes(
              c.key,
            ) && <TrafficEntrance small />}
            {c.relatedTable && <ParkingTable table={c.relatedTable} headingAs="h2" />}
            <PeriodChange id={c.key} />
            <div className="page-citation">
              <p>
                デジタル庁「e-Gov
                法令検索」より抜粋。項番号、ルビ、表などを整えています。前後の条項と附則は原文で確認してください。
              </p>
              <div className="actions">
                <External className="button primary" href={c.url}>
                  e-Gov で原文を開く
                </External>
                <CopyButton label="抜粋をコピー" value={c.text} />
              </div>
            </div>
            <details className="page-seal">
              <summary>
                <ShieldCheck size={16} />
                改正履歴と照合情報
              </summary>
              <dl className="metadata">
                <dt>施行日</dt>
                <dd>{c.effectiveFrom}</dd>
                <dt>改正履歴 ID</dt>
                <dd className="mono">{c.revision}</dd>
                <dt>項の SHA-256</dt>
                <dd className="mono">{c.sha256}</dd>
              </dl>
              <div className="actions">
                <External href={c.api}>同じ版の API</External>
                <External href={github('data/provisions.json')}>収録データ</External>
              </div>
            </details>
          </article>
          <nav className="turn-pages" aria-label="同じ法令の収録項">
            {prior ? (
              <a href={articleLink(prior.citation.key)}>
                <ChevronLeft size={16} />
                <span>
                  前の収録項<b>{prior.citation.location}</b>
                </span>
              </a>
            ) : (
              <span />
            )}
            <a className="center-page" href={actLink(act)}>
              <BookText size={16} />
              {index + 1} / {act.paragraphs.length} 項
            </a>
            {next ? (
              <a href={articleLink(next.citation.key)}>
                <span>
                  次の収録項<b>{next.citation.location}</b>
                </span>
                <ChevronRight size={16} />
              </a>
            ) : (
              <span />
            )}
          </nav>
        </div>
        <div className="reader-notes">
          <section className="panel reverse-links">
            <h2>
              <Scale size={18} />
              この項を参照するルール
            </h2>
            {used.length > 0 ? (
              <>
                {used.map((k) => (
                  <div className="rule-origin" key={k}>
                    <a
                      href={
                        '#case/' + (links.find((e) => e.rule === k) ?? examples.find((e) => e.rule === k))!.id
                      }
                    >
                      {getRule(k)!.name}
                      <ChevronRight size={16} />
                    </a>
                    <a className="text-link" href={'#results/rule/' + k}>
                      検証結果 <ArrowRight size={14} />
                    </a>
                  </div>
                ))}
                <p className="reverse-help">
                  公開事例と組合せ検査の参照先を集計しています。条項の一部や例外の確認だけに使う場合もあります。
                </p>
              </>
            ) : (
              <p className="reverse-help">
                この項は比較用に収録しています。公開事例と組合せ検査の判定ログからの参照はありません。
              </p>
            )}
          </section>
          {links.length > 0 && (
            <section className="panel reverse-cases">
              <h2>
                <Files size={18} />
                参照した公開ログ<span>{links.length}件</span>
              </h2>
              {(wide ? links : links.slice(0, 5)).map((e) => (
                <a href={publicLink(e.id)} key={e.id}>
                  <div>
                    <Kind e={e} />
                    <strong>{e.title}</strong>
                  </div>
                  <ChevronRight size={16} />
                </a>
              ))}
              {links.length > 5 && (
                <button className="plain" aria-expanded={wide} onClick={() => setWide(!wide)}>
                  {wide ? '折りたたむ' : '残り ' + (links.length - 5) + ' 件を見る'}
                  <ChevronDown size={16} />
                </button>
              )}
            </section>
          )}
          <a className="all-in-act panel" href={actLink(act)}>
            <BookText size={18} />
            この法令の収録 {act.paragraphs.length} 項を開く
            <ChevronRight size={15} />
          </a>
        </div>
      </div>
    </>
  )
}
