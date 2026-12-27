import { example as e, type Source } from './types.ts'
import type { Facts } from '../engine.ts'
import { manoeuvreSources } from '../rules/manoeuvres.ts'
const { signal, change, position, outside, circle, advance } = manoeuvreSources
const indicators = {
  ...signal,
  note: '教則の動作と合図の表に基づく普通車の例。教則の「約3秒」は道路交通法施行令21条の3秒で照合。',
}
const exits = { ...circle, note: '標識で指定された環状交差点で、出ようとする出口を変えて照合。' }
const mark = { ...change, note: '同一方向の車両通行帯を横切る普通車を想定。禁止や例外の成否だけを確認する。' }
const approach = { ...position, note: '普通乗用車で通常の交差点を曲がる際に寄る位置を確認。' }
const lot = { ...outside, note: '道路沿いにある駐車場に入る普通車を想定。' }
function table(
  rule: string,
  id: string,
  title: string,
  facts: Facts,
  expected: Facts,
  source: Source = indicators,
) {
  return e(rule, id, title, 'table', facts, 'calculated', expected, source)
}
function bad(rule: string, id: string, title: string, facts: Facts) {
  return e(rule, id, title, 'invalid', facts, 'invalid')
}
function hold(rule: string, id: string, title: string, facts: Facts) {
  return e(rule, id, title, 'exception', facts, 'review')
}
const turn = 'sigturn',
  shift = 'siglane',
  ring = 'siground',
  lamp = 'siglamp',
  speed = 'sigscale'
export const distancePage = {
  title: '佐賀県警察「追突事故を起こさないために」3秒間に進む距離の表',
  url: 'https://www.police.pref.saga.jp/koutsu/jikoboshi/_6705.html',
}
const published = new Map([
  [40, '33.33'],
  [50, '41.67'],
  [60, '50.01'],
])
const distances = [
  [1, 8, 1080],
  [2, 17, 540],
  [3, 25, 360],
  [5, 42, 216],
  [6, 50, 180],
  [9, 75, 120],
  [10, 83, 108],
  [12, 100, 90],
  [15, 125, 72],
  [18, 150, 60],
  [20, 167, 54],
  [25, 208, 43],
  [30, 250, 36],
  [33, 275, 33],
  [34, 283, 32],
  [35, 292, 31],
  [36, 300, 30],
  [37, 308, 29],
  [38, 317, 28],
  [40, 333, 27],
  [45, 375, 24],
  [48, 400, 23],
  [50, 417, 22],
  [55, 458, 20],
  [60, 500, 18],
  [65, 542, 17],
  [70, 583, 15],
  [72, 600, 15],
  [75, 625, 14],
  [80, 667, 14],
  [85, 708, 13],
  [90, 750, 12],
  [95, 792, 11],
  [99, 825, 11],
  [100, 833, 11],
  [108, 900, 10],
  [110, 917, 10],
  [118, 983, 9],
  [119, 992, 9],
  [120, 1000, 9],
] as const
const incomplete = [
  e(turn, 'blank', '曲がる場所と方向を聞き返す', 'edge', {}, 'missing'),
  e(shift, 'blank', '進路を変える向きを聞き返す', 'edge', {}, 'missing'),
  e(ring, 'blank', '出たい出口の順番を確認', 'edge', {}, 'missing'),
  e(lamp, 'blank', '手や灯火で知らせたい動作を確認', 'edge', {}, 'missing'),
  e(speed, 'blank', '一定と仮定する速度がない', 'edge', {}, 'missing'),
]
const signalCases = [
  ...incomplete,
  table(
    turn,
    'left',
    '通常の交差点で左折',
    { indicatorTurn: 'left' },
    { side: 'left', origin: 'edge', metres: 30 },
  ),
  table(
    turn,
    'right',
    '通常の交差点で右折',
    { indicatorTurn: 'right' },
    { side: 'right', origin: 'edge', metres: 30 },
  ),
  table(
    turn,
    'lot-left',
    '左折で道路沿いの駐車場へ',
    { indicatorTurn: 'outLeft' },
    { side: 'left', origin: 'place', metres: 30 },
  ),
  table(
    turn,
    'lot-right',
    '右折で道路沿いの敷地へ',
    { indicatorTurn: 'outRight' },
    { side: 'right', origin: 'place', metres: 30 },
  ),
  table(
    turn,
    'uturn',
    '転回をする地点を基準に右の合図',
    { indicatorTurn: 'uturn' },
    { side: 'right', origin: 'return', metres: 30 },
  ),
  hold(turn, 'uncertain', '曲がる場所や動作を未確認', { indicatorTurn: 'other' }),
  bad(turn, 'back', '後退を転回として扱わない', { indicatorTurn: 'back' }),
  table(shift, 'left', '左に寄る進路変更', { signalLane: 'left' }, { side: 'left', seconds: 3 }),
  table(shift, 'right', '進路を右へ移す', { signalLane: 'right' }, { side: 'right', seconds: 3 }),
  table(shift, 'either', '左右に共通の時期', { signalLane: 'either' }, { side: 'either', seconds: 3 }),
  hold(shift, 'unsure', '進路変更に当たるか不明', { signalLane: 'other' }),
  bad(shift, 'turn', '右左折を進路変更に入力', { signalLane: 'turn' }),
  table(ring, 'first', '進入直後の出口', { ringExit: 'first' }, { side: 'left', moment: 'first' }, exits),
  table(ring, 'later', '2つ目以降の出口', { ringExit: 'later' }, { side: 'left', moment: 'later' }, exits),
  table(
    ring,
    'both',
    '最初と2つ目以降で使い分ける',
    { ringExit: 'both' },
    { side: 'left', moment: 'both' },
    exits,
  ),
  hold(ring, 'rotary', '単なる駅前ロータリーか不明', { ringExit: 'other' }),
  bad(ring, 'nonexit', '右という向きだけを指定', { ringExit: 'right' }),
  table(
    lamp,
    'left',
    '左折・左への進路変更の手と灯火',
    { signalTask: 'left' },
    { lamp: 'left', moment: 'turnOrLane' },
  ),
  table(
    lamp,
    'right',
    '右折・転回・右への進路変更の手と灯火',
    { signalTask: 'right' },
    { lamp: 'right', moment: 'turnOrLane' },
  ),
  table(lamp, 'exit', '環状交差点の出口の合図', { signalTask: 'exit' }, { lamp: 'left', moment: 'exit' }),
  table(
    lamp,
    'brake',
    '停止の合図は動作をしようとする時',
    { signalTask: 'stop' },
    { lamp: 'brake', moment: 'action' },
  ),
  table(lamp, 'slow', '徐行の際のブレーキ灯', { signalTask: 'slow' }, { lamp: 'brake', moment: 'action' }),
  table(
    lamp,
    'back',
    '後退の合図は手のひらを後ろに向けて前後へ',
    { signalTask: 'back' },
    { lamp: 'reverse', moment: 'action' },
  ),
  hold(lamp, 'unknown', '動作が不明なら点灯方法を決めない', { signalTask: 'other' }),
  bad(lamp, 'invalid', '駐車を直接入力', { signalTask: 'park' }),
  ...distances.map(([v, d, t]) =>
    e(
      speed,
      'v' + v,
      '時速' + v + 'kmと仮定した3秒と30mの比較',
      published.has(v) ? 'table' : [1, 35, 36, 37, 48, 120].includes(v) ? 'edge' : 'ordinary',
      { signalSpeed: v },
      'calculated',
      { distanceTenths: d, timeTenths: t, relation: d === 300 ? 'equal' : d < 300 ? 'shorter' : 'longer' },
      published.has(v)
        ? {
            ...distancePage,
            note:
              '県警の表の3秒分は' +
              published.get(v) +
              'm。1秒の掲載値を3倍すると一致します。実装は途中で丸めずに最終値の小数第1位を照合します。30mの所要時間は独自に計算し、車間距離の当否は扱いません。',
          }
        : undefined,
    ),
  ),
  bad(speed, 'zero', '停車中は換算対象外', { signalSpeed: 0 }),
  bad(speed, 'excess', '121km/hは範囲を超える', { signalSpeed: 121 }),
  bad(speed, 'negative', '負の速度', { signalSpeed: -1 }),
  bad(speed, 'decimal', '小数は切り捨てない', { signalSpeed: 36.5 }),
]

const lane = 'lanechange',
  path = 'turnpath',
  duty = 'laneassist'
const need = { lanePurpose: 'reason' }
const safe = { ...need, laneDanger: 'clear' }
const yellow = (laneException: string, laneLine = 'yellow') => ({ ...safe, laneLine, laneException })
const lineCases = [
  e(lane, 'blank', '必要性から順に確認', 'edge', {}, 'missing'),
  e(lane, 'no-rear', '必要性だけ確認できている', 'edge', need, 'missing'),
  e(lane, 'no-mark', '変更地点の標示をまだ確認していない', 'edge', safe, 'missing'),
  e(
    lane,
    'no-yellow',
    '単独の黄色の実線で越える理由を確認',
    'edge',
    { ...safe, laneLine: 'yellow' },
    'missing',
  ),
  e(
    lane,
    'no-parallel',
    '黄白の自分側が黄でも越える理由を確認',
    'edge',
    { ...safe, laneLine: 'parallel' },
    'missing',
  ),
  e(
    lane,
    'only-mark',
    '線の種類だけでは必要性や危険を推測しない',
    'edge',
    { laneLine: 'parallel' },
    'missing',
  ),
  e(lane, 'idle', '理由もなく頻繁に車線を変える', 'ordinary', { lanePurpose: 'idle' }, 'unmet', {
    reason: 'idle',
  }),
  e(
    lane,
    'unsafe',
    '後ろの車に急ハンドルをさせるおそれ',
    'table',
    { ...need, laneDanger: 'danger' },
    'unmet',
    { reason: 'danger' },
    mark,
  ),
  table(
    lane,
    'clear',
    '自分側に禁止の標示はなく後方への影響も確認',
    { ...safe, laneLine: 'none' },
    { reason: 'clear' },
    mark,
  ),
  ...(['yellow', 'parallel'] as const).flatMap((line) => {
    const intro = line === 'yellow' ? '黄色の実線' : '自分側が黄の二重線'
    return [
      e(
        lane,
        line + '-normal',
        intro + 'をまたいで右折車線へ',
        'table',
        yellow('normal', line),
        'unmet',
        { reason: 'line' },
        mark,
      ),
      e(
        lane,
        line + '-works',
        intro + 'で工事のため通行帯が使えない',
        'exception',
        yellow('blocked', line),
        'calculated',
        { reason: 'blocked' },
      ),
      e(
        lane,
        line + '-emergency',
        intro + 'で法40条に従って寄る',
        'exception',
        yellow('yield', line),
        'calculated',
        { reason: 'yield' },
      ),
      e(
        lane,
        line + '-return',
        intro + 'で障害を過ぎ通行区分に戻る',
        'exception',
        yellow('return', line),
        'calculated',
        { reason: 'return' },
      ),
      hold(lane, line + '-check', intro + 'を越える理由を未確認', yellow('other', line)),
    ]
  }),
  hold(lane, 'purpose', '変更する理由の確認が必要', { lanePurpose: 'other' }),
  hold(lane, 'uncertain', '後方の車両等への影響が不明', { ...need, laneDanger: 'other' }),
  hold(lane, 'line', '黄線の意味が特定できない', { ...safe, laneLine: 'other' }),
  hold(lane, 'center', '対向車線へのはみ出しは別の規定', { ...safe, laneLine: 'center' }),
  e(
    lane,
    'ahead',
    '進路変更禁止の予告だけを見た',
    'table',
    { ...safe, laneLine: 'ahead' },
    'review',
    {},
    {
      ...advance,
      note: '注意喚起の表示しか確認できていないと仮定。実際に進路変更をする箇所の規制は未確認。',
    },
  ),
  bad(lane, 'old-purpose', '必要性を訂正後に後方の情報を残した', {
    lanePurpose: 'idle',
    laneDanger: 'clear',
  }),
  bad(lane, 'old-line', '後続車への危険があるのに例外で上書き', { ...yellow('yield'), laneDanger: 'danger' }),
  bad(lane, 'old-exception', '標示がない区間に例外を適用', yellow('blocked', 'none')),
  bad(lane, 'other-line', '選択肢にない区分を入力', { ...safe, laneLine: 'blue' }),
]
const plain = (turnPlace: string) => ({ turnPlace, turnArrows: 'plain' })
const right = (turnStreet: string) => ({ ...plain('right'), turnStreet })
const out = (turnStreet: string) => ({ turnPlace: 'outRight', turnStreet })
const pathCases = [
  e(path, 'blank', '方向と場所を確認', 'edge', {}, 'missing'),
  e(path, 'no-sign', '左折でも指定を確認', 'edge', { turnPlace: 'left' }, 'missing'),
  e(path, 'no-street', '通常の右折の手前の道路が未確認', 'edge', plain('right'), 'missing'),
  e(path, 'no-before', '敷地へ右折する手前の道路が未確認', 'edge', { turnPlace: 'outRight' }, 'missing'),
  table(
    path,
    'left',
    '交差点の左折はできる限り左端に沿う',
    plain('left'),
    { approach: 'left', path: 'edge' },
    approach,
  ),
  table(
    path,
    'two',
    '対面通行から交差点を右折',
    right('two'),
    { approach: 'middle', path: 'near' },
    approach,
  ),
  table(
    path,
    'one',
    '一方通行から交差点を右折',
    right('one'),
    { approach: 'right', path: 'inside' },
    approach,
  ),
  table(path, 'exit-left', '道路外へ左折', { turnPlace: 'outLeft' }, { approach: 'left', path: 'exit' }, lot),
  table(
    path,
    'exit-two',
    '対面通行から右折して駐車場へ',
    out('two'),
    { approach: 'middle', path: 'exit' },
    lot,
  ),
  table(path, 'exit-one', '一方通行から右折して店舗へ', out('one'), { approach: 'right', path: 'exit' }, lot),
  table(
    path,
    'round',
    '標識で指定された環状交差点に入る',
    { turnPlace: 'circle' },
    { approach: 'left', path: 'circle' },
    exits,
  ),
  ...(['left', 'right'] as const).flatMap((t) => [
    e(
      path,
      t + '-arrows',
      (t === 'left' ? '左' : '右') + '折の指定通行区分がある',
      'exception',
      { turnPlace: t, turnArrows: 'arrows' },
      'calculated',
      { approach: 'marked', path: 'marked' },
    ),
    hold(path, t + '-unsure', (t === 'left' ? '左' : '右') + '折する場所の指定通行区分が不明', {
      turnPlace: t,
      turnArrows: 'other',
    }),
  ]),
  hold(path, 'unknown', '場所や方向が未確認', { turnPlace: 'other' }),
  hold(path, 'unknown-street', '交差点の手前が一方通行か不明', right('other')),
  hold(path, 'unknown-out', '敷地に入る前の道の一方通行を確認', out('other')),
  bad(path, 'old-street', '左折に変更して手前の道路区分が残った', { ...plain('left'), turnStreet: 'one' }),
  bad(path, 'old-arrows', '道路外へ出る時に交差点の情報を残した', { ...out('one'), turnArrows: 'arrows' }),
  bad(path, 'old-mark', '指定に従うのに不要な条件を指定', { ...right('one'), turnArrows: 'arrows' }),
  bad(path, 'nonchoice', '未定義の場所を指定', { turnPlace: 'station' }),
]
const dutyCases = [
  e(duty, 'blank', 'まず前車の動作を確認', 'edge', {}, 'missing'),
  e(duty, 'no-signal', '前車の合図が未入力', 'edge', { followMove: 'exit' }, 'missing'),
  e(
    duty,
    'no-abrupt',
    '合図して指定の通行帯へ寄る前車と急操作の確認',
    'edge',
    { followMove: 'arrow', followSign: 'seen' },
    'missing',
  ),
  ...(
    [
      ['cross', '交差点で右折する前車'],
      ['exit', '敷地へ入る前車'],
      ['arrow', '指定通行区分に従う前車'],
    ] as const
  ).flatMap(([followMove, label]) => {
    const sign = { followMove, followSign: 'seen' }
    return [
      e(
        duty,
        followMove + '-seen',
        label + 'が合図をした',
        followMove === 'exit' ? 'table' : 'ordinary',
        { ...sign, followAbrupt: 'no' },
        'calculated',
        { duty: 'protect' },
        followMove === 'exit'
          ? {
              ...outside,
              note: '道路外に出ようとする前車が所定の位置に寄る合図をし、後車が急に進路を変えたり減速したりせずに済む例。',
            }
          : undefined,
      ),
      e(
        duty,
        followMove + '-abrupt',
        label + 'に譲ると急な操作が必要',
        followMove === 'exit' ? 'table' : 'exception',
        { ...sign, followAbrupt: 'yes' },
        'calculated',
        { duty: 'abrupt' },
        followMove === 'exit'
          ? {
              ...outside,
              note: '道路外に出ようとする前車が所定の位置に寄る合図をしても、後車に急な操作が必要な例外を照合。',
            }
          : undefined,
      ),
      e(
        duty,
        followMove + '-none',
        label + 'が合図をしなかった',
        'edge',
        { followMove, followSign: 'none' },
        'calculated',
        { duty: 'none' },
      ),
      hold(duty, followMove + '-unknown', label + 'の合図が不明', { followMove, followSign: 'other' }),
      hold(duty, followMove + '-brake', label + 'のため急操作が必要か不明', {
        ...sign,
        followAbrupt: 'other',
      }),
    ]
  }),
  e(
    duty,
    'ordinary',
    'いずれの特則にも当たらない車線変更',
    'ordinary',
    { followMove: 'ordinary' },
    'calculated',
    { duty: 'ordinary' },
  ),
  hold(duty, 'move', '前の車の動作を未確認', { followMove: 'other' }),
  bad(duty, 'old-sign', '通常の変更に切り替えて情報を残した', { followMove: 'ordinary', followSign: 'seen' }),
  bad(duty, 'old-operation', '合図なしに訂正して急操作の情報が残った', {
    followMove: 'cross',
    followSign: 'none',
    followAbrupt: 'no',
  }),
  bad(duty, 'invalid', '定義にない理由で入力', { followMove: 'yield' }),
]
export const manoeuvreExamples = [...signalCases, ...lineCases, ...pathCases, ...dutyCases]
