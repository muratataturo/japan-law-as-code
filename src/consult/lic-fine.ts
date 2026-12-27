import type { Facts } from '../engine.ts'
import { licenceInactive } from '../rules/lic-fine.ts'
import { jointCharge, tariffSubject, tariffContext } from '../router/offences.ts'
import { licenceFineRequest, licenceIssue } from '../router/lic-fine.ts'
import { roadQuestion } from '../router/velocity.ts'
import { speedReplies, useCandidate, vehicleCandidate } from './velocity.ts'

const common = speedReplies['speedfine.paceUse']
const vehicle = speedReplies['speedfine.paceCar']
export const licenceFineReplies: Record<string, Record<string, string[]>> = {
  'licfine.licenceCase': {
    plain: common.plain,
    injury: common.injury,
    drink: common.drink,
    combined: common.combined,
    minor: common.minor,
    foreign: ['国際運転免許証', '外国免許', '国際免許', '海外の免許証'],
    other: common.other,
  },
  'licfine.licenceIssue': {
    compare: [
      '比較',
      '違い',
      '比較したい',
      '全部',
      '3つ',
      '3つを比較',
      '3つの違い',
      '不携帯と無免許',
      '無免許と不携帯',
      '全部比較',
    ],
    forgot: ['免許証不携帯', '免許不携帯', '不携帯', '免許は有効で忘れた', '免許証を忘れた', '忘れた'],
    condition: ['免許条件違反', '条件違反', '免許の条件違反'],
    absent: ['無免許運転', '無免許', '免許停止中に運転', '免停中の運転'],
    other: ['分からない', '不明', 'わからない', 'どれか不明', '確認できない'],
  },
  'licfine.licenceCar': {
    car: vehicle.car,
    large: vehicle.large,
    special: vehicle.special,
    moto: vehicle.moto,
    moped: vehicle.moped,
    other: [...vehicle.other, '自転車', '普通自転車', '電動キックボード'],
  },
}
export function licenceFineFacts(text: string): Facts {
  const clean = roadQuestion(text)
  const found = clean
    .split(/[。!?;]|それと|それから|別件(?:で|ですが)?|次に/)
    .filter((p) => licenceFineRequest(p))
  const local = found.length === 1 ? found[0] : clean
  const context = tariffContext(local, 'licfine')
  const q = tariffSubject(context, 'licfine')
  if (jointCharge(clean)) return { licenceCase: 'combined' }
  const facts: Facts = {}
  const use = /国際(?:運転)?免許|外国免許|外国の免許/.test(context)
    ? 'foreign'
    : useCandidate(context.replace(/無免許(?:運転)?|免許(?:証)?(?:不携帯|条件違反|停止中)?|免停中/g, ''))
  const k = licenceIssue(q)
  if (use && use !== 'licence') facts.licenceCase = use
  if (k) facts.licenceIssue = k
  // The class written on a licence may differ from the vehicle actually driven.
  const v = vehicleCandidate(
    q
      .replace(/車の免許(?=証?(?:の)?(?:不携帯|条件違反))/g, '車で免許')
      .replace(
        /(?:準?中型|普通|大型|小型特殊)(?:自動)?(?:二輪)?車?(?:の)?免許(?!証?(?:の)?(?:不携帯|条件違反))(?:証)?/g,
        '',
      ),
  )
  if (v && v !== 'bike') facts.licenceCar = v
  for (const key of licenceInactive({ licenceCase: String(facts.licenceCase ?? ''), licenceIssue: k }))
    delete facts[key]
  return facts
}
