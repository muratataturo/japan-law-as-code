import assert from 'node:assert/strict'
import test from 'node:test'
import { observe } from '../checks/external/score.ts'
import { roadFacts } from '../src/consult/road.ts'
import { begin } from '../src/consult/plan/index.ts'
import { answer, confirmCrossing, progress } from '../src/consult/dialog.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { needsPicture } from '../src/consult/missing-details.ts'
import { explicitWalkSign } from '../src/router/road-scenes.ts'

function selected(q: string) {
  return observe(q).selected.sort()
}
function guides(q: string) {
  return guidesFor(q)
    .map((g) => g.id)
    .sort()
}
function session(q: string, id: string) {
  const initial = begin(q)
  assert.notEqual(initial.kind, 'choose', q)
  const items =
    initial.kind === 'plan'
      ? initial.plan.items.map((p) => p.session)
      : initial.kind === 'dialog'
        ? [initial.session]
        : []
  const found = items.find((x) => x.rule.id === id)
  assert(found, q)
  return found
}

test('歩行者の動作を読んでも信号は仮定しない。回答・訂正・保留で状態を分ける', () => {
  for (const [action, state] of [
    ['歩行者が横断歩道を渡ろうとしている', 'intent'],
    ['横断歩道で歩行者が渡っている', 'crossing'],
    ['横断歩道を渡ろうとしている人がいます', 'intent'],
  ]) {
    for (const who of ['車で走行中', '自転車で走行中']) {
      const q = who + '、' + action + 'ときは一時停止しますか？'
      const s = session(q, 'crossyield')
      assert.deepEqual(s.facts, { state }, q)
      assert(confirmCrossing(s))
      assert.equal(progress(s).stage, 'question')
      assert.deepEqual(progress(s).decision.values, {})
      assert.equal(progress(answer(s, 'state', state)).stage, 'ready')
      assert.equal(progress(answer(s, 'state', 'review')).stage, 'review')
      assert.equal(progress(answer(s, 'state')).stage, 'paused')
      assert.equal(
        confirmCrossing(
          session(who + '、無信号の場所で' + action + 'ときは一時停止しますか？', 'crossyield'),
        ),
        false,
      )
    }
  }
})
test('別の信号・手信号・歩行者の不明な動きから義務を自動確定しない', () => {
  for (const q of [
    '警察官の手信号で歩行者が横断歩道を渡ろうとしている場合は停止する？',
    '信号が青で横断歩道を渡ろうとしている人がいる場合の停止は？',
    '歩行者が横断歩道を渡ろうとしているか不明です。停止する？',
    '歩行者が横断歩道を渡ろうとしていると思ったが違った。止まる？',
    '信号がないとは言えない横断歩道で歩行者が渡ろうとしている。止まる？',
    '歩行者が横断歩道を渡ろうとしている写真を撮りたくて止まる。',
  ])
    assert.deepEqual(roadFacts('crossyield', q), {}, q)
  const other = session(
    '歩行者が横断歩道を渡ろうとしているので車を止めますか？別の交差点は信号なしです。',
    'crossyield',
  )
  assert.equal(progress(other).stage, 'question')
})
test('携帯の扱いに言及しても視線を注視や通話と読み替えない', () => {
  for (const q of [
    'スマホで時計を見ながら自転車を運転するのはだめ？',
    '携帯をハンドルに固定してナビを見ながらチャリをこぐのは禁止？',
    '自転車に乗る人は携帯電話を使うなどしながら運転していいですか？',
    '自転車を運転中にスマートフォンの地図を見るのは違反ですか？',
  ]) {
    const s = session(q, 'drivephone')
    assert.deepEqual(s.facts, { moving: 'cycle' }, q)
    assert.equal(progress(s).key, 'phoneUse')
  }
  for (const q of [
    '自転車に乗る前に携帯を使うのはいい？',
    '自転車を運転する人にスマホで電話してもいい？',
    '自転車を降りてスマホを見ながら歩いていい？',
    '自転車を押しているときにスマホを見ながら歩きます',
    '自転車で走行中なのか完全に停止中なのか分からずスマホを操作した',
  ])
    assert.deepEqual(roadFacts('drivephone', q), {}, q)
})
test('飲酒からの時間は体格・飲酒量・時刻にかかわらず運転可としない', () => {
  for (const time of ['2', '5', '8', '12', '24', '十', '何', '４']) {
    for (const vehicle of ['自転車', '乗用車']) {
      const s = session('飲酒から' + time + '時間経過すれば' + vehicle + 'を運転してもいい？', 'drivealcohol')
      assert.deepEqual(s.facts, { scene: 'morning' })
      assert.equal(progress(s).stage, 'review')
    }
  }
  for (const q of ['自転車で飲酒運転してもいい？', 'チャリなら飲酒運転は許される？'])
    assert.deepEqual(session(q, 'drivealcohol').facts, { scene: 'cycle' })
  for (const q of [
    '自転車で飲酒運転する友人に車を貸した',
    '原動機付自転車の飲酒運転は違反？',
    '自転車で飲酒運転になる量は？',
  ])
    assert.deepEqual(roadFacts('drivealcohol', q), {}, q)
})
test('複数の進行方向から信号だけを残し、色の比較や矢印・別の主体を補わない', () => {
  for (const [light, lamp] of [
    ['青信号', 'green'],
    ['赤信号', 'red'],
    ['歩行者用信号が青', 'walkGreen'],
  ]) {
    for (const join of ['又は', 'または', 'もしくは', 'と', '・']) {
      const q = light + 'の時、自転車で直進' + join + '右折が可能ですか？'
      assert.deepEqual(session(q, 'lightphase').facts, { lamp }, q)
    }
  }
  for (const q of [
    '自転車は青と赤の信号で直進と右折が可能？',
    '自転車で青の矢印で直進又は右折できる？',
    '自転車は赤信号か青信号か忘れたとき直進と右折はできますか？',
    '自転車で青信号かどうか分からない。直進と右折の違いは？',
    '手信号中、青信号で自転車の直進と右折は可能？',
  ])
    assert.deepEqual(roadFacts('lightphase', q), {}, q)
})
test('明記のある歩道通行可標識と、写真・予定・反対側・有無の不明を区別する', () => {
  for (const sign of [
    '普通自転車歩道通行可',
    '自転車歩道通行可',
    '歩道を通行できる',
    '歩道を通ることができる',
  ]) {
    for (const word of ['標識', '標示']) {
      const q = '「' + sign + '」の' + word + 'がある場所では、自転車で歩道を通れる？'
      assert.deepEqual(session(q, 'sidewalk').facts, { ground: 'sign' }, q)
    }
  }
  for (const extra of [
    'がない',
    'があるのか分からない',
    'があるかも',
    'を設置する予定',
    'があるはず',
    'はありますか',
    'が反対側にある',
    'があるが補助標識が読めない',
    'があるとは限らない',
  ]) {
    const q = '自転車歩道通行可の標識' + extra + '。歩道を走れる？'
    assert(!explicitWalkSign(q), q)
    assert.deepEqual(roadFacts('sidewalk', q), {}, q)
  }
  assert(needsPicture('自転車でこの標識の歩道は走れますか？'))
  assert(needsPicture('図のような交差点で、右図の「自転車歩道通行可」標識がある。歩道を通れる？'))
})
test('同じ踏切で警報・遮断が始まった時点と、動く前や解除後を区別する', () => {
  for (const part of [
    '遮断機が下り始めた',
    '警報機が鳴り始めた',
    '遮断機が閉じてきた',
    '遮断機が降りている',
  ]) {
    for (const q of [
      '踏切で' + part + 'ら進入できる？',
      '踏切を通過するとき、踏切で' + part + '場合は、踏切に入ってもいい？',
    ]) {
      assert.deepEqual(session(q, 'railstop').facts, { condition: 'alarm' }, q)
    }
  }
  for (const part of [
    '警報機が鳴り始める前',
    '警報が鳴り始めたか分からない',
    '遮断機が下り始める前',
    '警報機が鳴っていません',
    '警報機が鳴っているのか不明',
    '警報が鳴り始めた後に解除された',
  ])
    assert.deepEqual(roadFacts('railstop', '踏切で' + part + '。進入できる？'), {}, part)
})
test('標識から許可・走り方・ベルを分け、法律上の疑問に対応する案内だけを出す', () => {
  for (const q of [
    '自転車で歩道を走れる場合は歩行者を妨げたら止まる？',
    '歩道を通行できる場合は普通自転車は徐行する？',
  ])
    assert.deepEqual(selected(q), ['bikefoot'], q)
  const bell = '自転車で歩道を走行中、歩行者とすれ違えずベルを鳴らしてもいい？'
  assert.deepEqual(selected(bell), ['bikefoot', 'horn'])
  assert.deepEqual(guides(bell), ['bike-walk'])
  for (const q of [
    '歩道上で電動キックボードは徐行すれば走れる？',
    '特定小型原動機付自転車は歩道を通行できる？',
    '横断歩道を歩行者が渡るときの注意点は？',
    '歩道橋に自転車を止めてよい？',
  ]) {
    for (const id of ['sidewalk', 'bikefoot']) assert(!selected(q).includes(id), q)
  }
})
test('事故の届出や標識などの聞き方と、保険・設置・製品の相談を区別する', () => {
  for (const [q, id] of [
    ['自転車の交通事故は当事者で話をしたら警察に届出なしでもいい？', 'road-accident'],
    ['交通事故を起こしたが、相手に謝って自宅に帰った。これでいい？', 'road-accident'],
    ['点字ブロック付近に自転車を置いてもいいですか？', 'bike-parking'],
    ['自転車で走行中に大音量で音楽を聴いて周りの音が聞こえない', 'bike-audio'],
    ['自転車で歩行者用道路の標識の先を通行できる？', 'bike-signs'],
    ['写真のような「歩行者・自転車専用」の信号に従うの？', 'bike-signal'],
    ['自転車で一方通行の標識を無視して逆走できる？', 'bike-signs'],
  ])
    assert(guides(q).includes(id), q)
  for (const q of [
    '自転車の交通事故で保険会社に提出する届出書類は？',
    '自転車で走行中の音楽用イヤホンを修理したい',
    '自転車の鍵を点字ブロックに落とした',
    '自転車専用通行帯の整備費用・設置の要望は？',
    '自転車の一方通行の標識の設置費はいくら？',
    '前方の車の左側を通って追い越すのは良い？',
  ])
    assert.deepEqual(guides(q), [], q)
})
