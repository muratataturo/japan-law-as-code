import { spacingGuides } from '../src/consult/spacing-guides.ts'
import { emergency } from '../src/consult/immediate.ts'
import { spacingRequests } from '../src/router/spacing.ts'
import test from 'node:test'
import assert from 'node:assert/strict'
import { spacingExamples } from '../src/examples/spacing.ts'
import { decide, getRule } from '../src/registry.ts'
import { spacingIds } from '../src/router/spacing.ts'
import { spacingReplies } from '../src/consult/spacing.ts'
import { readReply } from '../src/consult/reply.ts'
import { acceptsText } from '../src/consult/fields.ts'
import { proposals } from '../src/consult/dialog.ts'
import { begin } from '../src/consult/plan/index.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { spacingExamples as requests, spacingJourneys } from '../checks/spacing-consult.ts'
import { inspectQuestion } from '../checks/compound-report.ts'
import { checkVariants } from '../checks/compound-variants.ts'
const facts = (rule: string, q: string) => proposals(getRule(rule)!, q)
const selected = (q: string) => {
  const s = begin(q)
  return s.kind === 'dialog'
    ? [s.session.rule.id]
    : s.kind === 'plan'
      ? s.plan.items.map((i) => i.session.rule.id)
      : []
}
test('車間距離と譲る条件の154事例。条件を変えた際に隠れた回答を黙って使わない', () => {
  assert.equal(spacingExamples.length, 154)
  assert.equal(new Set(spacingExamples.map((e) => e.id)).size, 154)
  assert.equal(spacingExamples.filter((e) => e.id.includes('-old-')).length, 14)
  assert.equal(spacingExamples.filter((e) => e.kind === 'table').length, 22)
  for (const e of spacingExamples) {
    const d = decide(e.rule, e.facts)
    assert.equal(d.status, e.status, e.id)
    assert.deepEqual(d.values, e.expected, e.id)
    if (d.status !== 'invalid') assert.ok(d.refs.length, e.id)
  }
  for (const [status, n] of [
    ['invalid', 39],
    ['calculated', 39],
    ['unmet', 15],
    ['review', 38],
    ['missing', 23],
  ] as const)
    assert.equal(spacingExamples.filter((x) => x.status === status).length, n)
})
test('後続車や乗客の有無などを確認。よくある短い回答は一意に登録値に対応する', () => {
  for (const [field, values] of Object.entries(spacingReplies)) {
    const [id, key] = field.split('.')
    const rule = getRule(id)!
    assert.ok(acceptsText(rule.fields[key], key, rule), field)
    for (const [value, labels] of Object.entries(values))
      for (const label of labels) {
        assert.deepEqual(readReply(rule, key, {}, label), { kind: 'answer', value }, field + ' ' + label)
        assert.equal(
          readReply(rule, key, {}, label + 'とは言っていません').kind,
          'error',
          field + ' ' + label,
        )
      }
  }
})
test('83件の複合相談を169論点に分け、回答候補191欄と保留239欄を別々に照合', () => {
  const rows = requests.map((x) => inspectQuestion(x))
  assert.equal(rows.length, 83)
  for (const r of rows) assert.ok(r.match, r.question)
  assert.deepEqual(
    spacingJourneys.map((j) => j.question),
    requests.map((e) => e.question),
  )
  assert.equal(
    spacingJourneys.reduce((n, j) => n + j.cases.length, 0),
    169,
  )
  const fields = rows.flatMap((r) => r.fieldChecks)
  assert.equal(fields.length, 430)
  assert.equal(fields.filter((f) => f.expected === null).length, 239)
  const variants = requests.map((e) => checkVariants(e.question))
  assert.equal(
    variants.reduce((n, v) => n + v.rows.length, 0),
    422,
  )
  for (const v of variants) assert.equal(v.matched, v.rows.length)
})
test('似ている76件。鉄道、乗客側、スポーツ、事故後や取締りの質問を運転者向けの判断に変えない', () => {
  for (const q of [
    '陸上の大会で追いつかれたら加速していいの',
    '徒競走で追い越される時に左に寄る？',
    '鬼ごっこで友達に追い付かれたらどうする？',
    '駅伝で後続に追いつかれたらどうするか',
    '陸上競技の選手が追い越された時は加速してもいい？',
    '逃走中に警官に追いつかれたらどうすればいいですか',
    '自転車で後続の車に追いつかれたらどうする',
    'マウンテンバイクの大会で追いつかれたら加速できる？',
    '原付で乗用車に追いつかれたら左へ寄る？',
    '救急車に追い付かれたら左に寄る？',
    '海外の高速道路の車間距離について知りたい',
    '米国の路線バスが発車。車は待つ？',
    'イギリスで信号待ちの車に割り込んでもいい？',
    '自動運転の車間距離設定の変更方法は？',
    '車間距離センサーを取り付けるのは違法？',
    '電車間の運行間隔の目安は',
    '列車間隔の統計はありますか',
    '自転車同士の車間距離',
    '駐車間隔1mで車庫証明は取れる？',
    '停車間隔が短いバスの運賃',
    '車間距離のステッカーは貼っていい？',
    '車間距離計測アプリは違法？',
    '車間距離不保持違反の点数と反則金',
    '車間距離を詰められた事故の過失割合',
    '車間距離の確保を呼びかける看板の設置を依頼したい',
    '車間距離の表示板の場所を教えて',
    '高速の車間距離についての英語の表現は？',
    '車間距離の話は聞いていない',
    '時速80キロで車間距離は不要です。自動車税の話。',
    '駅前のバス停から出るバスは何時？',
    '路線バスの最終の発車は何時ですか',
    'バス停まで駅から出てどのくらい？',
    '路線バスは犬を連れて出かけられる？',
    '路線バスから降りる合図は？',
    '路線バスに乗っていたら発車時に転倒しました。補償は？',
    'バス停からバスが発車する動画の配信は可能？',
    '停留所から出るバスの行先一覧',
    '乗客として路線バスが発進するときは着席必須？',
    '貸切バスの発進には何の許可が必要ですか',
    '路線バスの優先通行帯から出るにはどの位置で車線変更する？',
    'バス停を出て歩いて渡れる？',
    '路面電車の停留所の時刻表が見たい',
    '市電の乗降に交通系ICカードが使えますか',
    '電停で降車する合図を教えて',
    '路面電車から降りた人の忘れ物はどこへ？',
    '停車中の路面電車内で喫煙するのは違法？',
    '路面電車の安全地帯にはどうやって歩いて入る？',
    '停車中の市電の写真を撮りたい',
    '路面電車の停留所に屋根を設置してくれませんか',
    '路面電車の停車駅一覧が知りたい',
    '電停まで1.5mしかない歩道の整備をお願いしたい',
    '信号待ちの歩行者の列に割り込むのはマナー違反？',
    '信号待ちで歩いて横切っていい？',
    '渋滞で割り込みされた場合の通報窓口は？',
    '渋滞の列に割り込まれた事故の賠償請求',
    '会計の行列の割り込みを防止する方法',
    '普通車指定席の列に横入りする客への対処',
    '割り込み処理が停止中の原因',
    '煽り運転防止ステッカーを買いたい',
    'あおり運転の件数を教えて',
    '煽り運転をされた時の慰謝料',
    'あおり運転された動画を配信したら名誉毀損になる？',
    'ネットのゲームで煽られている',
    '煽り運転の法改正の経緯を教えて',
    '路線バスが方向指示器を出して発進。自分は自転車です。車線変更の合図は？',
    'フランス。バス停から路線バスが発進。自分も車線変更の合図は何秒前？',
    '後ろから来た車にぶつけられたらどうする？',
    '後続車が来なくて事故になった。どうすべき？',
    '後ろの車がパッシングした時どうすれば？',
    '後続車にクラクションを鳴らされたらどうする',
    '後続車にあおられていた時の示談金は？',
    '追い抜かれた人数を計算するにはどうすればいい？',
    'ネット通販で購入した車間距離を測る機械の返品方法',
    '渋滞の割り込みを取り締まってほしい',
    '路面電車の電停に停車する時間は？',
    '路線バスの発進時の運転手の義務を教えて',
  ]) {
    assert.deepEqual([...spacingRequests(q).keys()], [], q)
    assert.deepEqual(
      selected(q).filter((id) => spacingIds.has(id)),
      [],
      q,
    )
    assert.deepEqual(
      guidesFor(q).filter((g) => Object.hasOwn(spacingGuides, g.id)),
      [],
      q,
    )
    assert.notEqual(emergency(q), 'tail-danger', q)
  }
})

test('自分の時速。標識、走行距離や前車の速度から推測しない。数字は丸めない', () => {
  const r = getRule('highgap')!
  for (const s of [
    '時速８０キロ',
    '80km/h',
    '毎時80km',
    '80kph',
    '80キロメートル毎時',
    '80km/時',
    '80km毎時',
  ]) {
    assert.equal(facts('highgap', `高速道路で${s}です。車間距離を教えて`).gapSpeed, 80, s)
    assert.deepEqual(readReply(r, 'gapSpeed', {}, s), { kind: 'answer', value: 80 }, s)
  }
  for (const s of [
    '距離は80km',
    '残り80キロ',
    '80キロ先',
    '80キロ走った',
    '80キロの渋滞',
    '100km先',
    '前車は時速80キロ',
    '前の車は80km/h',
    '標識は時速80キロ',
    '時速80キロか100キロ',
    '時速80キロから100キロに',
    '80.5km/h',
    '時速-80キロ',
    '1800km/h',
    '時速80キロほど',
    '時速80キロ未満',
    '0km/h',
    '301km/h',
    '80km/hではなく',
  ]) {
    assert.equal(facts('highgap', `高速道路で${s}。車間距離は？`).gapSpeed, undefined, s)
  }
  for (const s of ['80km先', '80.1km/h', '80か100', '-80', '+80', '0', '301', '120メートル', '時速80マイル'])
    assert.equal(readReply(r, 'gapSpeed', {}, s).kind, 'error', s)
  for (const v of [60, 79, 81, 90, 99, 101, 120, 300]) {
    assert.deepEqual(facts('highgap', `時速${v}キロです。新品タイヤで乾燥路`), { gapSpeed: v })
    assert.equal(decide('highgap', { gapSpeed: v }).status, 'review')
  }
  assert.deepEqual(facts('highgap', 'タイヤは新品ではない。路面は乾いていない。'), {})
  assert.deepEqual(
    facts('highgap', '高速で時速80キロ。乾燥路と雨で濡れた路面を比較。タイヤは新品または摩耗したタイヤ。'),
    { gapSpeed: 80 },
  )
})
test('路面電車では左の横の間隔だけを読む。安全地帯と乗客により設問が変わる', () => {
  const r = getRule('tramstop')!
  for (const [s, d] of [
    ['1m49cm', 149],
    ['1.5メートル', 150],
    ['１５１ｃｍ', 151],
    ['1m5cm', 105],
    ['150センチ', 150],
  ] as const) {
    assert.equal(facts('tramstop', `路面電車と左側の間隔は${s}`).tramGap, d, s)
    assert.deepEqual(readReply(r, 'tramGap', {}, s), { kind: 'answer', value: d }, s)
    assert.equal(
      decide('tramstop', { tramStop: 'passengers', tramZone: 'no', tramPeople: 'no', tramGap: d }).values
        .action,
      d >= 150 ? 'slow' : 'stop',
    )
  }
  for (const s of ['1.499m', '-1.5m', '1.5m以上', '1.5mくらい', '1mか2m', '10001cm']) {
    assert.equal(facts('tramstop', `路面電車の左側に${s}`).tramGap, undefined, s)
    assert.equal(readReply(r, 'tramGap', {}, s).kind, 'error', s)
  }
  for (const s of [
    '右の間隔は1.5m',
    '車間距離1.5m',
    '停留所まで1.5m',
    '横断歩道まで150cm',
    '1.5mの手前',
    '左の間隔は約1.5m',
    '左側1.5mかどうか不明',
  ])
    assert.equal(facts('tramstop', s).tramGap, undefined, s)
  assert.deepEqual(facts('tramstop', '乗降のため停車中。安全地帯がある。乗降客なし。左側の間隔は1.5m。'), {
    tramStop: 'passengers',
    tramZone: 'yes',
  })
  assert.deepEqual(facts('tramstop', '安全地帯があるかどうか不明。乗降客がいるか分からない。'), {})
})
test('危険性の高い文字列は先に案内し、過去の相談やネット上の表現は除く', () => {
  for (const s of [
    'いま後ろの車に車間距離を詰められて怖い。',
    '煽り運転されたらどうすればいいですか？',
    'あおり運転されている。車間距離は何mあけるの？',
    '後続車からあおられてる。車間距離と加速の義務は？',
    'いま高速道路で煽られてます。',
  ]) {
    assert.equal(emergency(s), 'tail-danger', s)
    assert.deepEqual(selected(s), [], s)
    assert.equal(guidesFor(s)[0]?.id, 'tail-danger', s)
  }
  assert.equal(emergency('今煽り運転をされて交通事故を起こした。'), 'road-accident')
  assert.equal(emergency('今、後ろから煽られて車が衝突、けが人がいる'), 'road-accident')
  for (const q of [
    '昨日あおり運転された。どう請求する？',
    '先月、後ろの車に煽られたときの慰謝料は？',
    'あおり運転の罰金は？',
    'ネットのゲームで後ろの車にあおられてます',
  ])
    assert.equal(emergency(q), undefined, q)
})
test('右方の交差道路と後続車を分け、間隔の説明だけで別の質問を作らない', () => {
  assert.deepEqual(selected('交差点で右から来る車に道を譲る必要は？同乗する子のチャイルドシートも必要？'), [
    'junction',
    'childseat',
  ])
  assert.deepEqual(selected('この図の無信号の横断歩道で追い越しできますか？\n補足　車間距離は20m'), [
    'crosspass',
  ])
  assert.deepEqual(selected('横断歩道の手前で追い越せますか？車間距離は20mでいい？'), [
    'crosspass',
    'followgap',
  ])
  assert.deepEqual(selected('後続車に道を譲るときに左に寄る条件は？'), ['yieldpass'])
})
