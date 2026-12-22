import assert from 'node:assert/strict'
import test from 'node:test'
import { travelRules } from '../src/rules/travel.ts'
import { travelIds, travelRequests } from '../src/router/travel.ts'
import { roadFacts } from '../src/consult/road.ts'
import { mayLeaveUnconfirmed } from '../src/consult/prompts.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { readReply } from '../src/consult/reply.ts'
import { travelReplies } from '../src/consult/travel-inputs.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { observe } from '../checks/external/score.ts'
import { decide, getRule } from '../src/registry.ts'
import { single } from '../checks/questions.ts'
import { overview, showPrinciple } from '../src/consult/plan/overview.ts'
import { confirmedInputs } from '../src/consult/plan/record.ts'
import { begin, focusTopic, isComplete, acknowledgeReview } from '../src/consult/plan/index.ts'

// Phrases added during implementation. These do not measure unseen accuracy.
const informal: Record<string, string[]> = {
  lightphase: [
    '赤点滅は一時停止ですか',
    '自転車で車道を直進するとき、赤の点滅はどうする？',
    '赤信号で自動車は進めますか？',
    '黄信号になったけど近すぎて安全に止まれない車は直進できる？',
    '歩行者用の信号が青く点滅し始めた。これから渡って良い？',
    '信号が黄色くチカチカしてたら進んでいい？',
    '黄の点滅はどんな意味ですか',
    '車は赤でも直進の青矢印が出ていたら進める？',
    '歩行者信号が赤で歩いて渡れますか？',
    '車で直進するとき赤の点滅信号と黄色点滅の違いは？',
    '黄色い信号って止まらなきゃいけない？',
    '車で信号が青、直進していい？',
    '信号機が赤で点滅していても自転車は通ってもよい？',
  ],
  speedlimit: [
    '普通車で高速を走る時の制限速度は何キロ？',
    '生活道路って30キロ制限ですか？',
    'センターラインのない道路は何キロで走れる？',
    '住宅街の細い道は時速30kmまで？',
    '一般道で速度標識がないと何キロまで出せる？',
    '高速道路の法定最高速度は100？',
    '片側一車線の道路を普通車で走るとき最高速度は？',
    '自動車専用道路における法定速度を教えて',
    '住宅地で速度制限標識に40とある。30キロが上限？',
    '制限速度が書かれていない道を車で走るとき何キロまで大丈夫ですか',
    '普通乗用車、最高速度の標識は時速50キロです、制限速度は？',
    '60キロの標識がある生活道路の最高速度は？',
    '住宅街を車で走る場合は制限何キロですか？',
  ],
  seatbelt: [
    '後部座席でもシートベルトする必要ある？',
    '一般道は後ろもシートベルトいる？',
    'タクシーの後ろの席でもベルト締めるの？',
    '運転席でシートベルトしないでバックしていい？',
    '妊婦さんはシートベルト着けないで良い？',
    '助手席はシートベルトをしないとだめですか',
    '車の後部座席はシートベルトしなくていいの？',
    '後部座席もベルト着用義務？',
    'シートベルトの着用義務に例外はある？',
    'シートベルトって運転手だけでいいんだっけ',
    '同乗者にシートベルトをさせる義務は誰？',
    '病気でシートベルトを締められないのですが',
  ],
  drivephone: [
    '自転車でスマホを見ながら走ってよい？',
    '車の運転中に携帯を使ったら違反？',
    '自転車で走行中にホルダーに固定したスマホの画面を注視していい？',
    '自転車で走りながら動画をスマホで見るのは違反？',
    '車で走りながらスマホを手に持って通話できる？',
    '信号待ちにスマホを操作するのは違反？',
    '救急のために運転中に携帯で電話できる？',
    '車を運転中、ハンズフリー通話は違反になる？',
    '車の運転中にスマホをチラ見、何秒ならいいの？',
    '自転車のながらスマホは禁止ですか',
    '自動車運転中に携帯電話を手で持っただけでもダメですか',
    '自転車を運転しながらカーナビを注視してもいい？',
    '走行中にスマホの電源をつけるのは違法？',
  ],
  drivealcohol: [
    '飲酒運転って少量でもダメ？',
    '飲酒後は何時間あければ車の運転ができますか',
    '昨晩お酒を飲みました。翌朝の運転は大丈夫？',
    'お酒を飲んで自転車で帰っちゃだめ？',
    '飲酒した人に自分の車を貸したらだめ？',
    'お酒を飲んだ人に運転してもらうのも禁止？',
    '飲酒運転の車に同乗すると違反？',
    '自転車は飲酒してもいいの？',
    'ビールを1口だけなら車を運転できる？',
    '運転する人にお酒を勧めてはいけない？',
    '酔っていなくても酒気帯びで運転するのは違法？',
    '飲んだら乗るなって自転車も？',
    '車で来た客にお酒を出していいですか？',
  ],
  hardbrake: [
    '車で急ブレーキかけると違反？',
    '子どもが飛び出した。急ブレーキをかけてもよい？',
    '急停止しなくても車を急減速するのは禁止？',
    '後ろの車を驚かせるために急ブレーキを踏むのはダメ？',
    '歩行者を避けるためやむを得ず急ブレーキを踏んだら？',
    '車で危険を防ぐためやむを得ず急減速したら違反になる？',
    '前の車が急に止まった時の急ブレーキは許される？',
    '急ブレーキって禁止されてる？',
  ],
  sidebyside: [
    '自転車は2台横に並んで走っていい？',
    '普通自転車を2台並べて走っていい？',
    '自転車の並走は交通違反ですか？',
    '並進可の標識があれば自転車が3台で並進できる？',
    '自転車は横に並んで走行してもいいですか',
    'ロードバイクで並んで走ってもよい？',
    'チャリで友達と横並びで走れる？',
    '自転車の並進が許される条件は？',
    '自転車は何台まで横に並べる？',
    '普通自転車2台で並進可の指定なし。並走してよい？',
    '自転車2列で走るのはありですか',
    '自転車の二台並びはできますか',
  ],
}
const others = [
  '普通乗用車で高速道路を走るときの最低速度は？',
  '自転車で公道を走るときの制限速度は？',
  '高速道路で二輪車に認められる最高速度は？',
  'この幹線道路で制限速度を変更してほしい',
  '一般道路での法定速度の変更はいつから？',
  'この道路のオービスや取り締まりはどこ？',
  'アメリカの高速道路の最高速度は？',
  '営業車で標識を見落とした。速度超過の反則金は？',
  '自転車のタイヤの最高速度を知りたい',
  'センターラインの塗装工事をどこに依頼？',
  '道路で追い越したら何キロ走れますか？',
  '中央線の電車に乗るときは最高速度何キロ？',
  '自転車で走行中のボトルについての質問です',
  '国道を30キロ走ったガソリン代は？',
  '自動車で何キロまで通勤手当が非課税になりますか？',
  '歩行者用の青信号が短いので延長して',
  '赤信号で左折していい？',
  '青信号の待ち時間はどれくらい？',
  '赤点滅で車が止まらなかった場合の過失割合は？',
  '赤信号の直前でヘルメットの着用義務は？',
  '歩行者の信号を右折して横断したらどうなる？',
  '歩行者信号が青点滅で横断途中。戻るべき？',
  '青信号はなぜ緑に見える？',
  '信号待ちでスマホを盗まれたらどうする？',
  '運転免許証の携帯義務を確認したい',
  '運転中に携帯電話の使用が制限されたが無線機ならよい？',
  '自転車でスマホを充電するのは大丈夫？',
  '新幹線の車内で通話してもいいですか',
  '自動車の助手席でスマホを使ってもいい？',
  '車のカーナビの買い替えを相談したい',
  '自転車で通勤。職場ではスマホを使用してもいいか',
  '原付で走行中のながらスマホの違反点数を教えて',
  '営業車で走りながらハンズフリーは違反になる？',
  '歩きスマホをしている歩行者の違反は？',
  '車を借りたがシートベルトの警告音を止める方法は？',
  'バスでシートベルトを締める理由は？',
  '助手席のシートベルトが壊れたらどこで修理？',
  '車の後部座席のベルトの価格を教えて',
  '妊娠中にシートベルトの締め方を知りたい',
  '車を運転する人の薬を飲んだらどうなる？',
  '飲酒運転の行政処分を知りたい',
  '酒気帯び運転で罰金はいくら？',
  '飲酒運転で免許取り消しになる？',
  '車を運転しない人は何歳からお酒を飲める？',
  '牛乳を飲んだ後に車を運転して良い？',
  '二日酔いの体にいい飲み物は？',
  '飲酒後、降りて自転車を押して歩くのは違反ですか',
  '酒税は車の運転に関係ある？',
  '車が自動で急停止する装置を設置していい？',
  '電車の急ブレーキは違法？',
  '前の車が急ブレーキで止まると、追突事故の過失はある？',
  '急ブレーキによる怪我の治療代は？',
  '急ブレーキが必要な最小制動距離を計算して',
  '犬と自転車が並走するのは禁止？',
  '自転車と車の並走は大丈夫でしょうか',
  '道路に並べて自転車を駐輪できる？',
  '自転車と一緒に並走してジョギングしてもいいですか？',
  '自転車で走行中に友人のバイクと並走できる？',
  '自転車で並走する場面の映画を知りたい',
  '制限速度40キロの道路の横断歩道で一時停止は必要？',
  'スマホで地図を見て歩き、車の運転前に消した。使い方は違反？',
  '一般道の法定速度超過時の処分はどのくらい？',
  '運転中のスマホの使用が原因となった事故の割合を教えて',
  '路線バスに乗っていて走行中にスマホで通話していい？',
  'スマホで車の運転代行の予約をしてもいい？',
  '自転車に乗って走りながらスマホを失くしたら？',
  '後部座席のシートベルトの故障で相談したい',
  '赤信号で横断歩道手前に停止した車の扱いは？',
  '車が急減速した時のブレーキランプは何色？',
  '飲酒運転しそうな車を警察に通報するには？',
  '友達と自転車を押して横に並んで走って良い？',
]
test('信号・速度・ベルト・電話・飲酒・急ブレーキ・並進の口語84問、別の21問と各設問を正しい一項目だけに案内', () => {
  assert.equal(Object.values(informal).flat().length, 84)
  assert.deepEqual(new Set(Object.keys(informal)), travelIds)
  for (const r of travelRules) {
    const extra = single.filter((x) => x.id === r.id)
    assert.equal(extra.length, 3)
    for (const q of [r.question, ...informal[r.id], ...extra.map((a) => a.question)]) {
      assert.deepEqual(observe(q).selected, [r.id], q)
      assert.ok(showPrinciple(q, r.id))
    }
    assert.ok(overview(r.id).refs.some((c) => c.key === r.primary))
  }
})
test('別の主体、罰金、無線、製品、他国や状況描写だけではこの7判定を始めない', () => {
  assert.equal(others.length, 71)
  for (const q of others)
    assert.deepEqual(
      observe(q).selected.filter((id) => travelIds.has(id)),
      [],
      q,
    )
  assert.deepEqual(
    guidesFor('自転車で走行中にスマホを失くしたら？').map((x) => x.id),
    [],
  )
  assert.ok(
    guidesFor('赤の点滅信号は止まれの標識と同じ？').some(
      (g) => g.id === 'sign-stop' && g.refs.includes('trafficOrder.2.1'),
    ),
  )
})
test('速度を問う数字や距離は有効な標識と区別。道路の通称、単独の線では区分を決めない', () => {
  for (const q of [
    '住宅街は30キロ制限ですか？',
    '高速道路は時速100キロまで？',
    '中央線なしの一般道路における最高速度は？',
    '一般道で最高速度の標識は40キロですか？',
    '一般道で制限速度の標識は40キロでしたか？',
    '生活道路の制限速度は30キロか40キロですか？',
    '普通車で一般道を走行。最高速度の標識は40キロか不明',
    '近所の一般道路、標識は40キロです、でも工事中の制限速度は？',
    '一般道の最高速度の指定はないですか？',
    '標識のある生活道路で車の最高速度は？横断歩道手前30メートルは追い越せる？',
  ]) {
    assert.deepEqual(roadFacts('speedlimit', q), {}, q)
  }
  assert.deepEqual(
    roadFacts('speedlimit', '普通車で一般道の中央線あり、標識は時速４０キロです、最高速度は？'),
    { zone: 'line', posted: 'k40' },
  )
  for (const q of [
    '2026年8月、生活道路の最高速度は？',
    '2025年に普通車で一般道を走った時の法定速度は？',
    '施行前の一般道では時速何キロまで？',
  ])
    assert.deepEqual(observe(q).selected, [], q)
  assert.deepEqual(observe('2026年9月、生活道路の最高速度は？').selected, ['speedlimit'])
})
test('含意しない例外、別の文、複数の主体や方向、訂正された候補を自動確定しない', () => {
  const tests: [string, string, Record<string, string>][] = [
    ['lightphase', '車は直進、黄信号でも進んでいい？', { traveler: 'car' }],
    [
      'lightphase',
      '車で直進、黄色に変わった瞬間、停止線に近すぎて安全に止まれないときは進める？',
      { traveler: 'car', lamp: 'near' },
    ],
    ['lightphase', '赤点滅で止まる？黄色の点滅では直進できる？', {}],
    ['lightphase', '赤信号で直進できる青矢印の意味は？', {}],
    ['lightphase', '警察官の指示があるが赤点滅なら車で直進できる？', {}],
    ['seatbelt', '妊娠中の助手席でシートベルトは必要？', { seat: 'front' }],
    ['seatbelt', '助手席と後部座席でシートベルトの義務は違う？', {}],
    ['drivephone', '自転車で走行中にスマホを1秒見るのも画面注視に当たる？', { moving: 'cycle' }],
    ['drivephone', '車の信号待ちでスマホを操作すると違反？', {}],
    ['drivephone', '緊急で車を運転中に携帯電話を手で持って通話する場合は？', {}],
    ['drivephone', '車で走行中に携帯電話を手で持って通話しながら画面を注視できる？', { moving: 'car' }],
    ['drivealcohol', '昨晩お酒を飲みました。翌朝の運転は大丈夫？', { scene: 'morning' }],
    ['drivealcohol', 'お酒を飲んだ友達に車を貸してよい？', {}],
    ['hardbrake', '危険を避けるために車を急減速したら違反？', { decel: 'slow' }],
    ['sidebyside', '自転車2台で並走可能？', {}],
    [
      'sidebyside',
      '並進可の標識がある場合は普通自転車2台で並走してよい？',
      { formation: 'pair', permission: 'yes' },
    ],
  ]
  for (const [id, q, value] of tests) {
    assert.ok(travelRequests(q).has(id), q)
    assert.deepEqual(roadFacts(id, q), value, q)
  }
})
test('入力できる全ての欄の言い換えを往復し、複数の答えや単位違いは拒否', () => {
  for (const rule of travelRules) {
    for (const [key, field] of Object.entries(rule.fields)) {
      assert.ok(acceptsText(field, key, rule))
      for (const [value, list] of Object.entries(travelReplies[rule.id + '.' + key])) {
        for (const s of list)
          assert.deepEqual(readReply(rule, key, {}, s), { kind: 'answer', value }, rule.id + ' ' + s)
      }
    }
  }
  for (const word of [
    '40か50',
    '50万',
    '140キロ',
    '時速50マイル',
    '40キロから50キロ',
    '4 0',
    '40キロ以下',
    '100m',
  ]) {
    assert.equal(readReply(getRule('speedlimit')!, 'posted', {}, word).kind, 'error', word)
  }
  assert.equal(mayLeaveUnconfirmed(getRule('sidebyside')!, 'permission', { formation: 'many' }), true)
  assert.equal(mayLeaveUnconfirmed(getRule('sidebyside')!, 'permission', { formation: 'pair' }), false)
})
test('保留をゼロや許可に変えず、根拠と判定手順を保存', () => {
  const results = [
    decide('drivealcohol', { scene: 'morning' }),
    decide('drivephone', { moving: 'cycle', phoneUse: 'review' }),
    decide('sidebyside', { formation: 'pair', permission: 'review' }),
    decide('speedlimit', { zone: 'local', posted: 'review' }),
    decide('lightphase', { traveler: 'car', lamp: 'walkGreen' }),
  ]
  for (const d of results) {
    assert.equal(d.status, 'review')
    assert.deepEqual(d.values, {})
    assert.ok(d.refs.length)
  }
  assert.match(results[0].detail, /判断できません/)
  assert.equal(decide('drivephone', { moving: 'car', phoneUse: 'emergency' }).values.banned, 0)
  assert.equal(decide('drivephone', { moving: 'car', phoneUse: 'screen' }).values.banned, 1)
  assert.equal(decide('drivealcohol', { scene: 'ride' }).values.paragraph, 4)
  assert.equal(decide('seatbelt', { seat: 'rear', beltCase: 'backing' }).values.required, 1)
  assert.equal(decide('hardbrake', { decel: 'slow', necessity: 'avoidable' }).values.banned, 1)
})
test('7テーマの全42順で単独の入力候補を保つ', () => {
  for (const a of travelRules)
    for (const b of travelRules) {
      if (a.id === b.id) continue
      const q = a.question + ' ' + b.question
      const t = begin(q)
      assert.equal(t.kind, 'plan', q)
      assert.deepEqual(t.plan.items.map((i) => i.session.rule.id).sort(), [a.id, b.id].sort(), q)
      for (const rule of [a, b])
        assert.deepEqual(
          t.plan.items.find((i) => i.session.rule.id === rule.id)?.session.facts,
          roadFacts(rule.id, rule.question),
          q,
        )
    }
})

test('質問から推測した要確認の条件は、明示的に確認した後だけ記録する', () => {
  const entry = begin('お酒を飲んだ翌朝、車を運転できる？ 運転中の携帯電話での通話は禁止？')
  assert.ok(entry.kind === 'plan')
  const pending = focusTopic(entry.plan, 'drivealcohol')
  assert.equal(isComplete(pending.items[0]), false)
  assert.deepEqual(confirmedInputs(pending), [{ id: 'drivealcohol' }, { id: 'drivephone' }])
  assert.throws(() => acknowledgeReview(focusTopic(pending, 'drivephone')))
  const read = acknowledgeReview(pending)
  assert.equal(isComplete(read.items[0]), true)
  assert.equal(read.items[0].confirmed, false)
  assert.equal(isComplete(pending.items[0]), false)
  assert.deepEqual(confirmedInputs(read), [
    { id: 'drivealcohol', facts: { scene: 'morning' } },
    { id: 'drivephone' },
  ])
  assert.throws(() => acknowledgeReview(read))
})
