import assert from 'node:assert/strict'
import { existsSync, globSync, readFileSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import test from 'node:test'
import { examples } from '../src/examples/index.ts'
import { getRule, rules } from '../src/registry.ts'
import { studyFor } from '../checks/readings.ts'
import { consultProofs, proofTotals } from '../checks/consult-proofs.ts'
import { compoundExamples } from '../checks/compound.ts'
import archive from '../docs/compound-replay.json' with { type: 'json' }
import { journeys } from '../checks/compound-journeys.ts'
import { cite, supplement } from '../src/source.ts'
import books from '../data/articles.lock.json' with { type: 'json' }
import extracts from '../data/provisions.json' with { type: 'json' }
import classifier from '../checks/classifier.json' with { type: 'json' }
import { inspectAllQuestions } from '../checks/compound-report.ts'
import matrix from '../checks/matrix.json' with { type: 'json' }
import proofs from '../proofs/results.json' with { type: 'json' }
import ledger from '../data/sources.lock.json' with { type: 'json' }

const root = 'https://muratataturo.github.io/japan-law-as-code/'
const read = (file: string) => readFileSync(file, 'utf8')
test('相談文の件数・給与年収の候補と組み合わせ数を説明書の表示に照合する', () => {
  const doc = read('docs/compound.md')
  const { rows, themes, amounts } = inspectAllQuestions()
  const withheld = rows.filter((x) => x.expectedGross === null).length
  for (const phrase of [
    '候補にする' + (amounts - withheld) + '文',
    '一つに絞らない' + withheld + '文',
    formatted(themes * (themes - 1)) + '通りの語順',
    archive.summary.links + '件では指定した',
  ])
    assert.ok(doc.includes(phrase), phrase)
})
const sample = (id: string) => examples.find((e) => e.id === id)
const formatted = (n: number) => n.toLocaleString('ja-JP')
test('入口に表示する現在の基準日、実装と検査の規模を集計に照合する', () => {
  const guide = read('README.md')
  const [year, month, day] = ledger.asOf.split('-').map(Number)
  for (const expected of [
    year + '年' + month + '月' + day + '日',
    ledger.laws + '法令から' + ledger.paragraphs + '項',
    rules.length + 'ルール',
    new Set(rules.map((r) => r.area)).size + '分野',
    '合成' + (classifier.single.total + classifier.multiple.total + classifier.outside.total) + '問',
    formatted(ledger.catalogRows) + '件の名称索引',
    formatted(matrix.overall) + '件',
    matrix.examples + '件',
    proofs.theorems + '定理',
    formatted(proofs.rows) + '行',
    proofTotals.theorems + '定理',
    formatted(proofTotals.rows) + '行',
    compoundExamples.length + '文',
    journeys.length + '通り',
    archive.summary.topics + 'テーマ',
    archive.summary.parts + '件の個別相談',
    archive.summary.turns + '問',
  ]) {
    assert.ok(guide.includes(expected), expected)
  }
})
test('判定対象と本則検索の件数を区別し、入口と検索の案内を収録データに照合する', () => {
  const { laws, paragraphs, articles, ranges, withLayout } = books.totals
  let original = 0,
    amendment = 0,
    main = 0
  for (const entry of Object.values(extracts.laws)) {
    for (const [k, item] of Object.entries(entry.articles)) {
      const appendix = supplement(k)
      const n = Object.keys(item.paragraphs).length
      if (!appendix) main += n
      else if (appendix.descriptor) amendment += n
      else original += n
    }
  }
  assert.equal(main + original + amendment, ledger.paragraphs)
  const bytes = books.entries.reduce((sum, entry) => sum + entry.bytes, 0)
  const size = (bytes / 1e6).toFixed(1) + ' MB'
  const detail = read('docs/articles.md')
  const search = read('docs/evidence-search.md')
  const intro = read('README.md')
  assert.ok(intro.includes(laws + '法令・' + formatted(paragraphs) + '項'))
  for (const page of [detail, search]) {
    assert.ok(page.includes('全' + laws + '法令'))
    assert.ok(page.includes('約' + size))
  }
  for (const s of [
    formatted(ledger.paragraphs) + '項',
    '本則' +
      formatted(main) +
      '項と附則' +
      (original + amendment) +
      '項（制定時' +
      original +
      '項、改正時' +
      amendment +
      '項）',
    laws + '法令の' + formatted(paragraphs) + '項',
    '判定用の' + ledger.laws + '法令の本則' + formatted(main) + '項',
    '追加の' + (laws - ledger.laws) + '法令',
    'ある' + formatted(articles) + '行',
    '削除の範囲をまとめた' + ranges + '行',
    '表・式・図のある' + withLayout + '項',
  ])
    assert.ok(detail.includes(s), s)
})
test('案内ページからのファイル、ソース行、公開事例、条項、検査行の参照を調べる', () => {
  const files = globSync([
    'README.md',
    'docs/*.md',
    'checks/*.md',
    'data/*.md',
    'proofs/*.md',
    'public/type/*.md',
  ])
  for (const file of files) {
    for (const match of read(file).matchAll(/\]\(([^)\s]+)\)/g)) {
      const href = match[1]
      const hint = file + ' ' + href
      if (!href.startsWith(root)) {
        if (href.startsWith('#') || /^[a-z]+:/.test(href)) continue
        const [path, anchor] = href.split('#')
        const target = resolve(dirname(file), decodeURIComponent(path))
        assert.ok(existsSync(target), hint)
        if (anchor && /^L\d+$/.test(anchor))
          assert.ok(
            Number(anchor.slice(1)) > 0 &&
              Number(anchor.slice(1)) <= read(target).trimEnd().split('\n').length,
            hint,
          )
        continue
      }
      const [page, id, second] = new URL(href).hash.slice(1).split('/')
      if (page === 'case') assert.ok(sample(id), hint)
      if (page === 'pair') {
        const a = sample(id),
          b = sample(second)
        assert.ok(a && b && a !== b && a.rule === b.rule, hint)
      }
      if (page === 'rule') assert.ok(getRule(id), hint)
      if (page === 'logs' && id === 'public') assert.ok(sample(second), hint)
      if (page === 'laws' && id === 'article') assert.equal(cite(second).key, second, hint)
      if (page === 'probe') {
        const rows = matrix.results.find((r) => r.rule === id)?.rows ?? 0
        const n = Number(second)
        assert.ok(Number.isSafeInteger(n) && n >= 1 && n <= rows, hint)
      }
      if (page === 'results' && second) {
        if (id === 'readings') assert.ok(studyFor(second), hint)
        if (id === 'compound')
          assert.ok(
            journeys.some((x) => x.id === second),
            hint,
          )
        if (id === 'proofs') assert.ok(getRule(second) || consultProofs.some((x) => x.id === second), hint)
        if (['mutations', 'rule'].includes(id)) assert.ok(getRule(second), hint)
      }
    }
  }
})
