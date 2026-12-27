import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import links from '../data/guide-links.lock.json' with { type: 'json' }
import { decide } from '../src/registry.ts'
import { receiptRows } from '../src/examples/pension-relief.ts'

export const periodPage = links.penPeriods

// Only parse the three approved tables. Reject structural drift instead of
// silently matching a different year, fewer rows or another column.
function table(html: string, headers: string[], count: number) {
  const matches = [...html.matchAll(/<table\b[^>]*>([\s\S]*?)<\/table>/gi)]
    .map(([, raw]) =>
      [...raw.matchAll(/<tr\b[^>]*>([\s\S]*?)<\/tr>/gi)].map(([, row]) =>
        [...row.matchAll(/<t[dh]\b[^>]*>([\s\S]*?)<\/t[dh]>/gi)].map(([, cell]) =>
          cell.replace(/<[^>]+>|\s/g, '').normalize('NFKC'),
        ),
      ),
    )
    .filter((rows) => rows[0]?.join('|') === headers.join('|'))
  assert.equal(matches.length, 1, headers.join(' / '))
  const rows = matches[0].slice(1)
  assert.equal(rows.length, count)
  for (const cells of rows) assert.equal(cells.length, headers.length)
  return rows
}
function year(era: string) {
  return Number(era) + 2018
}
function index(label: string) {
  const match = /^令和(\d+)年(\d+)月$/.exec(label)
  assert.ok(match, label)
  const month = Number(match[2])
  assert.ok(month > 0 && month <= 12)
  return year(match[1]) * 12 + month - 1
}
const iso = (i: number) => new Date(Date.UTC(Math.floor(i / 12), i % 12, 1)).toISOString().slice(0, 10)
function date(cell: string) {
  const match = /^※?(令和\d+年\d+月)(\d+)日\(([日月火水木金土])曜\)$/.exec(cell)
  assert.ok(match, cell)
  const out = iso(index(match[1])).slice(0, 8) + match[2].padStart(2, '0')
  const day = new Date(out)
  assert.equal(day.toISOString().slice(0, 10), out)
  assert.equal('日月火水木金土'[day.getUTCDay()], match[3], cell)
  return out
}

export function checkPeriods(content: Uint8Array) {
  assert.equal(content.length, periodPage.bytes, '申請期限表のファイルサイズが変わりました')
  assert.equal(
    createHash('sha256').update(content).digest('hex'),
    periodPage.sha256,
    '日本年金機構の掲載内容が変わりました。差分をご確認ください。',
  )
  const html = new TextDecoder('utf-8', { fatal: true }).decode(content)
  const rows = table(html, ['保険料(年月分)', '納付期限', '免除申請期限の日'], 12)
  const receipts = rows.map(([label, due, limit], i) => {
    assert.match(label, /月分$/)
    const coveredDay = iso(index(label.slice(0, -1)))
    const month = coveredDay.slice(0, 7)
    const result = decide('penlimit', { coveredDay })
    assert.equal(result.status, 'calculated')
    assert.deepEqual([month, date(due), result.values.anniversary, date(limit)], receiptRows[i])
    assert.equal(result.values.due, date(due))
    assert.equal(result.values.receipt, date(limit))
    assert.equal(result.values.receipt !== result.values.anniversary, limit.startsWith('※'))
    return { month, due: date(due), receipt: date(limit) }
  })
  const months = { regular: 0, study: 0 }
  for (const reliefScheme of ['regular', 'study'] as const) {
    const heading =
      reliefScheme === 'regular'
        ? ['年度(注1)', '免除等の申請が可能な期間(注2)']
        : ['年度', '学生納付特例の申請が可能な期間(注1)']
    const years = table(html, [...heading, '審査対象の前年所得'], 4)
    let cursor = index('令和6年3月')
    for (const [fy, range, inc] of years) {
      const fiscal = /^令和(\d+)年度分(?:\(注3\))?$/.exec(fy)
      const income = /^令和(\d+)年中所得$/.exec(inc)
      assert.ok(fiscal && income)
      const bounds = range.split('~').map(index)
      assert.ok(bounds.length === 1 || bounds.length === 2)
      const first = bounds[0],
        last = bounds.at(-1)!
      assert.equal(cursor, first)
      assert.ok(first <= last && last - first < 12)
      while (cursor <= last) {
        const coveredDay = iso(cursor)
        const r = decide('penyear', { reliefScheme, coveredDay })
        assert.equal(r.status, 'calculated')
        assert.equal(r.values.incomeYear, year(income[1]), coveredDay)
        assert.equal(String(r.values.from).slice(0, 4), String(year(fiscal[1])), coveredDay)
        // The first row starts partway through the fiscal year in April 2026's reference table.
        if (first !== index('令和6年3月')) assert.equal(r.values.from, iso(first))
        assert.equal(String(r.values.until).slice(0, 7), iso(last).slice(0, 7))
        months[reliefScheme]++
        cursor++
      }
    }
  }
  assert.deepEqual(months, { regular: 40, study: 37 })
  return { receipts, months }
}
