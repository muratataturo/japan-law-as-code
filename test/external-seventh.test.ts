import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { sampleSeventh, seventhListing } from '../checks/external/seventh.ts'
import plan from '../checks/external/seventh-plan.json' with { type: 'json' }
import sample from '../checks/external/seventh.json' with { type: 'json' }
import { readSeventh, seventhFile, verifyEntries } from '../scripts/read-seventh.ts'
import { pdfHashes, protocol7, verifyPDF } from '../scripts/seventh-pages.ts'
test('第7回の事前計画と出典別の件数、全387候補の指紋、除外の理由は固定されている', () => {
  assert.equal(
    digest(readFileSync('checks/external/seventh-plan.json')),
    'd2629632eb60ea2d3f297df0b9c27c29bbbda3c798ddc401e7ecfaaf09811e70',
  )
  assert.equal(
    digest(readFileSync('docs/external-seventh.md')),
    '2bef87a00c33763bf669ea2baa4404ae4bcbc2ee55937f13140353f3e3db5cec',
  )
  assert.equal(
    digest(readFileSync(seventhFile)),
    '85f4151a4d1039fd508bc39e73dcf58837f8af27100a338a4fa902208f2e030a',
  )
  assert.equal(sample.protocol, protocol7)
  assert.equal(sample.candidate, plan.candidate)
  assert.equal(sample.reference, plan.reference)
  assert.deepEqual(sample.pdfHashes, pdfHashes)
  assert.equal(sample.records.length, 387)
  assert.equal(new Set(sample.records.map((r) => r.id)).size, 387)
  const selected = sample.records.filter((r) => r.status === 'selected')
  assert.equal(selected.length, 375)
  assert.deepEqual(
    plan.groups.slice(0, 3).map((g) => selected.filter((r) => r.group === g).length),
    [155, 72, 148],
  )
  assert.deepEqual(
    sample.records.filter((r) => r.status === 'image').map((r) => r.id),
    plan.needsImage,
  )
  assert.deepEqual(
    ['prior-text', 'length', 'within-seventh'].map(
      (v) => sample.records.filter((r) => r.status === v).length,
    ),
    [6, 1, 1],
  )
  assert.deepEqual(
    sample.records.map((r) => r.id),
    plan.sources.flatMap((s) => Array.from({ length: s.count }, (_, i) => s.id + '-' + (i + 1))),
  )
  for (const [i, s] of plan.sources.entries()) {
    const rows = sample.records.filter((r) => r.section === s.id)
    assert.deepEqual(sample.groups[i], {
      section: s.id,
      total: s.count,
      selected: rows.filter((r) => r.status === 'selected').length,
      sha256: digest(JSON.stringify(rows)),
    })
    for (const [j, row] of rows.entries()) {
      assert.equal(row.group, s.group)
      assert.equal(row.listing, s.url)
      assert.equal(row.owner, s.owner)
      assert.equal(row.position, j + 1)
      assert.equal(new URL(row.url).origin, new URL(s.url).origin)
      assert(!('question' in row))
      assert.match(row.sha256, /^[a-f0-9]{64}$/)
    }
  }
})
test('同じ段落の解答を入れず、別の2問が同じ見出しにあっても切り分ける', () => {
  const html = Array.from(
    { length: 4 },
    (_, i) => `<p class="q1">Q${i + 1}．<br>設問${i}？<br>A${i + 1}．<br>混ぜない</p>`,
  ).join('')
  assert.deepEqual(
    seventhListing('cityY', html).map((r) => r.question),
    ['設問0？', '設問1？', '設問2？', '設問3？'],
  )
  assert.throws(() => seventhListing('cityY', html.replace('A2', 'A3')))
  const contract = '<p>Q1 例示された契約</p><p>Q2「別の例」</p>' + '<p>Q 相談</p>'.repeat(19)
  assert.deepEqual(
    seventhListing('contract', contract)
      .slice(0, 2)
      .map((x) => x.question),
    ['例示された契約', '「別の例」'],
  )
  const road = Array.from({ length: 11 }, (_, i) => 'Ｑ' + (i + 1) + '：相談' + i).join('<br>')
  assert.equal(seventhListing('sanroad', '<h4>' + road + '</h4>').at(-1)!.question, '相談10')
  assert.throws(() => seventhListing('sanroad', '<h4>' + road.replace('Ｑ2', 'Ｑ1') + '</h4>'))
  assert.throws(() => seventhListing('unlisted', ''))
  const pdf = Array.from({ length: 15 }, (_, i) => i + 1 + '   記述' + i + '。\n').join('')
  assert.equal(seventhListing('hyo', pdf)[3].question, '記述3。' + plan.suffix)
  assert.throws(() => verifyPDF('hyo', Buffer.from('%PDF-other')))
  assert.throws(() => verifyPDF('other', Buffer.from('%PDF-other')))
})
test('掲載位置・内部の参照先・過去の近い表現・今回の重複を区別し、本文差替えにも失敗する', () => {
  const url = 'https://example.org/'
  const questions = [
    '住所の変更届を提出したい',
    '離職の際の書類を請求したい',
    '仕事の賃金が8000円でした',
    '月額給与の計算とは',
    '管理人が不在の場合の連絡先',
    '管理人が不在の場合の連絡先',
  ]
  const rows = questions.map((question, i) => ({
    question,
    id: 's-' + i,
    position: i + 1,
    owner: '試験',
    listing: url + 'list',
    url: url + i + '#top',
    section: 's',
    group: 'work' as const,
  }))
  const { records } = sampleSeventh(
    rows,
    [{ url: url + '0?test', question: '仕事の賃金が１００円でした。' }],
    ['月額給与の計算とは？'],
    [url + '1/'],
  )
  assert.deepEqual(
    records.map((r) => r.status),
    ['prior-page', 'reference-page', 'prior-text', 'internal-text', 'selected', 'within-seventh'],
  )
  assert.equal(verifyEntries(rows, records)[0].id, 's-4')
  rows[0].question = '別の設問'
  assert.throws(() => verifyEntries(rows, records))
})
test(
  '原本から第7回と過去6回の除外判断まで再現する',
  { skip: process.env.VERIFY_SEVENTH !== '1' },
  async () => {
    assert.equal((await readSeventh('history')).rows.length, 375)
  },
)
