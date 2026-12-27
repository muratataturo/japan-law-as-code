import { example as e, type Source, type Example } from './types.ts'
import type { Facts } from '../engine.ts'
import { passingSources } from '../rules/passing.ts'
const { prohibit, side, bicycle } = passingSources
const base: Source = {
  ...prohibit,
  note: '教則54ページの追越し、禁止場所と禁止される動作から普通車での設例を作成。',
}
const how: Source = {
  ...side,
  note: '教則55ページ。前車の位置と通行する側、追越し後の通行帯を確認する設例。',
}
const bikes: Source = {
  ...bicycle,
  note: '教則48ページの自転車と自動車の場面を設定し、追越しと進路を変えない追抜きを区別。',
}
const target: Source = {
  ...prohibit,
  note: '教則54ページの自動車・一般原付を追い越す場合の禁止を、場所ごとに確認。優先道路の例外は交差点だけ。',
}
const source: Source = {
  ...prohibit,
  note: '教則54ページのはみ出し禁止の標識・標示を参照。法17条の条件のうち規制の有無を確認する設例。',
}
const kind = 'passkind',
  zone = 'passzone',
  centre = 'passcentre',
  direction = 'passside',
  double = 'passdouble',
  lane = 'passkeep'
const empty = (rule: string, id: string, title: string, f: Facts = {}) =>
  e(rule, id, title, 'edge', f, 'missing')
const wrong = (rule: string, id: string, title: string, f: Facts) =>
  e(rule, id, title, 'invalid', f, 'invalid')
const hold = (rule: string, id: string, title: string, f: Facts) =>
  e(rule, id, title, 'exception', f, 'review')
const yes = (rule: string, id: string, title: string, f: Facts, v: Facts, s?: Source) =>
  e(rule, id, title, s ? 'table' : 'ordinary', f, 'calculated', v, s)
const block = (rule: string, id: string, title: string, f: Facts, v: Facts, s?: Source) =>
  e(rule, id, title, s ? 'table' : 'edge', f, 'unmet', v, s)
const actions = [
  yes(
    kind,
    'move',
    '前車に追い付き、進路を変えてその横から前に出る',
    { passAction: 'move' },
    { kind: 'pass' },
    base,
  ),
  yes(
    kind,
    'straight',
    '自転車に追い付き、進路を変えずに前へ出る',
    { passAction: 'along' },
    { kind: 'along' },
    bikes,
  ),
  yes(kind, 'beside', '前車の横に並んだところで前に出ていない', { passAction: 'beside' }, { kind: 'beside' }),
  hold(kind, 'parked', '止まった車のそばを通過する', { passAction: 'other' }),
  empty(kind, 'missing', '「抜く」とだけ記載し進路変更の有無がない'),
  wrong(kind, 'invalid', '車線の色を横の通り方の代わりに入力', { passAction: 'white' }),
]
const loc = (passPlace: string): Facts => ({ passPlace, passTarget: 'motor' })
const at = (p: string, passDistance: number): Facts => ({ ...loc(p), passDistance })
const junction = (cm: number, passPriority: string) => ({ ...at('junction', cm), passPriority })
const tunnel = (tunnelBands: string) => ({ ...loc('tunnel'), tunnelBands })
const named: Record<string, string> = {
  sign: '標識等で追越し禁止の区間',
  corner: '曲がり角付近',
  crest: '上り坂の頂上付近',
  down: '急な下り坂',
}
const places: Example[] = [
  ...Object.entries(named).map(([p, t]) =>
    block(zone, p, t + 'で乗用車を追い越す', loc(p), { zone: p }, target),
  ),
  block(zone, 'tunnel', 'トンネル内に車両通行帯がない', tunnel('absent'), { zone: 'tunnel' }, target),
  yes(
    zone,
    'bands',
    '車両通行帯があるトンネル。別の禁止は別に確認',
    tunnel('present'),
    { zone: 'bands' },
    target,
  ),
  hold(zone, 'maybe-tunnel', '中央線は見えるがトンネルの通行帯が不明', tunnel('other')),
  empty(zone, 'tunnel-info', 'トンネルの車両通行帯を確認していない', loc('tunnel')),
  ...[
    ['junction', '交差点'],
    ['rail', '踏切'],
    ['cross', '横断歩道・自転車横断帯'],
  ].flatMap(([p, label]) => [
    ...[0, 1, 1499, 2500, 2999, 3000].map((cm) =>
      block(
        zone,
        p + '-' + cm,
        label + (cm ? 'の手前' + cm + 'cm' : 'の上') + 'で前車を追い越す',
        p === 'junction' ? junction(cm, 'ordinary') : at(p, cm),
        { zone: p },
        cm === 3000 || cm === 0 ? target : undefined,
      ),
    ),
    ...[3001, 3100, 100000].map((cm) =>
      yes(zone, p + '-' + cm, label + 'の手前' + cm + 'cm。範囲の外にいる時点で確認', at(p, cm), {
        zone: 'far',
      }),
    ),
    yes(
      zone,
      p + '-cycle',
      label + '付近で自転車を追い越す場合の法30条だけを確認',
      { passPlace: p, passTarget: 'small' },
      { zone: 'small' },
    ),
    empty(zone, p + '-target', label + 'で追い越す相手の種類が未入力', { passPlace: p }),
    empty(zone, p + '-distance', label + 'までの距離が未入力', loc(p)),
  ]),
  ...[
    ['designated', '優先道路の標識がある'],
    ['through', '中央線が交差点内に続く'],
  ].flatMap(([key, label]) =>
    [0, 2500, 2999, 3000].map((cm) =>
      yes(
        zone,
        'priority-' + key + '-' + cm,
        label + '交差点の手前' + cm + 'cm',
        junction(cm, key),
        { zone: 'priority' },
        key === 'designated' && cm === 3000 ? target : undefined,
      ),
    ),
  ),
  empty(zone, 'priority', '道幅の情報だけで優先道路と決めない', at('junction', 3000)),
  empty(zone, 'place', '普通車を追い越す場所が未入力', { passTarget: 'motor' }),
  empty(zone, 'missing', '追越しの場所と相手の情報がない'),
  hold(zone, 'priority-check', '優先道路の指定が確認できない', junction(3000, 'other')),
  hold(zone, 'other', '通過した後の距離や、坂の途中の状況が確認できない', { passPlace: 'other' }),
  hold(zone, 'unknown', '相手が一般原付か特定小型原付か確認できない', {
    passPlace: 'junction',
    passTarget: 'other',
  }),
  wrong(zone, 'negative', '交差点を通過した距離に負数を入力', at('junction', -1)),
  wrong(zone, 'decimal', 'センチメートル未満を丸めない', at('rail', 3000.1)),
  wrong(zone, 'large', '入力範囲を超えた横断歩道までの距離', at('cross', 100001)),
  wrong(zone, 'unit', '距離欄に対応していない単位を入力', { ...loc('rail'), passDistance: '30ft' }),
  wrong(zone, 'target-type', '定義していない相手の種類', { passPlace: 'corner', passTarget: 'car' }),
  wrong(zone, 'bad-priority', '道路の広さを優先道路の指定と誤って入力', junction(0, 'wide')),
  wrong(zone, 'bad-place', '道路の通行帯数を場所に入力', loc('two')),
  wrong(zone, 'bad-lanes', 'トンネルの通行帯欄に車線の色を入力', tunnel('yellow')),
]
const road = { centreMark: 'free' }
const narrow = (leftWidth: number) => ({ ...road, leftWidth })
const visible = (cm: number) => ({ ...narrow(cm), passView: 'visible' })
const safe = (cm: number) => ({ ...visible(cm), passConflict: 'clear' })
const centres: Example[] = [
  block(
    centre,
    'yellow',
    '追越しのためのはみ出し禁止が自分側にある',
    { centreMark: 'forbid' },
    { centre: 'mark' },
    source,
  ),
  ...[250, 399, 450, 500, 550, 590, 599].map((w) =>
    yes(centre, 'left-' + w, '左側部分' + w + 'cm。規制なし、見通せて反対交通を妨げない', safe(w), {
      centre: 'narrow',
    }),
  ),
  ...[600, 601, 650, 1000, 10000].map((w) =>
    block(centre, 'left-' + w, '左側部分' + w + 'cm。6m未満ではない', narrow(w), { centre: 'width' }),
  ),
  block(centre, 'hidden', '5mで見通しがない', { ...narrow(500), passView: 'hidden' }, { centre: 'view' }),
  block(
    centre,
    'risk',
    '599cmで対向車に影響するおそれあり',
    { ...visible(599), passConflict: 'risk' },
    { centre: 'risk' },
  ),
  hold(centre, 'paint', '自分側の中央線の規制不明', { centreMark: 'other' }),
  hold(centre, 'visibility', '右側が見通せるか不明', { ...narrow(599), passView: 'other' }),
  hold(centre, 'opposing', '対向車を妨げないか不明', { ...visible(599), passConflict: 'other' }),
  empty(centre, 'missing', '自分側の規制をまだ確認していない'),
  empty(centre, 'width', '道の全幅は分かるが左側の幅が不明', road),
  empty(centre, 'view', '左側5mで見通しを未確認', narrow(500)),
  empty(centre, 'clear', '対向車への影響を未確認', visible(500)),
  wrong(centre, 'zero', '幅員0cmを入力', narrow(0)),
  wrong(centre, 'decimal', '幅員がセンチメートル単位でない', narrow(599.9)),
  wrong(centre, 'upper', '幅員が入力範囲を超える', narrow(10001)),
  wrong(centre, 'bad-mark', '規制の欄に線の種類だけを入力', { centreMark: 'solid' }),
  wrong(centre, 'bad-view', '見通しの回答に数値', { ...narrow(500), passView: 1 }),
  wrong(centre, 'bad-traffic', '対向車の影響を不正な語で入力', { ...visible(500), passConflict: 'enough' }),
]

const sides = [
  yes(
    direction,
    'normal',
    '進行中の通常の前車の右を通る',
    { frontPosition: 'ordinary' },
    { side: 'right' },
    how,
  ),
  yes(
    direction,
    'moved',
    '法定位置に寄り終えて右折する前車の左を通る',
    { frontPosition: 'positioned' },
    { side: 'left' },
    how,
  ),
  hold(direction, 'moving', '右折で右側へ進路を変えようとしている途中', { frontPosition: 'moving' }),
  yes(
    direction,
    'tram',
    '軌道が左端に寄っていない路面電車',
    { frontPosition: 'tram' },
    { side: 'left' },
    how,
  ),
  yes(direction, 'edge', '軌道が左端に寄っている路面電車', { frontPosition: 'edge' }, { side: 'exception' }),
  hold(direction, 'unknown', '前車の位置は分からず合図だけを確認', { frontPosition: 'other' }),
  empty(direction, 'missing', '追越しの方向だけを質問'),
  wrong(direction, 'bad-position', '右の方向指示器だけを位置欄に入力', { frontPosition: 'blink' }),
]
const doubles = [
  block(
    double,
    'car',
    '自動車を追い越そうとする前車をさらに追い越す',
    { doubleTarget: 'car' },
    { double: 'blocked' },
    base,
  ),
  block(
    double,
    'trolley',
    'トロリーバスを追い越そうとする前車',
    { doubleTarget: 'trolley' },
    { double: 'blocked' },
  ),
  yes(double, 'moped', '前車が追い越す相手が原動機付自転車', { doubleTarget: 'moped' }, { double: 'type' }),
  yes(double, 'cycle', '前車が追い越す相手が自転車', { doubleTarget: 'cycle' }, { double: 'type' }),
  yes(double, 'none', '前車は追越しをしようとしていない', { doubleTarget: 'none' }, { double: 'none' }),
  hold(double, 'unknown', '前車が追い越そうとする車の種類を確認できない', { doubleTarget: 'other' }),
  empty(double, 'missing', '自分が追い越そうとする相手の種類しか分からない'),
  wrong(double, 'tram', '路面電車をトロリーバスのつもりで入力', { doubleTarget: 'tram' }),
]
const bands = (passBands: string, bandAction: string): Facts => ({ passBands, bandAction })
const many = (a: string, slowBlock: string): Facts => ({ ...bands('many', a), slowBlock })
const lanes = [
  ...[
    ['two', '2通行帯'],
    ['many', '3通行帯以上'],
  ].flatMap(([k, t]) => [
    yes(lane, k + '-start', t + '・追越しに使う直近右側の通行帯', bands(k, 'start'), { band: 'next' }),
    empty(lane, k + '-action', t + '・右側に出る理由が未入力', { passBands: k }),
    hold(lane, k + '-reason', t + '・緊急の回避か確認が必要', bands(k, 'other')),
  ]),
  ...[
    ['finish', '追越しを終えた後'],
    ['cruise', '通常の走行'],
  ].flatMap(([k, t]) => [
    yes(
      lane,
      'two-' + k,
      '2通行帯で' + t,
      bands('two', k),
      { band: 'left' },
      k === 'finish' ? how : undefined,
    ),
    yes(lane, 'many-' + k, '3通行帯以上で' + t + '。著しい低速による妨害なし', many(k, 'no'), {
      band: 'except',
    }),
    yes(lane, 'slow-' + k, '3通行帯以上で' + t + '。著しい低速で他車を妨げる', many(k, 'yes'), {
      band: 'slow',
    }),
    empty(lane, 'check-' + k, '3通行帯以上で' + t + '。遅い速度の影響を未入力', bands('many', k)),
    hold(lane, 'uncertain-' + k, '3通行帯以上で' + t + '。周囲への影響を確定できない', many(k, 'other')),
  ]),
  hold(lane, 'special', '通行区分に別の指定がある', { passBands: 'special' }),
  hold(lane, 'unclear', '道路の広さだけで通行帯を判断しない', { passBands: 'other' }),
  empty(lane, 'missing', '片側の通行帯の数が未入力'),
  wrong(lane, 'bad-count', '片側の台数を入力', { passBands: 3 }),
  wrong(lane, 'bad-action', '通行帯の数を理由欄に入力', bands('two', 'two')),
  wrong(lane, 'bad-speed', '速度だけで妨害を決めない', many('cruise', '40')),
]
const stale = [
  wrong('passzone', 'old-target', '対象外の場所に前車の種類が残っている', {
    passPlace: 'other',
    passTarget: 'motor',
  }),
  wrong('passzone', 'old-small', '追越しの相手を自転車に変更しても距離が残っている', {
    passPlace: 'rail',
    passTarget: 'small',
    passDistance: 100,
  }),
  wrong('passzone', 'old-distance', '場所をトンネルに変えても距離が残っている', {
    passPlace: 'tunnel',
    passTarget: 'motor',
    tunnelBands: 'absent',
    passDistance: 7,
  }),
  wrong('passzone', 'old-rail', '踏切に交差点の優先道路の根拠を残している', {
    passPlace: 'rail',
    passTarget: 'motor',
    passDistance: 3000,
    passPriority: 'through',
  }),
  wrong('passzone', 'old-priority', '交差点から30mを超えても優先の根拠が残っている', {
    passPlace: 'junction',
    passTarget: 'motor',
    passDistance: 3001,
    passPriority: 'designated',
  }),
  wrong('passzone', 'old-bands', '交差点にトンネルの通行帯の回答を残している', {
    passPlace: 'junction',
    passTarget: 'motor',
    passDistance: 2999,
    passPriority: 'ordinary',
    tunnelBands: 'present',
  }),
  wrong('passcentre', 'old-width', 'はみ出し禁止に直した後も左側部分の幅員が残っている', {
    centreMark: 'forbid',
    leftWidth: 450,
  }),
  wrong('passcentre', 'old-view', '左側部分を6mに変更しても見通しが残っている', {
    centreMark: 'free',
    leftWidth: 600,
    passView: 'visible',
  }),
  wrong('passcentre', 'old-risk', '見通せない状況に変えても対向車の回答が残っている', {
    centreMark: 'free',
    leftWidth: 599,
    passView: 'hidden',
    passConflict: 'clear',
  }),
  wrong('passkeep', 'old-start', '指定通行区分ありに変更しても動作が残っている', {
    passBands: 'special',
    bandAction: 'start',
  }),
  wrong('passkeep', 'old-slow', '開始時の質問に通常走行の速度・妨害の回答を残している', {
    passBands: 'many',
    bandAction: 'start',
    slowBlock: 'yes',
  }),
]
const paired = [
  yes(
    'crosspass',
    'near-ten',
    '横断歩道の手前10m。普通車を追い越すため進路変更',
    { distance: 1000, action: 'change' },
    { banned: 1, limit: 3000 },
  ),
  yes(
    'crosspass',
    'near-edge',
    '一般原付の追越しのため自転車横断帯の手前30mで進路変更',
    { distance: 3000, action: 'change' },
    { banned: 1, limit: 3000 },
  ),
  yes(
    'crosspass',
    'near-extra',
    '横断歩道手前30m1cm。普通車を追い越すため進路変更',
    { distance: 3001, action: 'change' },
    { banned: 0, limit: 3000 },
  ),
  yes(
    'crosspass',
    'near-far',
    '横断歩道手前31m。普通車を追い越すため進路変更',
    { distance: 3100, action: 'change' },
    { banned: 0, limit: 3000 },
  ),
]
export const passingExamples = [
  ...stale,
  ...paired,
  ...actions,
  ...places,
  ...centres,
  ...sides,
  ...doubles,
  ...lanes,
]
