import { choice, conditionalRule, invalid, result, review, type Facts, type Decision } from '../engine.ts'
import { isVehicle, vehicleTypes, type VehicleType } from '../traffic-grid.ts'
import { travelSources } from './travel.ts'
import {
  cash,
  chargeException,
  chargeLaw as law,
  chargeReading,
  chargeScope,
  rateSelection,
  rateStep,
  referenceSelection,
  scheduleEvidence,
  tariffCar,
  tariffUse,
  type ScheduleSelection,
} from './traffic-basis.ts'

const conduct = 'traffic.71.1',
  risk = 'traffic.117_4.1',
  paid = 'traffic.128.2'
export const phoneOutline = {
  rule: '走行中の手持ち通話や画面の注視が対象です。完全な停止中はこの号の対象外です。走行中は操作せず、安全な場所に止まってください。',
  holding: '手持ちの通話や画面の注視で、「交通の危険」に該当しない場合です。持っただけでは決まりません。',
  danger:
    'この違反により道路で交通の危険を生じさせた場合です。事故の有無だけでは決まりません。固定した画面の注視でも該当し得ます。',
  fixed:
    '固定した画面も走行中の注視は禁止の対象です。固定画面の注視だけでは「保持」の反則金を当てられません。交通の危険やほかの義務も確認してください。',
  undecided:
    '通話の方法、画面を注視したか、交通の危険を生じさせたかを確認してください。手に持ったことや見た秒数だけで区分を決めることはできません。',
  paid: '反則金と罰金は別です。通告に従い反則金を納付した場合、その行為で起訴されず、家庭裁判所の審判にも付されません。',
  bike: '自転車での違反に運転免許の点数は付きません。危険な違反による停止処分は別です。',
  limit: '刑は法定の上限です。実際の処分や支払額を確定するものではありません。',
}
const fields = {
  mobileUse: tariffUse,
  mobileKind: choice(
    '携帯電話使用等の区分',
    {
      compare: '「保持」と「交通の危険」を比較する',
      holding: '保持（手持ち通話・手持ちの画面注視）',
      danger: '交通の危険を生じさせた違反',
      fixed: '固定した画面の注視のみで、危険は生じていない',
      other: '区分を確認できない・そのほか',
    },
    '分からなければ、まず2つを比較できます。完全停止中、手に持っただけ、救護などで緊急やむを得ない通話は別に確認します。',
  ),
  mobileCar: tariffCar,
}
type Key = keyof typeof fields
export function phoneInactive(f: { mobileUse?: string; mobileKind?: string }): Key[] {
  if (f.mobileUse && f.mobileUse !== 'plain') return ['mobileKind', 'mobileCar']
  if (f.mobileKind === 'fixed' || f.mobileKind === 'other') return ['mobileCar']
  return []
}
export function phoneRows(kind: unknown, v: VehicleType) {
  const rows: ScheduleSelection[] = []
  if (kind === 'holding' || kind === 'compare') rows.push(rateSelection('保持', '携帯電話使用等（保持）', v))
  if (kind === 'danger' || kind === 'compare')
    rows.push(referenceSelection('交通の危険', '携帯電話使用等（交通の危険）', v))
  return rows
}
export function phoneEvidence(d: Decision, input: unknown) {
  if (d.rule !== 'phonefine' || d.status !== 'calculated') return
  const { mobileCar: v, mobileKind } = input as Facts
  if (typeof v === 'string' && isVehicle(v)) return scheduleEvidence(phoneRows(mobileKind, v))
}
export const phoneFine = conditionalRule({
  id: 'phonefine',
  area: '道路交通',
  name: 'ながらスマホの反則金・点数と罰則',
  question: '普通車で携帯電話使用等の違反。保持と交通の危険で反則金、点数や刑はどう違う？',
  primary: conduct,
  fields,
  inactive: phoneInactive,
  reading: [travelSources.phone, ...chargeReading.slice(0, -1)],
  scope:
    '携帯電話使用等の違反名を確認した場合と、区分を比較する場合が対象です。' +
    chargeScope +
    '完全な停止中や緊急通話の例外、特定小型原付は別に確認します。',
  inputRefs: () => [conduct, law.court, risk, law.person, law.fee, law.point, paid],
  run(f, step) {
    const stale = phoneInactive(f).find((k) => f[k] !== undefined)
    if (stale) return invalid('区分を変えて不要になった回答を外してください。', stale)
    const exception = chargeException(f.mobileUse, step)
    if (exception) return review(exception)
    step('運転中の禁止事項', phoneOutline.rule, conduct)
    if (f.mobileKind === 'fixed' || f.mobileKind === 'other') {
      const note = f.mobileKind === 'fixed' ? phoneOutline.fixed : phoneOutline.undecided
      step('違反名を確認', note, conduct, law.court, risk)
      return review(note)
    }
    const v = f.mobileCar
    if (!v || !isVehicle(v)) {
      const note = '車種が不明または対象外です。特定小型原付は、一般原付や自転車の欄で代用できません。'
      step('車種の確認', note, law.limit, law.fee)
      return review(note)
    }
    const compare = f.mobileKind === 'compare'
    step(
      '表の見方',
      vehicleTypes[v] +
        (compare ? 'で別々の例を比較します。2つを加算しません。' : 'の違反名を確認済みの通常の1件です。'),
      law.excluded,
      law.person,
    )
    const values: Facts = {},
      lines: string[] = []
    for (const row of phoneRows(f.mobileKind, v)) {
      const p = row.point
      if (v !== 'bike' && !p?.police.length) throw Error('基礎点数の照合が未完了です。')
      const points = p ? '基礎' + p.points + '点' : '免許点数なし'
      if (row.fee) {
        if (!row.fee.yen || row.fee.restricted || row.fee.excluded || !row.fee.corroborated)
          throw Error('反則金の照合が未完了です。')
        step(
          '保持の法定刑',
          phoneOutline.holding + '6か月以下の拘禁刑または10万円以下の罰金です。',
          law.court,
          risk,
          conduct,
        )
        rateStep(step, row)
        step('反則金の納付', phoneOutline.paid, paid, law.limit)
        values.holdingYen = row.fee.yen
        if (p) values.holdingPoints = p.points
        values.holdingMax = 100000
        values.holdingMonths = 6
        lines.push('保持は反則金' + cash(row.fee.yen) + '・' + points)
      } else {
        step(
          '交通の危険の法定刑',
          phoneOutline.danger + '1年以下の拘禁刑または30万円以下の罰金です。',
          risk,
          conduct,
        )
        step(
          '反則金の適用なし',
          '第117条の4第1項第2号の違反は反則行為の対象外です。金額を0円とは扱いません。',
          law.excluded,
          risk,
          law.fee,
        )
        rateStep(step, row)
        if (p) values.dangerPoints = p.points
        values.dangerMax = 300000
        values.dangerMonths = 12
        lines.push('交通の危険は反則金の適用なし・' + points)
      }
    }
    return result(
      'calculated',
      compare ? vehicleTypes[v] + 'の保持と交通の危険を比較' : lines[0],
      (compare ? lines.join('。') + '。別の例で、合計しません。' : vehicleTypes[v] + 'の通常の1件です。') +
        (v === 'bike' ? phoneOutline.bike : '') +
        phoneOutline.limit,
      values,
    )
  },
})
