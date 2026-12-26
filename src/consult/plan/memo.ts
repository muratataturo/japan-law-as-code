import { expenseAmount, expenseSummary, expenseCaution, salaryExpenseCaution } from './expense-comparison.ts'
import { names as sumNames } from './tax-sum.ts'
import { statusNames } from '../../engine.ts'
import { asOf, cite as article } from '../../source.ts'
import { yen } from '../../rules/tax.ts'
import { entryField } from '../fields.ts'
import { formatValue } from '../options.ts'
import { topicRule } from './topics.ts'
import type { WithFamily } from './family-record.ts'
import type { Estimate } from '../salary/tax.ts'

// Render a newly issued or verified record without consulting the question,
// unfinished fields or any stored browser state. The JSON remains authoritative.
export function answerMemo(record: WithFamily): string {
  const { inputs, topics, comparison, family, gift } = record
  const done = topics.filter((t) => t.decision).length
  const out = [
    '条文ラボ　相談の回答メモ',
    '法令基準日　' + asOf,
    '結果 ' + done + '件　未確定 ' + (topics.length - done) + '件',
    '',
    '【回答のまとめ】',
  ]
  const links = new Map<string, number>()
  function cite(title: string, url: string) {
    const text = title + '\n    ' + url
    if (!links.has(text)) links.set(text, links.size + 1)
    return '[' + links.get(text) + ']'
  }
  for (const [i, t] of topics.entries()) {
    const d = t.decision
    out.push(
      i + 1 + '. ' + t.name,
      '   ' + (d ? statusNames[d.status] + '　' + d.headline : '未確定のため入力を除外'),
    )
  }
  if (record.visitor)
    out.push('', '【外国免許等での日本での運転】', record.visitor.headline, record.visitor.note)
  if (record.expense) {
    const c = record.expense
    out.push(
      '',
      '【医療費控除の比較】',
      '通常　' + expenseAmount(c.ordinary) + '　／　特例　' + expenseAmount(c.otc),
      expenseSummary(c),
      expenseCaution,
    )
  }
  if (inputs.some((t) => t.id === 'salary') && inputs.some((t) => t.id === 'medcost' || t.id === 'medotc'))
    out.push('', salaryExpenseCaution)
  if (record.sum) {
    out.push('', '【選んだ税額の参考合計】')
    for (const row of record.sum.rows) {
      if (row.gross !== undefined) out.push('給与年収　' + yen(row.gross))
      out.push(
        row.lines.map((l) => sumNames[l.key] + ' ' + yen(l.amount)).join(' ＋ ') + ' ＝ ' + yen(row.total),
      )
    }
    out.push(record.sum.detail)
  }
  if (comparison) {
    const { annual, rows, tax, balance, pending } = comparison.calculation
    out.push('', '【給与年収の比較】', '年収だけを変更し、社会保険料控除と地域の条件をそろえています。')
    for (const r of [annual, ...rows, tax, ...(balance ? [balance] : [])]) {
      const delta = r.delta > 0 ? '＋' + yen(r.delta) : yen(r.delta)
      out.push('・' + r.label + '　' + yen(r.before) + ' → ' + yen(r.after) + '（差 ' + delta + '）')
    }
    if (pending) out.push(pending, 'いずれかの地域分が未確定のため共通の国税のみを比較しました。')
  }
  if (inputs.some((t) => t.id === 'salary') && inputs.some((t) => t.id === 'income'))
    out.push('', '給与試算にも所得税を含みます。同じ所得の税額を二重に足さないでください。')
  const salary = topics.find((x) => 'references' in x)
  const explain = (t: Estimate) => {
    out.push(
      '給与年収 ' + yen(t.gross) + '　社会保険料控除 ' + yen(t.insurance),
      '・所得税　' + yen(t.income),
      '・復興特別所得税　' + yen(t.surtax),
    )
    if (t.local) {
      out.push(
        '・住民税　' + yen(t.local.residence) + '（台東区の例）',
        '・森林環境税　' + yen(t.local.forest),
        '4税の合計　' + yen(t.total),
        '税・保険料を差し引いた年間参考額　' + yen(t.remainder),
      )
    } else out.push('国税2税の小計　' + yen(t.national), '住民税・森林環境税　保留。' + t.pending)
    out.push('保険料は入力額を使います。源泉徴収等との精算前の試算です。')
    for (const step of t.steps)
      out.push(
        '・' +
          step.label +
          '　' +
          step.detail +
          step.sources
            .map((key) => {
              if (!salary || !('references' in salary)) throw Error('参照先のない給与試算です。')
              const s = salary.references.sources[key]
              return cite(s.title, s.url)
            })
            .join(''),
      )
  }
  if (family) {
    const { net, amount, taxable, tax, scope, source } = family.calculation
    out.push(
      '',
      '【正味の遺産額からの試算】',
      scope,
      '正味の遺産額 ' + yen(net) + ' − 基礎控除 ' + yen(amount) + ' → 課税遺産総額 ' + yen(taxable),
      '相続税の総額 ' + yen(tax) + cite(source.title, source.url),
    )
  }
  for (const [i, t] of topics.entries()) {
    const { facts, origins } = inputs[i]
    if (!facts || !t.decision) continue
    const rule = topicRule(t.id)!
    const d = t.decision
    out.push(
      '',
      '【' + (i + 1) + '　' + t.name + '】',
      d.headline,
      d.detail,
      '範囲　' + rule.scope,
      '',
      '確認した条件',
    )
    for (const key of Object.keys(rule.fields)) {
      if (!Object.hasOwn(facts, key)) continue
      const field = entryField(rule, key, facts)
      const origin = origins?.[key]
      const via = origin
        ? '（' +
          topicRule(origin.from)!.name +
          (origin.kind === 'result' ? 'の結果' : 'の回答') +
          'から引き継ぎ）'
        : ''
      out.push('・' + field.label + '　' + formatValue(field, facts[key]) + via)
    }
    if (t.id === 'gift' && gift) {
      const { reason, scope, source } = gift.calculation
      out.push('贈与額 ' + yen(gift.input.amount) + '　' + reason + cite(source.title, source.url), scope)
    }
    out.push('', '判定の手順と根拠')
    if ('estimate' in t && t.estimate) {
      explain(t.estimate)
      if (comparison) {
        out.push('', '比較先の計算')
        explain(comparison.calculation.second)
      }
    } else {
      for (const step of d.steps)
        out.push(
          '・' +
            step.label +
            '　' +
            step.detail +
            step.refs
              .map((key) => {
                const c = article(key)
                return cite(c.label, c.url)
              })
              .join(''),
        )
    }
    const refs = new Set([...d.refs, ...((t.receipt ?? t.income)?.record.citations.map((c) => c.key) ?? [])])
    for (const key of refs) {
      const c = article(key)
      out.push('・' + c.label + ' ' + cite(c.label, c.url))
    }
    // Use the reading list bound to the verified receipt, not a mutable web catalogue.
    for (const source of t.receipt?.record.reading ?? []) {
      out.push('・参考資料　' + source.title + ' ' + cite(source.title, source.url))
    }
    if (t.id === 'salary' && 'references' in t) {
      const s = t.references.sources.filing
      if (t.estimate?.filingThreshold)
        out.push('年間の給与収入が2,000万円を超える場合の確定申告について ' + cite(s.title, s.url))
    }
  }
  if (links.size) {
    out.push('', '【参照資料】')
    for (const [s, n] of links) out.push('[' + n + '] ' + s)
  }
  out.push(
    '',
    '【検算】',
    '相談ログのSHA-256',
    record.sha256,
    'メモは閲覧用です。元のJSONを「履歴」のログ照合で読み込むと、条件と根拠を再計算できます。',
    'https://muratataturo.github.io/japan-law-as-code/#logs',
    '個別の適用は別途確認してください。共有前に金額や日付などの内容を確認してください。',
    '',
  )
  return out.join('\n')
}
