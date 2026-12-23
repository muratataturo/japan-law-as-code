import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { observe } from '../checks/external/score.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { clarify } from '../src/consult/clarify.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { roadOffices } from '../src/consult/road-infrastructure.ts'
import { officeIssues } from '../src/consult/street-requests.ts'
import { guideRecord, verifyGuide } from '../src/guide-record.ts'
import { parseVolume, volumePath, type VolumeEntry } from '../src/law-volume.ts'

// Development examples. These are not an additional blind sample.
const queries: Record<string, string[]> = {
  office: [
    '近所の生活道路をもっと広げてほしい',
    '住宅地の通学路を拡幅してほしい',
    '市道を改良してもらいたい。手続を教えて',
    '国道の道幅を広げる相談先は？',
    '家の前の道の拡張をどこに相談できますか',
    '市内に生活道路を新しく造ってもらえますか',
    '県道の防護柵を増やしてほしい',
    '見通しが悪い場所にガードレールを設けてほしい',
    '横断防止柵を設置してもらいたい',
    '市道に区画線を引いてください',
    '車道の外側線が薄くなってしまいました',
    '県道のセンターラインが消えた。どこに相談？',
    '街路灯が昼間もついている',
    '自治体の街路灯が夜に点かない',
    '道路照明灯がつきっぱなし',
    '市の街灯が消えている',
    '市道の側溝を整備してほしい',
    '市道での工事の騒音について相談したい',
    '市道の照明が昼間なのに点いている',
    '幅の狭い道路をもう少し広くしてほしい',
    '歩道のガードレールを増設してほしい',
    '住宅地の通学路をもう少し広げてもらえないか',
    '消えかかった車道外側線を再塗装してほしい',
  ],
  signal: [
    '一時停止を新設してほしい',
    '一方通行に変更を要望するには？',
    '進入禁止などの規制をかけてほしい',
    '住宅街を一方通行にしてください',
    '信号機と横断歩道をつけて欲しい',
    '交差点を一時停止にしてほしい',
    '進入禁止の標識をつけてほしい',
    '一時停止線の規制標示を塗り直してほしい',
    '警察に一時停止の標識を付けてほしい',
    '一時停止の標識を設置してもらうにはどこに相談？',
  ],
  damage: [
    '民有地の樹木が通行の支障になっている',
    '枝が車道まで出ており通行が危険です',
    '道路に木が倒れて通れません',
    '台風で木の枝が歩道をふさいでいる',
    '路肩から出た枝が道路の通行を妨げている',
    '民地の立木が通行上支障です',
    '庭木が歩道の通行に支障をきたしています',
  ],
  construction: [
    '新居への出入りのため側溝のふたを付けたい',
    '道路の側溝に鉄板を敷いて車を入れていい？',
    '側溝の蓋がないため車庫に入れません',
    '車の乗り入れで道路上のグレーチングを設置したい',
    '側溝のふたがなく、家に出入りできない',
    '車庫から出るために側溝に蓋をしたい',
  ],
  use: [
    '公道で作業をするにはどんな手続きが必要ですか',
    '市道の上で工事をしたい',
    '道路上で掘削工事をする手続は？',
    '道路で工事や作業をするには？',
    '電線の作業を公道で行いたい。許可は？',
    '路上で補修作業をしたいが何が必要？',
    '作業するために道路を使いたい',
  ],
  clarify: [
    '道路の白線を引き直してほしい',
    '側溝を整備して欲しい',
    '側溝にフタを新設してほしい',
    '白線が薄くなった。直してもらうにはどうすれば？',
    '側溝整備の相談窓口を教えて',
    '側溝の改修手続きについて',
    '交差点の白線が薄いので描き直して',
  ],
  none: [
    '自宅の庭の側溝を作ってほしい',
    '家の排水溝が詰まりました',
    '私道の防護柵を設置してほしい',
    '野球場の白線が薄くなったので塗り直して',
    '私有地で側溝を整備していいですか',
    '駐車場の区画線を引いてほしい',
    '自治会に防犯灯の新設を要望したい',
    '農業用水路の側溝のふたを付け替えてほしい',
    'ガードレールの設置費用の見積を依頼したい',
    '模型の高速道路にミラーを付けてほしい',
    '自転車で一時停止してほしい',
    '一方通行を違反したらどうなる？',
    '停車中の車に一時停止してもらいたい',
    '一時停止を守って欲しい',
    '規制をしてほしくない',
    '進入禁止の意味を知りたい',
    '隣の家の枝が庭に張り出している。勝手に切っていい？',
    '倒木はなく通行に支障はありません',
    '道路の工事現場の求人に申請したい',
    '道路で工事の作業員の給料はいくら？',
    '市道で作業をしている会社を見かけた',
    '市道の工事を受注するには？',
    '道路で作業中にけがをした',
    '校庭の白線を引いてほしい',
    '生活道路の新設を取りやめてほしい',
    '市道拡幅に伴う土地買収の補償を相談したい',
    '一方通行の規制に反対したい',
    'ガードレールの設置は不要です',
    '枝が伸びているけど車の通行に問題はない',
    '私道の側溝の蓋に関する相談です',
    '街灯の新設に反対したい',
    '市道の防護柵の設置に反対したい',
    'センターラインを越えてはいけないのはいつ？',
    '歩道の拡幅による立退料の手続は？',
    '車庫の中を広くしたい',
    '料金所に日よけを設置してほしい',
    '歩道での工事をやめてほしい',
    '道路での工事の作業員の募集要項を調べたい',
  ],
  crossing: ['横断歩道を見つけたら一時停止してほしい'],
  info: ['道路工事で通行止めだが、解除予定は？'],
}
const ids = (q: string) =>
  guidesFor(q)
    .map((x) => x.id)
    .sort()
const expected = (k: string) => (['none', 'clarify'].includes(k) ? [] : ['road-' + k])
test('工事の許可、出入口の承認、警察への要望、道路管理者への依頼、異状通報を100文の3表記で分ける', () => {
  assert.equal(new Set(Object.values(queries).flat()).size, 100)
  for (const [key, qs] of Object.entries(queries))
    for (const raw of qs)
      for (const q of [raw, '　' + raw.replace('？', '?') + '　', raw.replace('道路', '道 路')]) {
        assert.deepEqual(ids(q), expected(key), q)
        const { selected } = observe(q)
        assert.deepEqual(selected, [], q)
        if (key === 'clarify') {
          const prompt = clarify(q)
          assert.equal(prompt?.subject, 'road')
          const targets = raw.includes('白線')
            ? ['road-office', 'road-signal', 'road-signal']
            : ['road-office', 'road-construction', 'road-maintenance']
          assert.equal(prompt!.options.length, targets.length)
          for (const [i, opt] of prompt!.options.entries()) {
            assert.deepEqual(ids(opt.question), [targets[i]], opt.question)
            assert.deepEqual(observe(opt.question).selected, [], opt.question)
            assert(!clarify(opt.question), opt.question)
          }
        }
      }
})
test('同じ一文で道路の整備・交通規制、占用・使用を聞かれたら両方を選ぶ。運転上の義務とは混同しない', () => {
  for (const q of [
    '生活道路の拡幅と信号機の設置をお願いしたい',
    '市道の区画線と横断歩道を引き直してほしい',
    '家の前の道を広げてほしい。横断歩道も設置して',
  ]) {
    assert.deepEqual(ids(q), ['road-office', 'road-signal'], q)
    assert.deepEqual(observe(q).selected, [], q)
  }
  assert.deepEqual(ids('道路上で工事をする手続と道路占用許可の違いは？'), ['road-occupation', 'road-use'])
  for (const q of [
    '普通自転車で歩道を通行できるのはどんな場合ですか',
    '自転車で歩道を通ってもよいのはどういうとき？',
    '自転車が歩道を走れるのはどのようなとき？',
  ]) {
    assert.deepEqual(observe(q).selected, ['sidewalk'])
    assert.deepEqual(ids(q), [])
  }
  for (const [q, rule] of [
    ['赤信号で一時停止したい', 'lightphase'],
    ['道路の工事中に作業員が休憩を取れなかった', 'break'],
    ['止まれの標識の手前で停止する位置は？', 'stopline'],
  ]) {
    assert.deepEqual(observe(q).selected, [rule], q)
    assert.deepEqual(ids(q), [], q)
  }
})
test('明示した別件の切り分けで道路種別・工事手続・行政連絡をほかの質問から補わない', () => {
  const cases = Object.entries(queries).flatMap(([k, qs]) =>
    k === 'none' ? [] : qs.slice(0, 2).map((q) => [k, q]),
  )
  let n = 0
  for (const [l, a] of cases)
    for (const [r, b] of cases) {
      if (a === b) continue
      const q = a + '。別件で、' + b + '。'
      const parts = readRequests(q)
      assert.deepEqual(
        parts.map((x) => ids(x.question)),
        [expected(l), expected(r)],
        q,
      )
      for (const [i, part] of parts.entries()) {
        assert.equal(part.initial.kind, 'choose', q)
        if ([l, r][i] === 'clarify') assert(clarify(part.question), q)
      }
      n++
    }
  assert.equal(n, cases.length * (cases.length - 1))
  const parts = readRequests('生活道路を新設してほしい。別件で、年収5000万円の税金を教えて')
  assert.equal(parts.length, 2)
  assert.deepEqual(
    parts.map((p) => ids(p.question)),
    [['road-office'], []],
  )
  assert.deepEqual(observe(parts[1].question).selected, ['salary'])
})
test('道路4種と目的5種の組合せを復元し、本文や選択先・引用のすり替えを検知する', async () => {
  const cache = new Map<string, ReturnType<typeof parseVolume>>()
  async function read(v: VolumeEntry) {
    if (!cache.has(v.sha256)) cache.set(v.sha256, parseVolume(readFileSync(volumePath(v), 'utf8')))
    return cache.get(v.sha256)!
  }
  for (const [road, type] of roadOffices.entries())
    for (const [issue, reason] of officeIssues.entries()) {
      const record = await guideRecord('road-office', read, undefined, { road, issue })
      assert.equal(record.office?.category, type.label)
      assert.equal(record.office?.purpose, reason.label)
      assert.equal(record.office?.detail, reason.detail)
      assert.equal(record.office?.contact, type.detail)
      assert.equal(record.references.length, 5)
      for (const text of [reason.detail, type.detail]) assert(record.guidance.answer.includes(text))
      assert(await verifyGuide(record, read))
      for (const office of [
        { ...record.office, road: (road + 1) % 4 },
        { ...record.office, issue: 5 },
        { ...record.office, issue: 1.5 },
        { ...record.office, road: -1 },
        { ...record.office, contact: '別部署' },
        { ...record.office, url: 'https://example.com' },
        null,
        undefined,
      ])
        assert(!(await verifyGuide({ ...record, office }, read)))
      assert(!(await verifyGuide({ ...record, references: record.references.slice(1) }, read)))
    }
  const other = await guideRecord('road-use', read)
  assert(!(await verifyGuide({ ...other, office: { road: 0, issue: 0 } }, read)))
  await assert.rejects(guideRecord('road-use', read, undefined, { road: 0, issue: 0 }))
  await assert.rejects(guideRecord('road-office', read, undefined, { road: 4, issue: 0 }))
})
test('市道・国道や目的が併記された場合に一方を勝手に確定しない', () => {
  for (const [q, road, issue] of [
    ['市道を拡幅して欲しい', 3, 1],
    ['県道の防護柵を新設して欲しい', 2, 2],
    ['国道の区画線を引き直してほしい', 1, 3],
    ['市道の照明が昼間も点いています', 3, 4],
    ['市道の防護柵と県道の拡幅を要望したい', 0, 0],
  ] as const) {
    const g = guidesFor(q).find((x) => x.id === 'road-office')
    assert(g, q)
    assert.deepEqual([g.initialOffice, g.initialIssue], [road, issue], q)
  }
})
