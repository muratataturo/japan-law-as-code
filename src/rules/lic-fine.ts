import { choice, conditionalRule, invalid, result, review, type Facts, type Decision } from '../engine.ts'
import { isVehicle, vehicleTypes, type VehicleType } from '../traffic-grid.ts'
import { licenceSources } from './licence.ts'
import {
  cash,
  chargeException,
  chargeLaw as law,
  chargeReading,
  rateSelection,
  referenceSelection,
  rateStep,
  scheduleEvidence,
  type ScheduleSelection,
} from './traffic-basis.ts'

const carry = 'traffic.95.1',
  my = 'traffic.95_2.7',
  terms = 'traffic.91.1',
  request = 'traffic.91_2.2',
  required = 'traffic.64.1',
  forgotPenalty = 'traffic.121.1',
  conditionPenalty = 'traffic.119.1',
  noLicencePenalty = 'traffic.117_2_2.1',
  paid = 'traffic.128.2'

export const licenceOutline = {
  forgot:
    'その車を運転できる有効な免許はあるものの、免許証を携帯していない場合です。従来の免許証とマイナ免許証の2枚持ちなら、有効な現物のどちらか1枚で足ります。',
  condition:
    '必要な免許を受けていても、公安委員会がその免許に付けた運転の条件に違反した場合です。免許の種類が違う場合と区別します。',
  absent:
    '必要な運転免許を受けずに運転した場合です。法令による免許の効力停止中の運転も含みます。単に免許証を忘れた場合と区別します。',
  unknown:
    '必要な種類の免許が有効か、条件を満たすか、有効な免許証の現物が手元にあるかを確認してください。確認が済むまで運転しないでください。',
  payment:
    '反則金を通告どおりに納付した行為では起訴されず、家庭裁判所の審判にも付されません。反則金と刑事罰の罰金は別です。',
  limit: '罰金・拘禁刑は法定の上限です。実際の処分を決めるものではありません。',
}
const fields = {
  licenceCase: choice(
    'どの条件で表を見ますか',
    {
      plain: '国内の運転者の通常の1件',
      injury: '事故を起こした',
      drink: '酒気帯びなど',
      combined: '同時に複数の違反',
      minor: '16歳未満',
      foreign: '国際運転免許証・外国免許など',
      other: 'そのほか・分からない',
    },
    '普通の国内免許の制度で、自動車または一般原付を運転した本人の例が対象です。',
  ),
  licenceIssue: choice(
    '比較する区分・確認した違反名',
    {
      compare: '3つの違いを比較する',
      forgot: '免許証不携帯（有効な免許あり）',
      condition: '免許条件違反',
      absent: '無免許運転（効力停止中を含む）',
      other: 'どれに当たるか分からない',
    },
    '免許の種類・有効期間と、免許証の現物の有無を分けて確認します。分からなければ3つの例を比較できます。',
  ),
  licenceCar: choice(
    '運転した車種',
    {
      car: '普通車・軽乗用車',
      large: '大型車・中型・準中型など',
      moto: '自動二輪車',
      special: '小型特殊車',
      moped: '一般原付',
      other: 'そのほか・不明',
    },
    '自転車や特定小型原付は対象外です。排気量だけで二輪車の区分を決めないでください。',
  ),
}
type Key = keyof typeof fields
export function licenceInactive(f: { licenceCase?: string; licenceIssue?: string }): Key[] {
  if (f.licenceCase && f.licenceCase !== 'plain') return ['licenceIssue', 'licenceCar']
  if (f.licenceIssue === 'other') return ['licenceCar']
  return []
}
export function licenceRows(issue: unknown, v: VehicleType) {
  const rows: ScheduleSelection[] = []
  if (v === 'bike') return rows
  if (issue === 'forgot' || issue === 'compare') rows.push(rateSelection('不携帯', '免許証不携帯', v))
  if (issue === 'condition' || issue === 'compare') rows.push(rateSelection('条件違反', '免許条件違反', v))
  if (issue === 'absent' || issue === 'compare') rows.push(referenceSelection('無免許', '無免許運転', v))
  return rows
}
export function licenceEvidence(d: Decision, input: unknown) {
  if (d.rule !== 'licfine' || d.status !== 'calculated') return
  const { licenceIssue, licenceCar: v } = input as Facts
  if (typeof v === 'string' && isVehicle(v)) return scheduleEvidence(licenceRows(licenceIssue, v))
}
export const licFine = conditionalRule({
  id: 'licfine',
  area: '道路交通',
  name: '免許証不携帯・免許条件違反・無免許運転の違い',
  question: '普通車で免許証不携帯、免許条件違反と無免許運転の反則金・点数・罰則はどう違う？',
  primary: carry,
  fields,
  inactive: licenceInactive,
  reading: [...chargeReading.slice(0, 3), licenceSources.card, licenceSources.lapse],
  scope:
    '国内の自動車・一般原付について、運転者の通常の単独の違反を扱います。外国免許、事故・飲酒・併発、16歳未満、同乗・車両提供などを除きます。違反の成立、故意・過失、運転できる車種、累積点数、欠格期間、実際の処分は判定しません。',
  inputRefs: () => [
    carry,
    my,
    terms,
    request,
    required,
    forgotPenalty,
    conditionPenalty,
    noLicencePenalty,
    law.person,
    law.fee,
    law.point,
    paid,
  ],
  run(f, step) {
    const stale = licenceInactive(f).find((k) => f[k] !== undefined)
    if (stale) return invalid('区分を変えて不要になった回答を外してください。', stale)
    if (f.licenceCase === 'foreign') {
      const note = '国際運転免許証や外国免許では、運転できる条件・期間や携帯書類を別に確認してください。'
      step('外国免許など', note, 'traffic.107_2.1', 'traffic.107_3.1', noLicencePenalty)
      return review(note)
    }
    const exception = chargeException(f.licenceCase, step)
    if (exception) return review(exception)
    if (f.licenceIssue === 'other') {
      step('違反名の確認', licenceOutline.unknown, carry, my, terms, required)
      return review(licenceOutline.unknown)
    }
    const v = f.licenceCar
    if (!v || !isVehicle(v)) {
      const note = '運転した車種が不明か、対象外です。自転車・特定小型原付にはこの表を使いません。'
      step('車種の確認', note, required, carry, law.fee)
      return review(note)
    }
    const compare = f.licenceIssue === 'compare'
    step(
      '表の見方',
      vehicleTypes[v] +
        (compare ? 'で3つの別々の例を比較します。加算しません。' : 'で違反名を確認済みの通常の1件です。'),
      law.excluded,
      law.person,
    )
    const values: Facts = {},
      lines: string[] = []
    for (const row of licenceRows(f.licenceIssue, v)) {
      const { fee: c, point: p } = row
      if (c) {
        if (!c.yen || c.restricted || c.excluded || !c.corroborated) throw Error('反則金の照合が未完了です。')
        if (row.title === '不携帯') {
          if (p) throw Error('免許証不携帯の点数表を確認してください。')
          step(
            '免許証不携帯',
            licenceOutline.forgot + '第121条第1項第12号で2万円以下の罰金または科料です。',
            carry,
            my,
            forgotPenalty,
          )
          step(
            '基礎点数の記載なし',
            '施行令別表第二の基礎点数の一覧に免許証不携帯の項目はありません。反則金の対象にはなります。',
            law.point,
            law.fee,
          )
          values.forgotYen = c.yen
          values.forgotMax = 20000
          lines.push('不携帯は反則金' + cash(c.yen) + '・基礎点数の記載なし')
        } else {
          if (!p?.police.length) throw Error('免許条件違反の点数の照合が未完了です。')
          step(
            '免許条件違反',
            licenceOutline.condition + '第119条第1項第20号で3か月以下の拘禁刑または5万円以下の罰金です。',
            terms,
            request,
            conditionPenalty,
          )
          values.conditionYen = c.yen
          values.conditionPoints = p.points
          values.conditionMax = 50000
          values.conditionMonths = 3
          lines.push('条件違反は反則金' + cash(c.yen) + '・基礎' + p.points + '点')
        }
      } else {
        if (!p?.police.length || row.title !== '無免許') throw Error('無免許運転の点数の照合が未完了です。')
        step(
          '無免許運転',
          licenceOutline.absent + '第117条の2の2第1項第1号で3年以下の拘禁刑または50万円以下の罰金です。',
          required,
          noLicencePenalty,
        )
        step(
          '反則金の適用なし',
          '無免許運転は反則金の表にありません。運転に必要な免許を受けていない人も反則者から除かれます。',
          law.excluded,
          law.person,
          law.fee,
        )
        values.absentPoints = p.points
        values.absentMax = 500000
        values.absentMonths = 36
        lines.push('無免許は反則金の適用なし・基礎' + p.points + '点')
      }
      rateStep(step, row)
    }
    if (f.licenceIssue !== 'absent') step('反則金の納付', licenceOutline.payment, paid, law.limit)
    return result(
      'calculated',
      compare ? vehicleTypes[v] + 'の免許に関する3つの違反を比較' : lines[0],
      (compare ? lines.join('。') + '。別の例で、合計しません。' : vehicleTypes[v] + 'の通常の1件です。') +
        licenceOutline.limit,
      values,
    )
  },
})
