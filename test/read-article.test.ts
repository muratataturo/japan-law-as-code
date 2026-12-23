import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { execFileSync, spawnSync } from 'node:child_process'
import { sharedAliases } from '../src/law-aliases.ts'
import { parseCatalog } from '../src/catalog.ts'
import {
  volumes,
  articleIntent,
  lawNames,
  resolveLaw,
  lookupArticle,
  lawOrigin,
} from '../src/consult/articles.ts'
import { begin } from '../src/consult/plan/index.ts'
import { parseVolume, volumePath, volumeCounts, type VolumeEntry } from '../src/law-volume.ts'
import { selectArticle, articleRecord, verifyArticle } from '../src/article-record.ts'
import { textMatcher, searchVolumes, textPath } from '../src/article-search.ts'
import { checkVolume } from '../web/volume-loader.ts'
import manifest from '../data/articles.lock.json' with { type: 'json' }
import { asOf } from '../src/source.ts'

const names = lawNames(parseCatalog(readFileSync('data/catalog.jsonl', 'utf8')))
const all = volumes.map((v) => [v, parseVolume(readFileSync(volumePath(v), 'utf8'))] as const)
const byKey = new Map(all.map(([v, a]) => [v.key, a]))
const rows = (v: VolumeEntry) => byKey.get(v.key)!
const law = (key: string) => volumes.find((x) => x.key === key)!
const one = (text: string) => {
  const intent = articleIntent(text)
  assert.ok(intent?.lookup, text)
  assert.equal(intent.unsupported, false, text)
  assert.equal(intent.revision, false, text)
  assert.equal(intent.requests.length, 1, text)
  return intent.requests[0]
}
const formal = (num: string) =>
  '第' +
  num
    .split('_')
    .map((x, i) => x + (i ? '' : '条'))
    .join('の')

test('全法令の本則を法令名・条・項で再取得し、整形本文を比較する', () => {
  assert.equal(manifest.asOf, asOf)
  const tallies = { laws: 0, articles: 0, paragraphs: 0, ranges: 0, withLayout: 0 }
  for (const [v, articles] of all) {
    tallies.laws++
    const counts = volumeCounts(articles)
    for (const k of ['articles', 'paragraphs', 'ranges', 'withLayout'] as const) {
      assert.equal(counts[k], v[k])
      tallies[k] += counts[k]
    }
    for (const a of articles) {
      const title = a.num.includes(':') ? formal(a.num.split(':')[0]) : a.title
      const full = v.title + title
      const q = one(full)
      assert.deepEqual(
        resolveLaw(q, names).map((x) => x.id),
        [v.id],
        full,
      )
      assert.equal(lookupArticle(q, articles), a, full)
      for (let i = 0; i < a.paragraphs.length; i++) {
        const query =
          v.title + (a.num === 'body' ? '本則' : formal(a.num.split(':')[0])) + '第' + (i + 1) + '項'
        const r = one(query)
        assert.equal(r.paragraph, i + 1, query)
        assert.deepEqual(
          resolveLaw(r, names).map((x) => x.id),
          [v.id],
          query,
        )
        const item = selectArticle(r, articles)
        assert.equal(item?.article, a, query)
        assert.deepEqual(item?.paragraphs, [{ number: i + 1, ...a.paragraphs[i] }], query)
      }
    }
  }
  assert.deepEqual(tallies, manifest.totals)
})
test('全角・漢数字・略称・枝番号・号を混同せず、複数法令の指定と省略を扱う', () => {
  const samples = [
    ['憲法 第九条 第二項', 'constitution', '9', 2],
    ['労基法の第３４条１項を見せて', 'labor', '34', 1],
    ['労基法第34条の第1項', 'labor', '34', 1],
    ['労働基準法 第三十四条 第一項', 'labor', '34', 1],
    ['まず「国保法」第1条を確認したい', 'nationalHealth', '1', undefined],
    ['道交法第71条の3の第3項', 'traffic', '71_3', 3],
    ['道路交通法第七十一条の三第三項', 'traffic', '71_3', 3],
    ['道交法第71条の３の３項', 'traffic', '71_3', 3],
    ['刑法199条', 'penal', '199', undefined],
    ['特定商取引法26条10項', 'sale', '26', 10],
    ['二十歳未満ノ者ノ喫煙ノ禁止ニ関スル法律第一条', 'smoking', '1', undefined],
    ['年齢計算ニ関スル法律の本則第２項', 'age', 'body', 2],
    [
      '労働基準法第三十七条第一項の時間外及び休日の割増賃金に係る率の最低限度を定める政令 本則第1項',
      'premium',
      'body',
      1,
    ],
  ] as const
  for (const [text, k, num, p] of samples) {
    const q = one(text)
    assert.equal(q.num, num)
    assert.equal(q.paragraph, p)
    assert.deepEqual(
      resolveLaw(q, names).map((x) => x.volume?.key),
      [k],
      text,
    )
    assert.ok(selectArticle(q, rows(law(k))), text)
    assert.equal(begin(text).kind, 'choose', text)
  }
  for (const text of ['民法709条と710条の本文', '民法第七百九条及び第七百十条', '民法709条、同法710条']) {
    const pair = articleIntent(text)!
    assert.equal(pair.lookup, true)
    assert.equal(pair.unsupported, false)
    assert.deepEqual(
      pair.requests.map((q) => [resolveLaw(q, names)[0]?.volume?.key, q.num]),
      [
        ['civil', '709'],
        ['civil', '710'],
      ],
    )
  }
  assert.deepEqual(
    articleIntent('民法第1条と刑法第1条、労基法34条')?.requests.map(
      (q) => resolveLaw(q, names)[0]?.volume?.key,
    ),
    ['civil', 'penal', 'labor'],
  )
  assert.equal(one('道交法第71条の第1号').item, 1)
  assert.equal(one('労基法第37条第1項第1号').paragraph, 1)
})
test('削除の範囲は同じ段の番号に限り、存在しない枝番号を補わない', () => {
  for (const [, articles] of all)
    for (const a of articles.filter((x) => x.num.includes(':'))) {
      const [low, high] = a.num.split(':')
      assert.equal(a.paragraphs[0].text, '削除')
      for (const n of [low, high]) assert.equal(lookupArticle(one(formal(n)), articles), a)
    }
  for (const [k, n, hit] of [
    ['civil', '39', '38:84'],
    ['civil', '39_2', undefined],
    ['special', '57_2', '57:57_3'],
    ['special', '57_1', undefined],
    ['special', '67_10', '67_9:67_11'],
  ] as const)
    assert.equal(lookupArticle(one(formal(n)), rows(law(k)))?.num, hit)
})
test('範囲指定、誤番号、附則、過去版、未収録法、曖昧な短縮で別の条文や判定を開かない', () => {
  for (const text of [
    '民法第0条',
    '労基法34条の0',
    '労基法34条第0項',
    '労基法-34条',
    '民法第十十条',
    '民法第709条から第710条',
    '民法第十条〜第十二条',
    '民法第1条第1項と第2項',
    '刑法1条、2条、3条、4条、5条、6条、7条',
    '民法709条-2',
    '労基法０３４条',
    '民法第1条第0号',
    '第2条〇項',
  ]) {
    assert.equal(articleIntent(text)?.unsupported, true, text)
    assert.equal(begin(text).kind, 'choose', text)
  }
  for (const text of [
    '旧民法第1条',
    '平成25年の労基法34条',
    '改正前の刑法199条',
    '2030年時点の道交法71条',
    '労基法の改正前の34条で何分？',
  ])
    assert.equal(articleIntent(text)?.revision, true, text)
  for (const text of [
    '存在しない民法709条',
    '架空労働基準法第34条',
    '架空労基法34条、8時間で休憩何分？',
    '第34条',
    '架空健康保険法第1条',
  ]) {
    assert.deepEqual(resolveLaw(one(text), names), [], text)
    assert.equal(begin(text).kind, 'choose', text)
  }
  assert.equal(selectArticle(one('民法709条第5項'), rows(law('civil'))), undefined)
  assert.equal(selectArticle(one('民法999999条'), rows(law('civil'))), undefined)
  const appendix = one('不動産登記法附則（令和3年法律第24号）第5条第7項')
  assert.equal(appendix.appendix, true)
  assert.equal(selectArticle(appendix, rows(law('property'))), undefined)
  assert.equal(resolveLaw(one('著作権法第1条'), names)[0].volume?.key, 'copyright')
  const catalogOnly = resolveLaw(one('森林法第1条'), names)
  assert.equal(catalogOnly[0].title, '森林法')
  assert.equal(catalogOnly[0].volume, undefined)
  assert.match(lawOrigin(catalogOnly[0]), /^https:\/\/laws\.e-gov\.go\.jp\/law\//)
  assert.equal(articleIntent('労基法34条で実働8時間の休憩何分？')?.lookup, false)
  assert.equal(one('労基法第99999条の最低基準は？').num, '99999')
  assert.equal(one('労基法第34条999項で休憩何分？').paragraph, 999)
  assert.equal(articleIntent('憲法59条の3分の2を計算して')?.requests[0].num, '59')
  assert.equal(articleIntent('刑法41条の年齢の境目は')?.lookup, false)
  assert.equal(begin('労基法34条で実働8時間の休憩何分？').kind, 'dialog')
  for (const t of [
    '2条件の確認',
    '第1条約',
    '第2条例',
    '民法第1条' + 'あ'.repeat(300),
    '8時間勤務で休憩何分？',
  ])
    assert.equal(articleIntent(t), undefined)
})

test('参照記録には質問文を含めず、出典・版・番号・本文・余分な情報の変化を検出する', async () => {
  const read = async (v: VolumeEntry) => rows(v)
  const v = law('traffic')
  const q = one('道交法71条の3第3項の本文を確認する個人的な相談')
  const record = articleRecord(v, q, selectArticle(q, rows(v))!)
  assert.doesNotMatch(JSON.stringify(record), /個人的な相談|prefix|question/)
  assert.equal(await verifyArticle(record, read), true)
  assert.equal(await verifyArticle(Object.fromEntries(Object.entries(record).reverse()), read), true)
  for (const key of Object.keys(record)) {
    const changed = { ...record, [key]: ['変更'] }
    assert.equal(await verifyArticle(changed, read), false, key)
  }
  const bad = {
    ...record,
    paragraphs: [{ ...record.paragraphs[0], text: record.paragraphs[0].text.slice(1) }],
  }
  for (const changed of [
    bad,
    { ...record, url: 'https://example.org/' },
    { ...record, added: true },
    { ...record, requestedArticle: '00071_3' },
    { ...record, requestedParagraph: 1 },
    null,
    '',
    [],
  ])
    assert.equal(await verifyArticle(changed, read), false)
  const args = ['scripts/read-article.ts', '-']
  assert.match(
    execFileSync(process.execPath, args, { input: JSON.stringify(record), encoding: 'utf8' }),
    /すべて一致/,
  )
  assert.notEqual(spawnSync(process.execPath, args, { input: JSON.stringify(bad) }).status, 0)
})
test('ブラウザー用の本文検証は1バイトの差、末尾の欠落、件数違いを見逃さない', async () => {
  const v = law('constitution')
  const data = new Uint8Array(readFileSync(volumePath(v)))
  assert.deepEqual(await checkVolume(data.buffer, v), rows(v))
  await assert.rejects(checkVolume(data.buffer, { ...v, paragraphs: v.paragraphs + 1 }), /収録数/)
  await assert.rejects(checkVolume(data.buffer.slice(0, -1), v), /長さ/)
  data[7] ^= 1
  await assert.rejects(checkVolume(data.buffer, v), /照合/)
  for (const key of ['../civil', 'a/../b', '123', 'foo.json']) assert.throws(() => volumePath({ key }))
  const raw = JSON.stringify(rows(v)[0]) + '\n'
  for (const q of [raw.trim(), raw + raw, '{}\n', JSON.stringify({ ...rows(v)[0], paragraphs: [] }) + '\n'])
    assert.throws(() => parseVolume(q))
})
test('条番号や複数語で本文を引き、法令・号・項の混同と他ファイルへの依存を避ける', async () => {
  const lookup = (t: string) => all.flatMap(([v, articles]) => textMatcher(t)(v, articles)).map(textPath)
  for (const q of ['民法709条', '民法 第七百九条', '民法第７０９条'])
    assert.deepEqual(lookup(q), ['#laws/text/civil/709'])
  assert.deepEqual(lookup('労基法34条1項'), ['#laws/text/labor/34/1'])
  assert.deepEqual(lookup('道交法第七十一条の三第三項'), ['#laws/text/traffic/71_3/3'])
  assert.deepEqual(lookup('民法第39条'), ['#laws/text/civil/39'])
  assert.deepEqual(lookup('旧民法第1条'), [])
  assert.deepEqual(lookup('架空の法律第709条'), [])
  const civil = law('civil')
  assert.deepEqual(textMatcher('７０９')(civil, rows(civil)).map(textPath), ['#laws/text/civil/709'])
  assert.equal(textMatcher('')(civil, rows(civil)).length, civil.articles)
  assert.ok(lookup('過失　権利　利益').includes('#laws/text/civil/709'))
  assert.ok(lookup('道交法 横断歩道').some((x) => x.startsWith('#laws/text/traffic/')))
  const input = volumes.slice(0, 7)
  const progress: number[] = []
  const result = await searchVolumes(
    '',
    input,
    async (v) => {
      if (v === civil) throw Error('missing')
      return rows(v)
    },
    (n) => progress.push(n),
    () => true,
  )
  assert.deepEqual(progress, [1, 2, 3, 4, 5, 6, 7])
  assert.deepEqual(result.failed, [civil])
  assert.deepEqual(
    [...new Set(result.hits.map((h) => h.key))],
    input.filter((v) => v !== civil).map((v) => v.key),
  )
  let read = 0
  await searchVolumes(
    '休憩',
    volumes,
    async (v) => {
      read++
      return rows(v)
    },
    () => assert.fail(),
    () => false,
  )
  assert.equal(read, 0)
})

test('条文参照専用の法令も正式名と略称で特定し、適用を個別判定しない', () => {
  for (const [text, key, num] of [
    ['金融商品取引法第二条に規定する定義に関する内閣府令第1条', 'marketTerms', '1'],
    ['金商法定義府令第一条', 'marketTerms', '1'],
    ['金商法166条の要件を教えて', 'market', '166'],
    ['金商法施行令第1条', 'marketOrder', '1'],
    ['薬機法第66条の広告は違法ですか', 'medicines', '66'],
    ['薬機法施行規則第一条', 'medicinesOrder', '1'],
  ]) {
    const q = one(text)
    assert.equal(q.num, num, text)
    assert.deepEqual(
      resolveLaw(q, names).map((r) => r.volume?.key),
      [key],
      text,
    )
    assert.equal(begin(text).kind, 'choose', text)
  }
  const combined = articleIntent('金融商品取引法第二条に規定する定義に関する内閣府令第1条と金商法第2条')
  assert.deepEqual(
    combined?.requests.map((q) => [resolveLaw(q, names)[0].volume?.key, q.num]),
    [
      ['marketTerms', '1'],
      ['market', '2'],
    ],
  )
})

test('全文の一部しか読めないときも、複数の現行法に対応する略称を1法令に限定しない', () => {
  const ambiguous = [...names].filter(([, a]) => a.length > 1 && a.some((x) => x.volume)).map(([k]) => k)
  assert.deepEqual(new Set(ambiguous), sharedAliases)
  const offline = lawNames([])
  for (const name of ambiguous) {
    const q = one(name + '第1条')
    assert.ok(resolveLaw(q, names).length > 1)
    assert.equal(resolveLaw(q, offline).length, 0)
  }
})
test('役所の略称・通称・省令名を同法の参照や法令名中の委任条項と混同しない', () => {
  for (const [input, key, num] of [
    ['道路法第32条', 'roadlaw', '32'],
    ['道路交通法77条', 'traffic', '77'],
    ['家事事件手続法第244条', 'familyProcedure', '244'],
    ['法定養育費省令第２条', 'childSupport', '2'],
    ['標識令1条', 'roadSign', '1'],
    ['車庫法の第三条', 'storage', '3'],
    ['フリーランス新法第3条', 'freeWork', '3'],
    ['ＤＶ防止法第1条', 'domestic', '1'],
    ['著作権法30条', 'copyright', '30'],
    ['個情法第２７条', 'privacy', '27'],
    ['労災保険法第7条', 'workAccident', '7'],
    ['地方税法第294条', 'localTax', '294'],
    ['刑訴法第1条', 'criminalProcedure', '1'],
    ['特許法第48条の3', 'patent', '48_3'],
    ['国賠法第2条', 'stateDamage', '2'],
  ]) {
    const hit = one(input)
    assert.deepEqual(
      resolveLaw(hit, names).map((v) => v.volume?.key),
      [key],
      input,
    )
    assert.equal(selectArticle(hit, rows(law(key)))?.article.num, num, input)
  }
  const question = law('childSupport').title + '第2条と民法第766条の3、同法第308条の2'
  assert.deepEqual(
    articleIntent(question)?.requests.map((q) => [resolveLaw(q, names)[0].volume?.key, q.num]),
    [
      ['childSupport', '2'],
      ['civil', '766_3'],
      ['civil', '308_2'],
    ],
  )
})

test('宅建業法と同施行規則の略称を分け、預り金返還の規定まで検索する', () => {
  const q = one('宅建業法施行規則第16条の11第1項を表示')
  const v = law('realtorRules')
  assert.deepEqual(
    resolveLaw(q, names).map((x) => x.id),
    [v.id],
  )
  const found = lookupArticle(q, rows(v))
  assert.equal(found?.num, '16_11')
  assert.match(JSON.stringify(found?.paragraphs), /預り金を返還することを拒む/)
  const a = one('宅建業法第47条の2第3項を表示')
  assert.deepEqual(
    resolveLaw(a, names).map((x) => x.id),
    [law('realtor').id],
  )
})
