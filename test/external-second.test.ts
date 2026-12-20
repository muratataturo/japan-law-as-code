import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { digest } from '../checks/external/sampling.ts'
import { pageItems, secondSections, secondSources } from '../checks/external/second.ts'
import { readSecond } from '../scripts/read-second.ts'
import plan from '../checks/external/second-plan.json' with { type: 'json' }
import manifest from '../checks/external/second.json' with { type: 'json' }
import split from '../checks/external/split.json' with { type: 'json' }

test('再測定済みの集合を増やさず、予備・労働・自転車の3群を採点前に分ける', () => {
  assert.equal(plan.candidate, 'a58e3c19cb53ddd542c77d6307eed693cb38bbcd')
  assert.equal(plan.baseline, '1c22e7ef8bfeb25942ff86de1d192257ed53accb')
  assert.deepEqual(secondSections, plan.sections)
  assert.deepEqual(
    manifest.groups.map((g) => g.section),
    secondSections,
  )
  assert.deepEqual(
    manifest.groups.map((g) => g.size),
    [491, 77, 20],
  )
  assert.equal(
    manifest.groups[0].size,
    split.manifest.filter((x) => x.split === 'reserve').reduce((n, x) => n + x.selected, 0),
  )
  assert.equal(
    digest(readFileSync('checks/external/second.json')),
    'cec7c67777ff760b24008313b18d4e51be63dab7025f9ad93d15c41593b55cf7',
  )
  assert.equal(new Set(secondSources.map((s) => s.url)).size, 12)
  assert.deepEqual(
    manifest.files.map((x) => x.key),
    secondSources.map((x) => x.key),
  )
  for (const [i, file] of manifest.files.entries()) {
    assert.match(file.sha256, /^[0-9a-f]{64}$/)
    assert.equal(file.selected + file.similar + file.priorPage, secondSources[i].size)
    assert.match(
      secondSources[i].url,
      /^https:\/\/(?:jsite\.mhlw\.go\.jp|www\.check-roudou\.mhlw\.go\.jp|www\.police\.pref\.chiba\.jp|www\.npa\.go\.jp)\//,
    )
  }
  for (const section of ['bicycle', 'work'])
    assert.equal(
      manifest.files.reduce((n, x, i) => n + (secondSources[i].section === section ? x.selected : 0), 0),
      manifest.groups.find((g) => g.section === section)?.size,
    )
  for (const f of ['second.ts', 'sampling.ts', 'focus.ts', 'municipal.ts']) {
    const code = readFileSync('checks/external/' + f, 'utf8')
    assert.doesNotMatch(code, /from ['"][^'"]*(?:src\/|guide|[.]\/score|label)/)
  }
})
test('公的ページの指定列だけを読み、回答・ナビゲーション・コメントを除く。形式や件数の変更を拒む', () => {
  const cases = [
    ['labour', '<a href="/qa/roudousya/koyou/q4.html" class="new">試験用の質問</a>'],
    ['work3', '<tr><td>試験用<br />の質問</td><td><a href="/x/q_and_a3_r.html">回答</a></td></tr>'],
    ['bike', '<label for="cp_tabfour024">試験用の質問</label><div>回答</div>'],
    ['chiba', '<div id="123_ac_2" class="accordion_header"><span>Q</span><p>試験用の質問</p></div>'],
  ]
  for (const [key, html] of cases) {
    const page = { ...secondSources.find((p) => p.key === key)!, size: 1 }
    const items = pageItems(page, '<p>回答</p><!--' + html + '-->' + html + '<p>その他</p>')
    assert.equal(items.length, 1)
    assert.equal(items[0].question, '試験用の質問')
    assert.equal(items[0].id, key + '-1')
    assert.throws(() => pageItems(page, html + html))
    assert.throws(() => pageItems(page, html.replace('試験', '<img>')))
    assert.throws(() => pageItems(page, html.replace('試験', '問'.repeat(301))))
    assert.throws(() => pageItems(page, '<a href="https://example.org">質問</a>'))
  }
})
test(
  '原本がある場合は588問の全項目を指紋と照合し、回答や判断結果を見本に含めない',
  { skip: process.env.VERIFY_SECOND !== '1' },
  () => {
    const { rows } = readSecond()
    assert.equal(rows.length, 588)
    assert.equal(new Set(rows.map((x) => x.id)).size, rows.length)
    for (const r of rows) {
      assert.deepEqual(Object.keys(r).sort(), ['group', 'id', 'owner', 'question', 'section', 'url'])
      assert.ok(r.question.length > 0 && r.question.length <= 300)
    }
  },
)
