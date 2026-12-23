import { useId, useState } from 'react'
import { ChevronDown, Check } from 'lucide-react'
import { cite, type Citation } from '../src/source.ts'
import './parking-table.css'

const aliases = [
  ['駐停車禁止', '専用'],
  ['駐停車禁止', '一般'],
  ['駐車禁止', '専用'],
  ['駐車禁止', '一般'],
  ['時間制限', '指定方法での超過等'],
] as const

// This companion table is deliberately outside the text of Article 17-3.
// The headings and summary labels are explanatory. Keep the full wording
// and the amounts in kanji available for comparison with the original.
export function ParkingTable({
  table,
  selected,
  headingAs: Heading = 'h3',
}: {
  table: NonNullable<Citation['relatedTable']>
  selected?: { column: number; amount: number }
  headingAs?: 'h2' | 'h3'
}) {
  const [column, setColumn] = useState<number | undefined>(selected?.column)
  const heading = useId()
  return (
    <section className="levy" aria-labelledby={heading}>
      <header>
        <div>
          <small>道路交通法施行令　{table.title}</small>
          <Heading id={heading}>放置違反金の額</Heading>
        </div>
        <span>1件あたり・円</span>
      </header>
      <p>
        {selected
          ? '濃い枠が今回の判定額です。車種を選んで比較しても回答は変わりません。'
          : '車種を選ぶと該当する列が強調されます。使用者への金額です。'}
      </p>
      <div className="levy-frame">
        <table aria-label="放置違反金の額（円）">
          <thead>
            <tr>
              <th scope="col">違反区分</th>
              {table.groups[0].vehicles.map(({ type }, i) => (
                <th key={type} scope="col">
                  <button
                    type="button"
                    aria-label={(i === 2 ? '二輪・原付' : type) + 'の列を強調'}
                    aria-pressed={column === i}
                    onClick={() => setColumn(column === i ? undefined : i)}
                  >
                    {i === 2 ? (
                      <span>
                        二輪・
                        <wbr />
                        原付
                      </span>
                    ) : (
                      type
                    )}
                    {column === i && <Check size={13} aria-hidden="true" />}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.groups.map(({ description, vehicles }, i) => (
              <tr key={description}>
                <th scope="row">
                  <span>{description[0]}</span>
                  <div>
                    {aliases[i][0]}
                    <small>{aliases[i][1]}</small>
                  </div>
                </th>
                {vehicles.map((cell, j) => (
                  <td
                    key={cell.type}
                    aria-current={selected?.column === j && selected.amount === cell.yen ? true : undefined}
                    data-picked={column === j || undefined}
                  >
                    {cell.yen.toLocaleString('ja-JP')}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        「専用」は高齢運転者等専用場所等を含む区分です。「一般」は対応する専用区分を除いたものです。時間制限駐車区間でも、枠外などでは区分が変わります。
      </p>
      <details>
        <summary>
          区分ごとの原文・車種の定義
          <ChevronDown size={17} aria-hidden="true" />
        </summary>
        <div className="levy-original">
          <p>
            {table.title}
            {table.article}
          </p>
          <p>{table.headings.join(' ／ ')}</p>
          {table.groups.map((row) => (
            <div key={row.description}>
              <p>{row.description}</p>
              <dl>
                {row.vehicles.map((v) => (
                  <div key={v.type}>
                    <dt>{v.type}</dt>
                    <dd>{v.original}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
          <p className="levy-notes">
            {table.notes
              .replace('備考一\n', '備考\n一　')
              .replace('。二\n', '。\n二　')
              .replace(/([１-４])\n/g, '$1　')}
          </p>
          <p>
            e-Gov法令検索の別表第一から抜粋。比較用に上の表では金額を算用数字に直し、区分を短く表示しています。
          </p>
          <p className="small">
            整形した別表の SHA-256<code>{table.sha256}</code>
          </p>
        </div>
      </details>
    </section>
  )
}

export function ParkingComparison({
  vehicle,
  amount,
}: {
  vehicle: number | string
  amount: number | string
}) {
  const table = cite('trafficOrder.17_3.1').relatedTable
  const column = ['large', 'car', 'bike'].indexOf(String(vehicle))
  if (
    !table ||
    typeof amount !== 'number' ||
    column < 0 ||
    !table.groups.some((g) => g.vehicles[column].yen === amount)
  )
    return null
  return (
    <details className="levy-compare" key={column + '-' + amount}>
      <summary>
        ほかの車種・区分と別表で比べる
        <ChevronDown size={18} aria-hidden="true" />
      </summary>
      <ParkingTable table={table} selected={{ column, amount }} />
    </details>
  )
}
