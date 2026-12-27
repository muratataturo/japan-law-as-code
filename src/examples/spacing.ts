import { example as e, type Example, type Source } from './types.ts'
import type { Facts } from '../engine.ts'
import { spacingSources as s } from '../rules/spacing.ts'

const stop: Source = {
  ...s.tram,
  note: '教則46〜47ページの路面電車の場面から設定。安全地帯、乗客と1.5mを別に確認。',
}
const bus: Source = { ...s.bus, note: '教則45ページの停留所からの発進で、合図と後続車の操作を設定。' }
const pass: Source = {
  ...s.queue,
  note: '教則55ページの追い越される場面と車列の例を基に、法27条・32条の条件を設定。',
}
const front: Source = { ...s.distance, note: '教則50ページと法26条の同じ進路の直後を走る例。' }
const highway: Source = {
  ...s.motorway,
  note: '教則73ページの80km/h・100km/hの例。雨でぬれた路面かつタイヤが摩耗した例は記載の約2倍を計算。',
}
const empty = (rule: string, id: string, title: string, f: Facts = {}) =>
  e(rule, id, title, 'edge', f, 'missing')
const wrong = (rule: string, id: string, title: string, f: Facts) =>
  e(rule, id, title, 'invalid', f, 'invalid')
const hold = (rule: string, id: string, title: string, f: Facts) =>
  e(rule, id, title, 'exception', f, 'review')
const ok = (rule: string, id: string, title: string, f: Facts, v: Facts, s?: Source) =>
  e(rule, id, title, s ? 'table' : 'ordinary', f, 'calculated', v, s)
const block = (rule: string, id: string, title: string, f: Facts, v: Facts, s?: Source) =>
  e(rule, id, title, s ? 'table' : 'edge', f, 'unmet', v, s)

const a = 'followgap',
  h = 'highgap',
  t = 'tramstop',
  b = 'busstart',
  q = 'passcut',
  g = 'passgain',
  y = 'yieldpass'
const distance = [
  ok(a, 'direct', '前の車と同じ進路ですぐ後ろを走っている', { gapPath: 'direct' }, { applies: 1 }, front),
  ok(a, 'different', '真横の別進路を進行中', { gapPath: 'another' }, { applies: 0 }),
  hold(a, 'unclear', '斜め前で同じ進路かは不明', { gapPath: 'other' }),
  empty(a, 'path', '進路を確認する前'),
  wrong(a, 'number', '車間の秒数で進路を答えた', { gapPath: 2 }),
]
const road = (gapSpeed: number, gapSurface: string, gapTyres: string) => ({ gapSpeed, gapSurface, gapTyres })
const dry = (v: number) => road(v, 'dry', 'new')
const rain = (v: number) => road(v, 'rain', 'worn')
const motor: Example[] = [
  ok(h, 'dry80', '高速道路で80km/h、乾いた路面で新しいタイヤ', dry(80), { approx: 80, basis: 80 }, highway),
  ok(
    h,
    'dry100',
    '高速道路で100km/h、乾いた路面で新しいタイヤ',
    dry(100),
    { approx: 100, basis: 100 },
    highway,
  ),
  ok(h, 'rain80', '80km/h、雨でぬれた路面でタイヤも摩耗', rain(80), { approx: 160, basis: 80 }, highway),
  ok(h, 'rain100', '100km/h、雨でぬれた路面でタイヤも摩耗', rain(100), { approx: 200, basis: 100 }, highway),
  ...[80, 100].flatMap((v) => [
    hold(h, 'rain-new-' + v, '時速' + v + 'kmで雨天だがタイヤは新しい', road(v, 'rain', 'new')),
    hold(h, 'dry-worn-' + v, '時速' + v + 'kmで乾いた路面だがタイヤは摩耗', road(v, 'dry', 'worn')),
    hold(h, 'rubber-' + v, '時速' + v + 'kmでタイヤの状態が分からない', road(v, 'dry', 'other')),
    hold(h, 'snow-' + v, '時速' + v + 'kmで積雪、教則の例の条件を満たさない', {
      gapSpeed: v,
      gapSurface: 'other',
    }),
    empty(h, 'surface-' + v, '時速' + v + 'kmで路面とタイヤが未記入', { gapSpeed: v }),
    empty(h, 'tyre-' + v, '時速' + v + 'kmで雨だがタイヤの回答がない', { gapSpeed: v, gapSurface: 'rain' }),
  ]),
  ...[1, 60, 79, 81, 90, 99, 101, 120, 300].map((gapSpeed) =>
    hold(h, 'speed-' + gapSpeed, '時速' + gapSpeed + 'kmの例に比例させない', { gapSpeed }),
  ),
  empty(h, 'speed', '前車との距離を知りたいが速度の情報がない'),
  wrong(h, 'zero', '停止中に走行の目安を求める', { gapSpeed: 0 }),
  wrong(h, 'minus', '負の速度', { gapSpeed: -80 }),
  wrong(h, 'over', '入力上限を超える速度', { gapSpeed: 301 }),
  wrong(h, 'float', '整数でない走行速度', { gapSpeed: 80.5 }),
  wrong(h, 'surface', '道路の種類を路面の状態に指定', { gapSpeed: 80, gapSurface: 'lane' }),
  wrong(h, 'tyre', '摩耗の有無の代わりに銘柄を入力', road(100, 'dry', 'brand')),
]
const at = { tramStop: 'passengers' }
const noZone = { ...at, tramZone: 'no' }
const withGap = (tramGap: number) => ({ ...noZone, tramPeople: 'no', tramGap })
const tramCases: Example[] = [
  ok(t, 'zone', '乗客のための安全地帯がある', { ...at, tramZone: 'yes' }, { action: 'slow' }, stop),
  ok(
    t,
    'people',
    '安全地帯なし、乗り降りする人あり',
    { ...noZone, tramPeople: 'yes' },
    { action: 'stop' },
    stop,
  ),
  ok(t, 'equal', '安全地帯も乗降客もなく左側の間隔はちょうど1.5m', withGap(150), { action: 'slow' }, stop),
  ...[0, 50, 100, 140, 149, 151, 160, 180, 200, 10000].map((tramGap) =>
    ok(t, 'cm-' + tramGap, '乗降客なしで左側の間隔は' + tramGap + 'cm', withGap(tramGap), {
      action: tramGap < 150 ? 'stop' : 'slow',
    }),
  ),
  hold(t, 'signal', '路面電車が赤信号で止まっている', { tramStop: 'signal' }),
  hold(t, 'unknown', '停車の理由が不明', { tramStop: 'other' }),
  hold(t, 'unclear', '安全地帯かどうかを確認できない', { ...at, tramZone: 'other' }),
  hold(t, 'crowd', '乗り降りする人を確認できない', { ...noZone, tramPeople: 'other' }),
  empty(t, 'reason', '停車の理由の入力がない'),
  empty(t, 'platform', '乗り降りの場所の設備の回答がない', at),
  empty(t, 'boarding', '乗客の有無の回答がない', noZone),
  empty(t, 'distance', '乗り降りする人がいないが間隔は未回答', { ...noZone, tramPeople: 'no' }),
  wrong(t, 'negative', '左に保てる間隔が負数', withGap(-1)),
  wrong(t, 'half', '左に保てる間隔が1cm未満の端数を含む', withGap(149.5)),
  wrong(t, 'limit', '左側の間隔の入力上限を超える', withGap(10001)),
  wrong(t, 'invalid', '都電の系統名を停止理由に入力', { tramStop: 'route' }),
  wrong(t, 'island', '停留所の名前だけで安全地帯を決める', { ...at, tramZone: 'stop' }),
  wrong(t, 'passenger', '乗客人数を乗り降りの有無の代わりにする', { ...noZone, tramPeople: 2 }),
]
const waiting = { busPosition: 'behind' }
const announce = (busSignal: string, busAbrupt: string) => ({ ...waiting, busSignal, busAbrupt })
const busCases: Example[] = [
  ...['hand', 'light'].flatMap((s) => {
    const label = s === 'hand' ? '手' : '方向指示器'
    return [
      ok(
        b,
        s + '-yield',
        label + 'の合図で急操作なく譲れる',
        announce(s, 'normal'),
        { departure: 'yield' },
        bus,
      ),
      ok(
        b,
        s + '-brake',
        label + 'で合図されたが急な減速が必要',
        announce(s, 'brake'),
        { departure: 'abrupt' },
        bus,
      ),
      ok(
        b,
        s + '-steer',
        label + 'で合図されたが急に方向を変える必要',
        announce(s, 'steer'),
        { departure: 'abrupt' },
        bus,
      ),
      hold(b, s + '-check', label + 'の合図は分かったが必要な操作が不明', announce(s, 'other')),
      empty(b, s + '-missing', label + 'の合図の後にどう操作するか未回答', { ...waiting, busSignal: s }),
    ]
  }),
  ok(
    b,
    'none',
    '発進するときに進路変更の合図がない',
    { ...waiting, busSignal: 'none' },
    { departure: 'signal' },
  ),
  hold(b, 'tour', '観光目的の貸切バスのそばを走る', { busPosition: 'another' }),
  hold(b, 'position', '自車の位置がバスの後ろか不明', { busPosition: 'other' }),
  hold(b, 'signal', '指示器が見えず、合図を確認できない', { ...waiting, busSignal: 'other' }),
  empty(b, 'where', '停留所やバスとの位置関係が未入力'),
  empty(b, 'indicator', 'バスからの合図が未入力', waiting),
  wrong(b, 'bad-position', '停留所の数を位置関係に入力', { busPosition: 2 }),
  wrong(b, 'bad-signal', '発車時刻を合図に入力', { ...waiting, busSignal: '1100' }),
  wrong(b, 'bad-operation', '車間距離を急な操作の回答に入力', announce('hand', '10m')),
]
const arrive = (queueCause: string, queueState: string, queueMove: string) => ({
  queueCause,
  queueState,
  queueMove,
})
const queues: Example[] = [
  ...Object.entries({ law: '法令で停止', police: '警察官が停止を命令', danger: '危険を避けて停止' }).flatMap(
    ([reason, label]) =>
      ['front', 'line'].flatMap((state) => {
        const what = label + (state === 'line' ? '、後続の列' : '、先頭の車')
        return [
          block(
            q,
            reason + '-' + state + '-ahead',
            what + 'の前に割り込む',
            arrive(reason, state, 'insert'),
            { cut: 'insert' },
            reason === 'law' ? pass : undefined,
          ),
          block(
            q,
            reason + '-' + state + '-cross',
            what + 'の前を横切る',
            arrive(reason, state, 'across'),
            { cut: 'across' },
            reason === 'law' ? pass : undefined,
          ),
          ok(q, reason + '-' + state + '-side', what + 'と横に並ぶだけ', arrive(reason, state, 'side'), {
            cut: 'side',
          }),
        ]
      }),
  ),
  hold(q, 'jam', '渋滞という情報だけで停止理由は分からない', { queueCause: 'other' }),
  hold(q, 'state', '赤信号だが車の状況が分からない', { queueCause: 'law', queueState: 'other' }),
  hold(q, 'move', '列のすぐ横を通った後の動きが不明', arrive('law', 'line', 'other')),
  empty(q, 'reason', '前車が止まる理由の回答がない'),
  empty(q, 'row', '停止の理由は警察官の命令、車の状態は未確認', { queueCause: 'police' }),
  empty(q, 'after', '前車の横を通過した後の行動が未入力', { queueCause: 'danger', queueState: 'line' }),
  wrong(q, 'bad-reason', '止まる原因に台数を入力', { queueCause: 4 }),
  wrong(q, 'bad-row', '車の状態の代わりにバスの種別', { queueCause: 'law', queueState: 'express' }),
  wrong(q, 'bad-move', '動きの代わりに所要時間を入力', arrive('police', 'line', '10s')),
]
const speed = (rearMaximum: string, rearSlower: string) => ({ rearMaximum, rearSlower })
const high = { rearMaximum: 'higher' }
const tight = { yieldBands: 'absent', yieldRoom: 'tight' }
const gainCases: Example[] = [
  block(g, 'higher', '法定最高速度が高い車に追い付かれた', high, { banAccel: 1 }, pass),
  block(
    g,
    'same',
    '法定最高速度は同じだが、より遅い速度を続ける',
    speed('same', 'yes'),
    { banAccel: 1 },
    pass,
  ),
  block(g, 'continue', '相手の法定最高速度を特定できないが、より遅い速度で進む', speed('other', 'yes'), {
    banAccel: 1,
  }),
  ok(g, 'faster', '法定最高速度は同じか低く、より遅く走り続ける予定もない', speed('same', 'no'), {
    banAccel: 0,
  }),
  hold(g, 'later', '法定最高速度は同じだがその後の速度が未定', speed('same', 'other')),
  hold(g, 'unknown', '法定最高速度は不明で、より遅く進み続ける予定もない', speed('other', 'no')),
  hold(g, 'sign', '速度標識の数字しか分からない', speed('other', 'other')),
  empty(g, 'speed', 'どちらの法定最高速度が高いか未回答'),
  empty(g, 'same-later', '法定最高速度が同じで今後の速度が未入力', { rearMaximum: 'same' }),
  wrong(g, 'bad-speed', '法定最高速度の高低に制限速度を入力', { rearMaximum: 60 }),
  wrong(g, 'bad-later', '速さの比較に距離を入力', speed('same', '20m')),
]
const yieldCases: Example[] = [
  ok(y, 'bands', '車両通行帯のある道路で追い付かれた', { yieldBands: 'present' }, { yield: 'bands' }),
  ok(
    y,
    'room',
    '車両通行帯はないが中央までの間隔は十分',
    { yieldBands: 'absent', yieldRoom: 'room' },
    { yield: 'room' },
  ),
  ok(
    y,
    'higher',
    '車両通行帯も余地もなく法定最高速度の高い車が来た',
    { ...tight, ...high },
    { yield: 'left' },
    pass,
  ),
  ok(
    y,
    'same',
    '一方通行で右側端までの余地がなく遅く走り続ける',
    { ...tight, ...speed('same', 'yes') },
    { yield: 'left' },
    pass,
  ),
  ok(
    y,
    'continue',
    '法定最高速度の比較は不明だが遅く進み続ける',
    { ...tight, ...speed('other', 'yes') },
    { yield: 'left' },
  ),
  ok(
    y,
    'faster',
    '法定最高速度が同じか低く遅く走り続ける予定もない',
    { ...tight, ...speed('same', 'no') },
    { yield: 'speed' },
  ),
  hold(y, 'no-mark', '車線の数は分かるが車両通行帯の有無は不明', { yieldBands: 'other' }),
  hold(y, 'room-unknown', '一方通行で右側端までの余地が分からない', {
    yieldBands: 'absent',
    yieldRoom: 'other',
  }),
  hold(y, 'later', '車両通行帯も余地もないが今後の速度は不明', { ...tight, ...speed('same', 'other') }),
  hold(y, 'unknown', '法定最高速度が不明で、遅い速度も続けない', { ...tight, ...speed('other', 'no') }),
  hold(y, 'sign', '標識の数字しか分からない', { ...tight, ...speed('other', 'other') }),
  empty(y, 'band', '車両通行帯の有無が未入力'),
  empty(y, 'space', '車両通行帯なしで余地の回答待ち', { yieldBands: 'absent' }),
  empty(y, 'speed', '余地はないが追い付いた車との比較は未回答', tight),
  empty(y, 'next', '余地はなく法定最高速度が同じで今後の速度が未回答', { ...tight, rearMaximum: 'same' }),
  wrong(y, 'bad-band', '道路名を車両通行帯に入力', { yieldBands: 'bypass' }),
  wrong(y, 'bad-seat', '余地の代わりに車の色を入力', { yieldBands: 'absent', yieldRoom: 'red' }),
  wrong(y, 'bad-max', '速度比較の代わりに加速度を入力', { ...tight, rearMaximum: 4 }),
  wrong(y, 'bad-next', '今後の速度の比較に速度制限を入力', { ...tight, ...speed('same', '30') }),
]
// A stale answer is a bad raw record even if the visible part is legitimate.
const stale = [
  wrong('highgap', 'old-road', '教則の掲載外の速度に路面が残る', { gapSpeed: 90, gapSurface: 'rain' }),
  wrong('highgap', 'old-speed', '速度を60km/hに変更後もタイヤの回答が残る', {
    gapSpeed: 60,
    gapTyres: 'new',
  }),
  wrong('highgap', 'old-tyre', '積雪になっても新品タイヤの回答を使い回す', {
    gapSpeed: 80,
    gapSurface: 'other',
    gapTyres: 'new',
  }),
  wrong('tramstop', 'old-zone', '赤信号で止まっているのに乗降用の安全地帯の回答が残る', {
    tramStop: 'signal',
    tramZone: 'yes',
  }),
  wrong('tramstop', 'old-people', '安全地帯ありに直した後も乗客の回答を保持する', {
    tramStop: 'passengers',
    tramZone: 'yes',
    tramPeople: 'no',
  }),
  wrong('tramstop', 'old-gap', '乗降客がいるのに1.5mの数値を引き継ぐ', {
    tramStop: 'passengers',
    tramZone: 'no',
    tramPeople: 'yes',
    tramGap: 150,
  }),
  wrong('busstart', 'old-signal', '貸切バスを選び直しても路線バスの合図を残す', {
    busPosition: 'another',
    busSignal: 'light',
  }),
  wrong('busstart', 'old-brake', '発進の合図がなくても急制動の回答を残す', {
    busPosition: 'behind',
    busSignal: 'none',
    busAbrupt: 'brake',
  }),
  wrong('passcut', 'old-state', '停止理由が不明な車に後続車の回答を残す', {
    queueCause: 'other',
    queueState: 'line',
  }),
  wrong('passcut', 'old-move', '車列が分からないまま前を横切る動きが残る', {
    queueCause: 'police',
    queueState: 'other',
    queueMove: 'across',
  }),
  wrong('passgain', 'old-slower', '法定最高速度は相手が高いのに今後の回答が残る', {
    rearMaximum: 'higher',
    rearSlower: 'no',
  }),
  wrong('yieldpass', 'old-room', '通行帯ありに変更したのに通行の余地を残す', {
    yieldBands: 'present',
    yieldRoom: 'tight',
  }),
  wrong('yieldpass', 'old-max', '余地があるのに法定最高速度の回答が残る', {
    yieldBands: 'absent',
    yieldRoom: 'room',
    rearMaximum: 'same',
  }),
  wrong('yieldpass', 'old-slower', '法定最高速度が高い相手に今後の速度の回答が残る', {
    yieldBands: 'absent',
    yieldRoom: 'tight',
    rearMaximum: 'higher',
    rearSlower: 'no',
  }),
]
export const spacingExamples: Example[] = [
  ...distance,
  ...motor,
  ...tramCases,
  ...busCases,
  ...queues,
  ...gainCases,
  ...yieldCases,
  ...stale,
]
