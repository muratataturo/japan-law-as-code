import { example, type Example, type Source, type ExampleKind } from './types.ts'
import type { Facts, Status } from '../engine.ts'
import { scheduleRefs } from '../traffic-grid.ts'
const table: Source = {
  title: '警視庁「反則行為の種別及び反則金一覧表」',
  url: scheduleRefs.fines,
  note: '違反名と車種で選んだ欄を千円単位から円単位に直した設例です。点数は通常の基礎点数表と照合し、事故などの付加点数を加えません。',
}
const cycle: Source = {
  title: '警察庁「自転車ポータルサイト」よくある質問',
  url: scheduleRefs.bicycle,
  note: '16歳以上の自転車について運転免許の点数が付かない扱いを確認します。反則金額は警視庁一覧表の軽車両の列で照合します。',
}
type Spec = { id: string; rows: [string, string, number[], number][] }
// Hand transcription, in yen. Vehicle order is fixed here, independent of the UI.
const cases: Spec[] = [
  {
    id: 'sigrate',
    rows: [
      ['red', '赤色・黄色の灯火など', [9000, 12000, 7000, 6000, 6000, 6000], 2],
      ['flash', '点滅信号', [7000, 9000, 6000, 5000, 5000, 5000], 2],
    ],
  },
  {
    id: 'stoprate',
    rows: [
      ['sign', '「止まれ」の指定場所', [7000, 9000, 6000, 5000, 5000, 5000], 2],
      ['rail', '踏切での不停止・確認不足', [9000, 12000, 7000, 6000, 6000, 6000], 2],
      ['gate', '遮断・警報時の踏切立入り', [12000, 15000, 9000, 7000, 7000, 7000], 2],
    ],
  },
  {
    id: 'gaprate',
    rows: [
      ['street', '一般道路', [6000, 7000, 6000, 5000, 5000, 5000], 1],
      ['express', '高速道路', [9000, 12000, 7000, 6000, 0, 0], 2],
    ],
  },
  {
    id: 'winkrate',
    rows: [
      ['omitted', '必要な合図をしない', [6000, 7000, 6000, 5000, 5000, 5000], 1],
      ['misused', '不要な合図・消し忘れなど', [6000, 7000, 6000, 5000, 5000, 5000], 1],
    ],
  },
  { id: 'walkrate', rows: [['ped', '横断歩行者等妨害等', [9000, 12000, 7000, 6000, 6000, 6000], 2]] },
  { id: 'passrate', rows: [['pass', '追越し違反', [9000, 12000, 7000, 6000, 6000, 6000], 2]] },
  { id: 'cutrate', rows: [['cut', '割込み等', [6000, 7000, 6000, 5000, 5000, 5000], 1]] },
  { id: 'busrate', rows: [['bus', '乗合自動車発進妨害', [6000, 7000, 6000, 5000, 5000, 5000], 1]] },
  { id: 'tramrate', rows: [['tram', '路面電車後方不停止', [7000, 9000, 6000, 5000, 5000, 5000], 2]] },
  { id: 'giverate', rows: [['give', '追い付かれた車両の義務違反', [6000, 7000, 6000, 5000, 5000, 5000], 1]] },
  { id: 'lanerate', rows: [['change', '進路変更禁止違反', [6000, 7000, 6000, 5000, 5000, 5000], 1]] },
  { id: 'saferate', rows: [['safety', '安全運転義務違反', [9000, 12000, 7000, 6000, 6000, 6000], 2]] },
  { id: 'sectionrate', rows: [['section', '通行区分違反', [9000, 12000, 7000, 6000, 6000, 6000], 2]] },
  { id: 'bandrate', rows: [['lane', '通行帯違反', [6000, 7000, 6000, 5000, 5000, 5000], 1]] },
  { id: 'arrowrate', rows: [['arrow', '指定通行区分違反', [6000, 7000, 6000, 5000, 5000, 0], 1]] },
  { id: 'priorityrate', rows: [['priority', '路線バス等優先通行帯違反', [6000, 7000, 6000, 5000, 0, 0], 1]] },
  { id: 'towrate', rows: [['tow', '牽引自動車本線車道通行帯違反', [6000, 7000, 0, 0, 0, 0], 1]] },
]
const vehicles = {
  car: '普通車',
  large: '大型車',
  moto: '自動二輪車',
  special: '小型特殊車',
  moped: '一般原付',
  bike: '16歳の自転車',
}
const plain = { rateUse: 'plain' }
const specialCases = {
  injury: '事故が発生',
  drink: '酒気帯び',
  licence: '無免許',
  minor: '15歳の運転',
  combined: '複数の違反が同時',
  other: '状況を確認できない',
}
export const offenceExamples: Example[] = cases.flatMap(({ id, rows }) => {
  const entries: Example[] = []
  const multi = rows.length > 1
  const metrics = ['rate', ...(multi ? rows.map(([key]) => key) : [])].flatMap((k) => [
    k + 'Yen',
    k + 'Points',
  ])
  const add = (
    key: string,
    title: string,
    kind: ExampleKind,
    facts: Facts,
    status: Status,
    expected: Facts = {},
    source?: Source,
  ) => {
    entries.push({
      ...example(id, key, title, kind, facts, status, expected, source),
      absent: metrics.filter((k) => !(k in expected)),
    })
  }
  for (const [index, [rateCar, label]] of Object.entries(vehicles).entries()) {
    const input = { ...plain, rateCar }
    const totals: Facts = {}
    let anyUnavailable = false
    for (const [name, title, charges, points] of rows) {
      const rateYen = charges[index]
      const base = { ...input, ...(multi ? { rateScene: name } : {}) }
      const sample = multi ? name + '-' + rateCar : rateCar
      if (!rateYen) {
        anyUnavailable = true
        add(
          sample,
          name === 'express' ? label + 'は高速道路を通行できない' : label + 'は' + title + 'の金額欄が対象外',
          'exception',
          base,
          'review',
        )
        continue
      }
      const bike = rateCar === 'bike'
      const expected = { rateYen, ...(bike ? {} : { ratePoints: points }) }
      totals[name + 'Yen'] = rateYen
      if (!bike) totals[name + 'Points'] = points
      const source = bike ? cycle : ['car', 'large', 'moto', 'moped'].includes(rateCar) ? table : undefined
      add(sample, label + 'の' + title, source ? 'table' : 'ordinary', base, 'calculated', expected, source)
    }
    if (multi)
      add(
        'compare-' + rateCar,
        label + 'で区分を比較',
        anyUnavailable ? 'exception' : 'edge',
        { ...input, rateScene: 'compare' },
        anyUnavailable ? 'review' : 'calculated',
        anyUnavailable ? {} : totals,
      )
  }
  for (const [rateUse, name] of Object.entries(specialCases))
    add('hold-' + rateUse, name + 'のため保留', 'exception', { rateUse }, 'review')
  const facts: Facts = multi ? { ...plain, rateScene: rows[0][0] } : { ...plain }
  add('class', '特定小型原付など車種が未確定', 'exception', { ...facts, rateCar: 'other' }, 'review')
  add('use', '参照する条件が未回答', 'ordinary', {}, 'missing')
  add('vehicle', '車種が未回答', 'ordinary', facts, 'missing')
  add('baduse', '一覧の対象条件に存在しない回答', 'invalid', { rateUse: 'yes' }, 'invalid')
  add('badcar', '車種を自由な文字列で指定', 'invalid', { ...facts, rateCar: 'unknown-type' }, 'invalid')
  add('old', '事故の申告後も以前の車種を保持', 'invalid', { rateUse: 'injury', rateCar: 'car' }, 'invalid')
  if (multi) {
    add('which', '違反の区分を確認していない', 'exception', { ...plain, rateScene: 'other' }, 'review')
    add('scene', 'どの行か未回答', 'ordinary', plain, 'missing')
    add('badscene', '区分を数値で指定', 'invalid', { ...plain, rateScene: 1 }, 'invalid')
    add(
      'prior',
      '区分不明に変更後も以前の車種を保持',
      'invalid',
      { ...plain, rateScene: 'other', rateCar: 'bike' },
      'invalid',
    )
    add(
      'removed',
      '酒気帯びの申告後も以前の区分を保持',
      'invalid',
      { rateUse: 'drink', rateScene: rows[0][0] },
      'invalid',
    )
  }
  return entries
})
