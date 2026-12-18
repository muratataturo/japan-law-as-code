import { differentRecipient } from './shared.ts'
import { ceremonial, familyLoan, familyTransfer, otherRecipient } from './family-transfer.ts'
import { giftReading } from '../../rules/tax.ts'
import { otherTransfer } from '../../router/language.ts'
import { salaryPair, yenAmount } from './salary-input.ts'
import { start } from '../dialog.ts'
import type { Plan } from './index.ts'
import refs from '../../../data/references.lock.json' with { type: 'json' }

const doc = refs.documents.find((r) => r.url === giftReading.url)!
export const giftGuide = { ...giftReading, sha256: doc.sha256 }
export const giftScope =
  '2026年中に受けた課税対象の贈与はこの1件だけで、暦年課税を用いる場合です。非課税財産、配偶者控除や相続時精算課税などは対象外です。'
export const giftVersion = 'jp-law-gift-category/v1'
export type GiftInput = { amount: number } & (
  | { donor: 'ascendant'; age: 'adult' | 'minor' }
  | { donor: 'other'; age: 'unused' }
)

export function canGuideGift(question: string) {
  const s = question.normalize('NFKC').replace(/\s/g, '')
  return (
    s.length <= 300 &&
    !ceremonial.test(s) &&
    !familyLoan(s) &&
    (s.match(/(?:両親|父親?|母親?|祖父母?|祖母|親|友人|兄弟|姉妹|叔父|叔母)から/g)?.length ?? 0) < 2 &&
    !/(?:19|20)(?!26)\d{2}年|令和(?!0?8年|八年)(?:元|[0-9一二三四五六七八九十]+)年|平成|昨年|一昨年|去年|来年|相続時精算|配偶者控除|住宅取得|教育資金|非課税の贈与|結婚(?:・子育て|資金)|法人から|生命保険|みなし贈与|暦年課税ではな|複数の贈与|ほかにも贈与|二人から|2人から/.test(
      s,
    )
  )
}

// Candidate amounts must be tied to a gift, never the salary or a quoted tax amount.
// Do not use the text to determine eligibility, apply a default age or choose a rate.
export function suggestedGift(question: string) {
  const text = question.normalize('NFKC')
  const s = text.replace(/\s/g, '')
  if (
    !canGuideGift(text) ||
    differentRecipient(s) ||
    /非課税|不課税|贈与ではない|贈与を?受け(?:ていない|なかった)/.test(s) ||
    /\d\s+\d/.test(text) ||
    otherTransfer(s) ||
    /贈与税額|相続税|一般贈与|特例贈与|贈与額以外|希望|予定|たぶん|約\d|追加|ずつ|ではなく|じゃなく|年間合計|合算|毎月|毎年|生活費|養育費|手取り|控除後|[~〜+\-−]/.test(
      s,
    )
  )
    return
  const n = String.raw`[0-9,〇零一二三四五六七八九十百千万億]+円?`
  const hit = new RegExp(
    '(?:(?:両親|父親?|母親?|祖父母?|祖母|親|友人|兄弟|姉妹|叔父|叔母)から(?:現金|お金)?(' +
      n +
      ')(?:を|の)?(?:もらった|貰った|受け取った|贈与)|(?:生前)?贈与(?:額|財産)?(?:は|が|:)?(' +
      n +
      ')|(' +
      n +
      ')(?:の|を)贈与)',
  ).exec(s)
  const found = hit ? { text: hit[0], index: hit.index, raw: hit[1] || hit[2] || hit[3] } : familyTransfer(s)
  if (!found || !/[万億円]$/.test(found.raw)) return
  if (otherRecipient.test(s.slice(found.index + found.text.length))) return
  const { raw } = found
  const before = s.slice(0, found.index),
    after = s.slice(found.index + found.text.length)
  if (
    /^(?:[0-9%.,円半]|強|弱|台|程度|前後|以上|超|以下|未満|以内|[かやと][0-9]|くらい|ほど|税|でな)/.test(
      after,
    )
  )
    return
  if (
    hit?.[3] &&
    (/[\d.,万円億約]/.test(before.slice(-1)) ||
      /(?:年収|年俸|給与|給与収入|課税所得|所得税|贈与税|控除額|税額|売上|遺産額|借金)(?:は|が|:)?$/.test(
        before,
      ))
  )
    return
  const rest = (before + ' ' + after).replace(
    /(?:額面年収|年収|年俸|給与収入|年間の?給与|給与(?:は|が)?年|月給|月収|(?<!非)課税所得)(?:は|が|:)?[0-9,〇零一二三四五六七八九十百千万億]+円?/g,
    '',
  )
  if (/[\d〇零一二三四五六七八九十百千][\d,〇零一二三四五六七八九十百千]*[万億円]/.test(rest)) {
    // Two separate salary amounts must form an explicit comparison. Otherwise
    // another amount could be a second gift and requires manual confirmation.
    if (familyTransfer(s)?.index !== found.index || !salaryPair(s)) return
  }
  const value = yenAmount(raw)
  if (value && value <= 1_000_000_000_000) return value
}

export function categorizeGift(input: GiftInput) {
  if (
    !input ||
    Object.keys(input).length !== 3 ||
    !Number.isSafeInteger(input.amount) ||
    input.amount <= 0 ||
    input.amount > 1_000_000_000_000 ||
    !(
      (input.donor === 'ascendant' && ['adult', 'minor'].includes(input.age)) ||
      (input.donor === 'other' && input.age === 'unused')
    )
  )
    throw Error('贈与の金額、贈った人、受け取った年の年齢区分を確認してください。')
  const preferred = input.donor === 'ascendant' && input.age === 'adult'
  const reason =
    input.donor === 'other'
      ? '本人の直系尊属以外の人から受け取ったため、一般贈与として扱います。'
      : preferred
        ? '本人の直系尊属からの贈与で、受け取った年の1月1日に18歳以上のため、特例贈与として扱います。'
        : '本人の直系尊属からの贈与ですが、受け取った年の1月1日に18歳未満のため、一般贈与として扱います。'
  const facts = {
    general: preferred ? 0 : input.amount,
    preferred: preferred ? input.amount : 0,
    applicability: 'standard',
  }
  return { facts, reason, scope: giftScope, source: giftGuide }
}

function change(plan: Plan, input?: GiftInput): Plan {
  const current = plan.items.find((item) => item.session.rule.id === 'gift')
  if (
    plan.active !== 'gift' ||
    !current ||
    (!plan.gift && Object.keys(current.session.facts).length) ||
    !canGuideGift(current.session.question)
  )
    throw Error('贈与の条件を確認してください。')
  const facts = input ? categorizeGift(input).facts : {}
  const session = start(current.session.rule, current.session.question, facts)
  const items = plan.items.map((item) =>
    item === current ? { session, confirmed: false, origins: {} } : item,
  )
  return { ...plan, items, gift: input }
}
export function applyGift(plan: Plan, input: GiftInput) {
  return change(plan, input)
}
export function clearGift(plan: Plan) {
  return change(plan)
}
export function confirmedGift(plan: Plan) {
  return plan.items.some((p) => p.session.rule.id === 'gift' && p.confirmed) ? plan.gift : undefined
}
