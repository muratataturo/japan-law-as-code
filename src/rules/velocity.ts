import {
  choice,
  conditionalRule,
  integer,
  invalid,
  result,
  review,
  type Facts,
  type Decision,
  type StepFn,
} from '../engine.ts'
import { isVehicle, vehicleTypes, type VehicleType } from '../traffic-grid.ts'
import {
  chargeLaw as law,
  chargeReading,
  chargeScope,
  chargeException,
  rateStep,
  rateSelection,
  referenceSelection,
  tariffCar,
  tariffRoad,
  tariffUse,
  scheduleEvidence,
  cash,
  type ScheduleSelection,
} from './traffic-basis.ts'

const roadLabel = { street: '一般道路', express: '高速道路' }
type Road = keyof typeof roadLabel
const regular = ['street', 'express'] as const
const caution = 'この表では刑事罰の罰金額や免停の有無は決まりません。'
const at50 = '速度超過（五十以上）'
const at30 = '速度超過（三十（高速四十）以上五十未満）'
const cutOff = (road: Road) => (road === 'express' ? 40 : 30)

export function speedRow(road: Road, km: number, v: VehicleType): ScheduleSelection {
  const title = roadLabel[road]
  if (!Number.isSafeInteger(km) || km <= 0) throw Error('正の整数で超過幅を指定してください。')
  if (road === 'express' && (v === 'moped' || v === 'bike')) throw Error('通行制限のある区分です。')
  if (km >= cutOff(road)) return referenceSelection(title, km >= 50 ? at50 : at30, v)
  const name =
    km < 15
      ? '十五未満'
      : km < 20
        ? '十五以上二十未満'
        : km < 25
          ? '二十以上二十五未満'
          : km < 30
            ? '二十五以上三十未満'
            : km < 35
              ? '高速三十以上三十五未満'
              : '高速三十五以上四十未満'
  return rateSelection(title, '速度超過（' + name + '）', v)
}

export function speedBands(road: Road, v: VehicleType): ScheduleSelection[] {
  const limits = road === 'street' ? [1, 15, 20, 25, 30, 50] : [1, 15, 20, 25, 30, 35, 40, 50]
  return limits.map((lower, index) => {
    const upperExclusive = limits[index + 1]
    const interval = upperExclusive ? { lower, upperExclusive } : { lower }
    const row = speedRow(road, lower, v)
    return { ...row, interval }
  })
}
export function speedSelections(d: Decision, f: Facts): ScheduleSelection[] {
  const road = f.paceRoad,
    km = d.values.excess,
    v = f.paceCar
  if (d.rule !== 'speedfine' || d.status !== 'calculated' || typeof v !== 'string' || !isVehicle(v)) return []
  if (f.paceMode === 'bands') {
    if (road === 'compare') return regular.flatMap((k) => speedBands(k, v))
    return road === 'street' || road === 'express' ? speedBands(road, v) : []
  }
  if (typeof km !== 'number') return []
  if (road === 'compare') return regular.map((k) => speedRow(k, km, v))
  if (road === 'express' || road === 'street') return [speedRow(road, km, v)]
  return []
}
export function speedEvidence(d: Decision, input: unknown) {
  if (d.rule !== 'speedfine' || d.status !== 'calculated') return
  return scheduleEvidence(speedSelections(d, input as Facts))
}
const fields = {
  paceUse: tariffUse,
  paceMode: choice(
    '分かっている速度',
    {
      over: '何キロ超えたか分かる',
      pair: '適用される最高速度と走行速度が分かる',
      bands: '超過幅ごとの一覧を見る',
      other: '確認できない',
    },
    '「時速60kmで走った」と「時速60km超えた」は別です。測定方法や誤差は判定しません。',
  ),
  paceOver: integer(
    '最高速度を超えた分',
    'km/h',
    0,
    500,
    '走行速度ではありません。例えば制限50km/hで68km/hなら18です。',
  ),
  paceLimit: integer(
    'この車に適用される最高速度',
    'km/h',
    1,
    300,
    '標識だけでなく、車種や区間の制限を含めて確認済みの値です。',
  ),
  paceActual: integer('確認した走行速度', 'km/h', 0, 500, '超えた分ではなく、走行時の速度そのものです。'),
  paceRoad: tariffRoad,
  paceCar: tariffCar,
}
type Key = keyof typeof fields
type Input = Partial<Record<Key, number | string>>
function excessOf(f: Input) {
  if (f.paceMode === 'over' && typeof f.paceOver === 'number') return f.paceOver
  if (f.paceMode === 'pair' && typeof f.paceActual === 'number' && typeof f.paceLimit === 'number')
    return f.paceActual - f.paceLimit
}
// A changed answer may remove an earlier branch. Keep it out of decision
// records even if it would lead to the same numeric difference.
export function speedInactive(f: Input): Key[] {
  if (f.paceUse && f.paceUse !== 'plain') return (Object.keys(fields) as Key[]).filter((k) => k !== 'paceUse')
  if (f.paceMode === 'other') return ['paceOver', 'paceLimit', 'paceActual', 'paceCar', 'paceRoad']
  const hidden: Key[] =
    f.paceMode === 'bands'
      ? ['paceOver', 'paceLimit', 'paceActual']
      : f.paceMode === 'over'
        ? ['paceLimit', 'paceActual']
        : f.paceMode === 'pair'
          ? ['paceOver']
          : []
  const excess = excessOf(f)
  if (excess !== undefined && excess <= 0) return [...hidden, 'paceCar', 'paceRoad']
  if (f.paceRoad === 'other') hidden.push('paceCar')
  return hidden
}

function readRow(road: Road, km: number, v: VehicleType, step: StepFn, values: Facts) {
  const row = speedRow(road, km, v),
    limit = cutOff(road)
  const { point: p, fee: c } = row
  const isRate = km < limit
  step(
    row.title + 'の境界',
    '道路交通法別表第二では、最高速度を時速' +
      limit +
      'km以上超えるものを反則行為から除きます。時速' +
      km +
      'kmの超過はこの境界' +
      (isRate ? '未満です。' : '以上です。'),
    law.excluded,
    law.express,
  )
  if (isRate && (!c?.yen || c.excluded || c.restricted)) throw Error('該当する反則金額を確認できません。')
  if (v !== 'bike' && !p) throw Error('該当する基礎点数を確認できません。')
  if (c?.yen) values[road + 'Yen'] = c.yen
  if (p) values[road + 'Points'] = p.points
  if (!isRate)
    step(
      '罰金と反則金の区別',
      'この超過幅は反則金の対象外です。法118条1項1号・3項に違反と過失の規定があります。罰金が科されるか、いくらになるかは断定しません。',
      law.court,
      law.careless,
    )
  rateStep(step, row)
  return (
    (c?.yen ? '反則金' + cash(c.yen) : '反則金の対象外') +
    '・' +
    (p ? '基礎' + p.points + '点' : '免許の点数なし')
  )
}
const speed = conditionalRule({
  id: 'speedfine',
  area: '道路交通',
  name: '速度超過の反則金と基礎点数',
  question: '普通車で一般道を20キロオーバー。反則金と点数は？',
  primary: law.excluded,
  reading: chargeReading,
  scope:
    chargeScope +
    'この車に適用される最高速度が確定済みで、速度は整数km/hを想定します。測定、取り締まりの余裕、道路や車両の通行資格は扱いません。',
  fields,
  inactive: speedInactive,
  inputRefs: () => [law.max, law.excluded, law.person, law.limit, law.fee, law.point],
  run(f, step) {
    const stale = speedInactive(f).find((k) => f[k] !== undefined)
    if (stale) return invalid('前の回答で不要になった欄を外してください。', stale)
    const advice = chargeException(f.paceUse, step)
    if (advice) return review(advice)
    const chart = f.paceMode === 'bands'
    const km = excessOf(f)
    if (!chart && km === undefined)
      return review(
        '最高速度から何km/h超えたか、またはその車両に適用される最高速度と走行速度の両方を確認してください。',
      )
    if (km !== undefined)
      step(
        '超過幅の確認',
        f.paceMode === 'pair'
          ? '走行速度 ' + f.paceActual + ' − 適用される最高速度 ' + f.paceLimit + ' ＝ ' + km + ' km/h。'
          : '確認済みの超過幅は ' + km + ' km/h です。走行速度とは区別します。',
        law.max,
      )
    if (km !== undefined && km <= 0)
      return result(
        'unmet',
        '入力した速度は最高速度を超えていません',
        '入力した条件では速度超過に当たりません。ほかの規制や安全運転義務、測定の正確さは別に確認してください。',
        { excess: 0 },
      )
    const { paceRoad: r, paceCar: v } = f
    if (!r || r === 'other')
      return review(
        '高速自動車国道または自動車専用道路に当たるか確認してください。有料道路やバイパスというだけでは分かりません。',
      )
    if (!v || v === 'other')
      return review(
        '普通車・二輪車などの車両区分を確認してください。特定小型原付の区分などはこの試算に含みません。',
      )
    step(
      '道路・車種・反則者の範囲',
      '高速自動車国道と自動車専用道路を高速道路として扱います。' +
        vehicleTypes[v] +
        'で通常の違反1件の表を参照します。事故や酒気帯びなどは別です。',
      law.express,
      law.person,
    )
    if ((v === 'bike' || v === 'moped') && r !== 'street')
      return review(
        '自転車・一般原付は高速道路に入れません。高速道路を含む試算を保留します。一般道路の分を確認する場合は道路の区分を選び直してください。',
      )
    const note =
      (v === 'bike' ? '自転車は16歳以上で、この車両に適用される最高速度が定まっている場合です。' : '') +
      caution
    if (chart) {
      const values: Facts = {}
      const names: string[] = []
      for (const road of r === 'compare' ? regular : [r]) {
        const rows = speedBands(road, v)
        const cutoff = cutOff(road)
        values[road + 'From'] = cutoff
        const title = roadLabel[road]
        step(
          title + 'の区分',
          '時速' +
            cutoff +
            'km以上の超過を反則行為から除きます。' +
            rows.length +
            '区分で施行令別表第六の反則金と別表第二の基礎点数を確認します。',
          law.max,
          law.excluded,
          law.limit,
          law.fee,
          law.point,
        )
        names.push(title + 'で' + cutoff + 'km/h以上')
      }
      step(
        '対象外の意味',
        '反則金が0円と決まるわけではありません。法118条の規定と、個別の刑事手続を区別します。',
        law.court,
        law.careless,
      )
      return result(
        'calculated',
        vehicleTypes[v] + 'の速度超過の一覧',
        names.join('、') + 'の超過は反則金の対象外です。' + note,
        values,
      )
    }
    if (km === undefined) return review('超過幅を確認してください。')
    const values: Facts = { excess: km }
    if (r === 'compare') {
      const a = readRow('street', km, v, step, values)
      const b = readRow('express', km, v, step, values)
      return result(
        'calculated',
        '時速' + km + 'km超過の道路別比較',
        '一般道路は' + a + '。高速道路は' + b + '。同一条件の比較で、合計はしません。' + note,
        values,
      )
    }
    const text = readRow(r, km, v, step, values)
    return result(
      'calculated',
      text,
      roadLabel[r] + 'で' + vehicleTypes[v] + 'が時速' + km + 'km超えた場合です。' + note,
      values,
    )
  },
})
export const velocityRules = [speed]
