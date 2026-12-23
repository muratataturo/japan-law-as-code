import assert from 'node:assert/strict'
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { examples } from '../src/examples/index.ts'
import type { Example } from '../src/examples/types.ts'
import { rules } from '../src/registry.ts'
import { asOf, cite } from '../src/source.ts'
import { statusNames, type Status } from '../src/engine.ts'
import { provisionIndex } from '../src/provision-index.ts'
import matrix from '../checks/matrix.json' with { type: 'json' }
import mutations from '../checks/mutations.json' with { type: 'json' }
import manifest from '../proofs/manifest.json' with { type: 'json' }
import proofs from '../proofs/results.json' with { type: 'json' }
import references from '../data/references.lock.json' with { type: 'json' }

const url = 'https://muratataturo.github.io/japan-law-as-code/#'
const count = (x: number) => x.toLocaleString('en-US')
const link = (name: string, path: string) => '[' + name.replaceAll('|', '\\|') + '](' + path + ')'
const live = (name: string, fragment: string) => link(name, url + fragment)
const lean = readFileSync('proofs/JapanLaw.lean', 'utf8').split('\n')
const sources = readdirSync('src/rules')
  .filter((f) => f.endsWith('.ts'))
  .map((file) => ({ file, lines: readFileSync('src/rules/' + file, 'utf8').split('\n') }))
function implementation(id: string) {
  const generators = [
    { ids: ['loadlength', 'loadwidth'], name: 'cargoAxis' },
    { ids: ['appeal', 'suit'], name: 'administrative' },
    { ids: ['lastreturn', 'estatefile'], name: 'deathReturn' },
    { ids: ['lifeallowance', 'deathpay'], name: 'deathBenefit' },
    { ids: ['movein', 'movewithin', 'household'], name: 'residentDeadline' },
  ]
  const shared = generators.find(({ ids }) => ids.includes(id))
  const needle = shared ? 'function ' + shared.name + '(' : "id: '" + id + "'"
  const matches = sources.flatMap(({ file, lines }) =>
    lines.flatMap((v, i) => (v.includes(needle) ? ['../src/rules/' + file + '#L' + (i + 1)] : [])),
  )
  assert.equal(matches.length, 1, id)
  return matches[0]
}
function theorem(name: string) {
  const line = lean.findIndex((s) => s.match(/^theorem (\w+)/)?.[1] === name)
  assert.ok(line >= 0, name)
  return link(name, '../proofs/JapanLaw.lean#L' + (line + 1))
}
const contents: string[] = []
const add = (...lines: string[]) => {
  contents.push(...lines, '')
}
const sourced = examples.filter((e) => e.source)
const counts = (e: Example[]) =>
  Object.fromEntries(
    ['official', 'table', 'case'].map((k) => [k, e.filter((item) => item.kind === k).length]),
  )
const kinds = counts(sourced)
const all = [...provisionIndex().paragraphs.values()]
const cited = all.filter((r) => r.examples.length)
const changing = mutations.filter((m) => m.caught.length)
const statuses: Status[] = ['met', 'unmet', 'calculated', 'review', 'missing', 'invalid']
const viable = (e: Example) => ['met', 'unmet', 'calculated'].includes(e.status)
const evidence = (e: Example) => live(e.title, 'logs/public/' + e.id)
assert.equal(proofs.theorems, manifest.length)
assert.equal(matrix.examples, examples.length)
assert.equal(matrix.results.length, rules.length)
const byRule = proofs.byRule as Record<string, number>
const cases = rules.map((rule) => {
  const id = rule.id
  const inputs = matrix.results.find((v) => v.rule === id)
  const group = examples.filter((e) => e.rule === id)
  const records = group.filter((e) => e.source)
  const ready = group.find(viable)
  const missing = group.find((e) => e.status === 'missing')
  const invalid = group.find((e) => e.status === 'invalid')
  const caught = changing.filter((m) => m.differences.some((d) => d.rule === id))
  const props = manifest.filter(([, ids]) => ids.includes(id))
  assert.ok(
    inputs &&
      records.length &&
      missing &&
      invalid &&
      ready &&
      caught.length &&
      props.length &&
      byRule[id] > 0,
    id,
  )
  assert.ok(inputs.counts.missing > 0 && inputs.counts.invalid > 0, id)
  return { rule, id, inputs, group, records, ready, missing, invalid, caught, props }
})
add('# 条文と検証の対応表')
add(
  '法令基準日 ' +
    asOf +
    '　·　' +
    rules.length +
    'ルール　·　' +
    live('検証レポート', 'results') +
    '　·　' +
    live('公開ログを全件照合', 'results/audit'),
)
add(
  '判定コード、引用する条文、事例、検査結果、証明をルールごとにたどれます。全ルールに通常の計算・判定、情報不足、入力エラーの公開ログと、出典がある事例を収録しました。',
)
add('## 数え方')
add(
  '- 公開事例 ' +
    examples.length +
    ' 件のうち、出典付きは ' +
    sourced.length +
    ' 件です。公的設例 ' +
    kinds.official +
    ' 件、公的資料を基に設定した例 ' +
    kinds.table +
    ' 件、公表事例を再構成した例 ' +
    kinds.case +
    ' 件に分かれます。残り ' +
    (examples.length - sourced.length) +
    ' 件は独自に作成しました。出典と補足資料は計 ' +
    references.documents.length +
    ' 点です。',
  '- 収録した ' +
    all.length +
    ' 項のうち ' +
    cited.length +
    ' 項が事例ログに現れます。条項を引用することと、その全要件を実装することは異なります。' +
    live('法令索引', 'laws/articles') +
    'で引用先を確認できます。',
  '- ' +
    link('生成した入力', '../checks/README.md') +
    ' ' +
    count(matrix.overall) +
    ' 件には、項目の欠落 ' +
    count(matrix.counts.missing) +
    ' 件、入力エラー ' +
    count(matrix.counts.invalid) +
    ' 件、個別確認 ' +
    count(matrix.counts.review) +
    ' 件が含まれます。行番号のリンクは同じ入力と期待値を再生成します。',
  '- ' +
    link('Lean の定理', '../proofs/README.md') +
    'は ' +
    proofs.theorems +
    ' 件です。TypeScript との比較は ' +
    count(proofs.rows) +
    ' 行、延べ ' +
    count(Object.values(byRule).reduce((a, b) => a + b, 0)) +
    ' 回です。1行で複数のルールを呼ぶ場合があります。',
  '- 判定コードへの意図的な変更 ' +
    mutations.length +
    ' 種類中 ' +
    changing.length +
    ' 種類を検出しました。同じ変更や定理が複数のルールに関係するため、列の合計は総数に一致しません。',
)
add(
  'この表は検証の範囲を示します。有限のテスト、定理の前提や適用範囲から、個々の法解釈や実際の案件への適用を保証することはできません。',
)
add('## ルールから探す')
add(
  'ルール名から判定画面、条文から本文、数値から検証の内訳へ移動できます。出典欄は出典付きの件数と公開事例の総数です。',
)
for (const area of new Set(rules.map((r) => r.area))) {
  add('### ' + area)
  add(
    '| ルール | 主な根拠 | 出典 / 全例 | 生成入力 | 誤り検出 | 定理 |',
    '| --- | --- | ---: | ---: | ---: | ---: |',
    ...cases
      .filter((x) => x.rule.area === area)
      .map(
        ({ rule: r, id, records, group, inputs, caught, props }) =>
          '| ' +
          [
            live(r.name, 'rule/' + id),
            live(cite(r.primary).label, 'laws/article/' + r.primary),
            link(records.length + ' / ' + group.length, '#' + id),
            live(count(inputs.rows), 'results/rule/' + id),
            live(String(caught.length), 'results/mutations/' + id),
            live(String(props.length), 'results/proofs/' + id),
          ].join(' | ') +
          ' |',
      ),
  )
}
add('## 事例と検査の内訳')
add(
  '「情報不足」「入力エラー」は判定を止めるべき入力です。条件に届かない結果が返るケースも、必要な情報がそろっていれば通常の判定に含めます。',
)
for (const { rule: r, id, group, records, inputs, props, ready, missing, invalid } of cases) {
  const first = inputs.firstByStatus as Partial<Record<Status, number>>
  const nums = inputs.counts as Partial<Record<Status, number>>
  const figures = statuses
    .filter((k) => first[k] !== undefined)
    .map((k) => live(statusNames[k] + ' ' + count(nums[k] ?? 0), 'probe/' + id + '/' + first[k]))
    .join('　')
  const sample =
    records.find((e) => e.kind === 'official') ?? records.find((e) => e.kind === 'case') ?? records[0]
  add(
    '### ' + id,
    '',
    '**' +
      r.name +
      '**　' +
      link('実装', implementation(id)) +
      '　' +
      live('主な根拠', 'laws/article/' + r.primary) +
      '　' +
      link('e-Gov', cite(r.primary).url) +
      '　' +
      link('一覧へ', '#ルールから探す'),
  )
  add(r.scope)
  add(
    '- 公開ログ ' +
      group.length +
      '件　' +
      live('通常の判定', 'logs/public/' + ready.id) +
      '　' +
      live('情報不足', 'logs/public/' + missing.id) +
      '　' +
      live('入力エラー', 'logs/public/' + invalid.id),
    '- 出典付きの例　' + evidence(sample) + '　' + link('参照資料', sample.source!.url),
    '- 生成方法　' + inputs.method,
    '- 各区分の件数と先頭の入力　' + figures,
    '- Lean 照合 ' + count(byRule[id]) + ' 回　' + props.map(([name]) => theorem(String(name))).join('　'),
  )
}
add(
  '---',
  '[生成スクリプト](../scripts/coverage.ts) から作成しました。変更後は `npm run coverage -- --update` で更新し、`npm run verify` で照合します。',
)
const target = 'docs/coverage.md'
const body = contents.join('\n')
if (process.argv.includes('--update')) writeFileSync(target, body)
else
  assert.ok(
    readFileSync(target, 'utf8') === body,
    '検証の対応表に差があります。npm run coverage -- --update で再生成してください。',
  )
console.log(rules.length + 'ルールの条文・実装・公開事例・検査・証明を照合しました。')
