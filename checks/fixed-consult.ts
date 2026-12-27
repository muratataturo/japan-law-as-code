import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  leave: ['months', 'total', 'attended', 'minutes', 'period', 'days', 'applicability'],
  notice: ['notice', 'applicability'],
  conversion: ['contracts', 'months', 'applicability'],
  jobletter: ['request', 'age'],
  sigrate: ['rateUse', 'rateScene', 'rateCar'],
  phonefine: ['mobileUse', 'mobileKind', 'mobileCar'],
  termnotice: [
    'termScene',
    'termPrior',
    'termCount',
    'termService',
    'termMode',
    'termEnd',
    'termTold',
    'termLead',
  ],
  termletter: ['letterStage', 'termPrior', 'termCount', 'termService', 'letterAsked'],
  termcap: ['capKind', 'capChange'],
  termlong: ['extendPlan', 'termCount', 'termService'],
  termrenew: ['renewFocus', 'renewOffer', 'renewGround', 'renewRefusal'],
  payfile: ['filingPay', 'filingCase', 'filingOther', 'secondPay', 'filingCredits'],
}
type Row = {
  id: string
  title: string
  question: string
  expected: string[]
  cases: string[]
  facts: Record<string, Scalar>
}
const rows: Row[] = [
  {
    id: 'term-trio',
    title: '年収5,000万円と雇止めの予告・理由の証明',
    question: '年収5000万円の会社員の税金と雇止めの予告と理由証明書を教えて',
    cases: ['salary-50m', 'termnotice-three', 'termletter-told'],
    expected: ['salary', 'termnotice', 'termletter'],
    facts: {
      gross: 50000000,
      termScene: 'end',
    },
  },
  {
    id: 'term-deadline',
    title: '3月31日満了の30日前と証明書',
    question: '有期契約を3回更新。雇止めの予告期限と理由証明書は？契約満了日は2026年3月31日です',
    cases: ['termnotice-march', 'termletter-told'],
    expected: ['termnotice', 'termletter'],
    facts: {
      termScene: 'end',
      termCount: 'many',
      termMode: 'deadline',
      termEnd: '2026-03-31',
    },
  },
  {
    id: 'term-late',
    title: '1日足りない予告と理由書',
    question:
      '有期契約を3回更新し、2026年3月31日が満了。2026年3月2日に雇止めの予告。間に合う？理由証明書も請求した',
    cases: ['termnotice-late', 'termletter-told'],
    expected: ['termnotice', 'termletter'],
    facts: {
      termScene: 'end',
      termCount: 'many',
      termMode: 'dates',
      termEnd: '2026-03-31',
      termTold: '2026-03-02',
      letterAsked: 'yes',
    },
  },
  {
    id: 'term-rule',
    title: '更新3回と雇止め法理',
    question: '3回更新した。雇止めの予告は何日前？雇止め法理とは？',
    cases: ['termnotice-three', 'termrenew-guide'],
    expected: ['termnotice', 'termrenew'],
    facts: {
      termScene: 'end',
      termCount: 'many',
      termMode: 'rule',
      renewFocus: 'guide',
    },
  },
  {
    id: 'term-double',
    title: '予告後に求める2種類の書類',
    question: '雇止め理由証明書と離職票が欲しい',
    cases: ['termletter-told', 'jobletter-want'],
    expected: ['termletter', 'jobletter'],
    facts: {},
  },
  {
    id: 'term-double2',
    title: '離職票と雇止めの理由の証明',
    question: '離職票と雇い止め理由証明書がほしい',
    cases: ['jobletter-want', 'termletter-ended'],
    expected: ['jobletter', 'termletter'],
    facts: {},
  },
  {
    id: 'term-receipt',
    title: '会社への理由の請求と離職証明書の省略',
    question: '雇止め後に理由証明書を請求した。離職証明書は省略できる？',
    cases: ['termletter-ended', 'jobletter-silent'],
    expected: ['termletter', 'jobletter'],
    facts: {
      letterStage: 'ended',
      letterAsked: 'yes',
    },
  },
  {
    id: 'term-both',
    title: '更新2回・1年ちょうどの予告と理由証明',
    question: '有期契約を2回更新。勤続1年ちょうど。雇止めの予告と理由証明書は？',
    cases: ['termnotice-one-year', 'termletter-short'],
    expected: ['termnotice', 'termletter'],
    facts: {
      termScene: 'end',
      termCount: 'two',
      termService: 'year',
    },
  },
  {
    id: 'term-after',
    title: '満了後の理由証明と予告時期',
    question: '雇止め後に理由証明書を請求した。雇止め予告の対象だった？',
    cases: ['termletter-ended', 'termnotice-three'],
    expected: ['termletter', 'termnotice'],
    facts: {
      termScene: 'end',
      letterStage: 'ended',
      letterAsked: 'yes',
      termMode: 'rule',
    },
  },
  {
    id: 'term-span',
    title: '更新2回で1年超、これから証明を求める',
    question: '雇止め予告の対象は？勤続1年半、2回更新した。理由証明書を請求したい',
    cases: ['termnotice-over', 'termletter-plan'],
    expected: ['termnotice', 'termletter'],
    facts: {
      termScene: 'end',
      termCount: 'two',
      termService: 'over',
      letterAsked: 'no',
      termMode: 'rule',
    },
  },
  {
    id: 'term-none',
    title: '事前に不更新を明示した予告と理由証明',
    question: '契約時にあらかじめ更新しないと明示された。雇止めの予告と理由証明書は？',
    cases: ['termnotice-excluded', 'termletter-prior'],
    expected: ['termnotice', 'termletter'],
    facts: {
      termScene: 'end',
      termPrior: 'yes',
    },
  },
  {
    id: 'term-evidence',
    title: '理由証明の請求と更新拒否の評価',
    question: '雇止めの通知を受けました。理由証明書の請求と雇止めの効力について',
    cases: ['termletter-told', 'termrenew-expect'],
    expected: ['termletter', 'termrenew'],
    facts: {
      letterStage: 'told',
    },
  },
  {
    id: 'term-intent',
    title: '満了前の申込みと理由証明',
    question: '満了前に更新を申し込んだ。雇い止めの効力と理由証明書を教えて',
    cases: ['termrenew-refusal', 'termletter-told'],
    expected: ['termrenew', 'termletter'],
    facts: {
      renewOffer: 'by',
      renewFocus: 'apply',
    },
  },
  {
    id: 'term-general',
    title: '更新への期待と会社に求める書面',
    question: '雇止めとみなし承諾の条件を知りたい。理由証明書は請求できる？',
    cases: ['termrenew-guide', 'termletter-told'],
    expected: ['termrenew', 'termletter'],
    facts: {
      renewFocus: 'guide',
    },
  },
  {
    id: 'term-expect',
    title: '申込みの時期と予告の期限',
    question: '労働契約法19条の更新申込みと雇止めの予告期限は？',
    cases: ['termrenew-unclear', 'termnotice-march'],
    expected: ['termrenew', 'termnotice'],
    facts: {
      termScene: 'end',
      termMode: 'deadline',
    },
  },
  {
    id: 'term-window',
    title: '更新上限の短縮とみなし承諾',
    question: '有期契約の通算期間の上限の短縮と雇止め法理とは？',
    cases: ['termcap-lower', 'termrenew-guide'],
    expected: ['termcap', 'termrenew'],
    facts: {
      capKind: 'span',
      capChange: 'lower',
      renewFocus: 'guide',
    },
  },
  {
    id: 'term-limit',
    title: '更新上限を新設する理由と雇止めの時期',
    question: '有期契約の更新回数の上限を新設する理由の説明は必要？雇止め予告の期限も知りたい',
    cases: ['termcap-set', 'termnotice-march'],
    expected: ['termcap', 'termnotice'],
    facts: {
      capKind: 'count',
      capChange: 'set',
      termScene: 'end',
      termMode: 'deadline',
    },
  },
  {
    id: 'term-limit2',
    title: '更新上限の短縮と不更新の理由書',
    question: '有期契約の通算契約期間の上限を短縮。説明は必要？雇止め理由証明書も知りたい',
    cases: ['termcap-lower', 'termletter-told'],
    expected: ['termcap', 'termletter'],
    facts: {
      capKind: 'span',
      capChange: 'lower',
    },
  },
  {
    id: 'term-effort',
    title: '更新期間を長くする努力と上限の新設',
    question: '有期契約の更新期間の長期化と更新上限の新設時の説明は？',
    cases: ['termlong-once', 'termcap-set'],
    expected: ['termlong', 'termcap'],
    facts: {
      capChange: 'set',
    },
  },
  {
    id: 'term-count',
    title: '更新回数の上限と長めの契約',
    question: '更新回数の上限を新設する場合、有期契約の期間を長くする努力義務は？',
    cases: ['termcap-set', 'termlong-first'],
    expected: ['termcap', 'termlong'],
    facts: {
      capKind: 'count',
      capChange: 'set',
    },
  },
  {
    id: 'term-extend',
    title: '次回も更新する場合の2つの基準',
    question: '有期契約を1回更新した。勤続1年半で次も更新。契約期間を長くする配慮と無期転換の条件も知りたい',
    cases: ['termlong-once', 'conversion-three'],
    expected: ['termlong', 'conversion'],
    facts: {
      termCount: 'one',
      termService: 'over',
      extendPlan: 'yes',
    },
  },
  {
    id: 'term-employment',
    title: '無期転換と雇止め法理',
    question: '無期転換を申し込める条件と雇止め法理とは？',
    cases: ['conversion-three', 'termrenew-guide'],
    expected: ['conversion', 'termrenew'],
    facts: {
      renewFocus: 'guide',
    },
  },
  {
    id: 'term-different',
    title: '雇止めの予告と無期転換を別々に確認',
    question: '雇止め予告の対象と無期転換の要件をそれぞれ教えて',
    cases: ['termnotice-three', 'conversion-three'],
    expected: ['termnotice', 'conversion'],
    facts: {
      termScene: 'end',
      termMode: 'rule',
    },
  },
  {
    id: 'term-certificate',
    title: '理由証明と無期転換',
    question: '雇止め理由証明書と無期転換を申し込める条件が知りたい',
    cases: ['termletter-ended', 'conversion-three'],
    expected: ['termletter', 'conversion'],
    facts: {},
  },
  {
    id: 'term-issue',
    title: '予告と更新を求める権利と理由証明',
    question: '雇止めの予告と理由証明書と更新を求める場合の条件を知りたい',
    cases: ['termnotice-three', 'termletter-told', 'termrenew-guide'],
    expected: ['termnotice', 'termletter', 'termrenew'],
    facts: {
      termScene: 'end',
      renewFocus: 'guide',
    },
  },
  {
    id: 'term-tax',
    title: '年収と更新上限の説明',
    question: '年収5000万円の税金と有期契約の更新上限を引き下げるときの説明を教えて',
    cases: ['salary-50m', 'termcap-lower'],
    expected: ['salary', 'termcap'],
    facts: {
      gross: 50000000,
      capChange: 'lower',
    },
  },
  {
    id: 'term-tax2',
    title: '年収と更新する期間への配慮',
    question: '年収5000万円の税金と有期労働契約の更新期間の長期化について',
    cases: ['salary-50m', 'termlong-once'],
    expected: ['salary', 'termlong'],
    facts: {
      gross: 50000000,
    },
  },
  {
    id: 'term-tax3',
    title: '年収と雇止めの効力',
    question: '年収5000万円の税金と雇止めの効力を教えて',
    cases: ['salary-50m', 'termrenew-expect'],
    expected: ['salary', 'termrenew'],
    facts: {
      gross: 50000000,
    },
  },
  {
    id: 'term-tax4',
    title: '年収と理由証明の請求',
    question: '年収5000万円の税金と雇止め理由証明書',
    cases: ['salary-50m', 'termletter-told'],
    expected: ['salary', 'termletter'],
    facts: {
      gross: 50000000,
    },
  },
  {
    id: 'term-tax5',
    title: '年収と雇止めの予告日',
    question: '年収5000万の税金と雇い止めの予告の期限を知りたい',
    cases: ['salary-50m', 'termnotice-march'],
    expected: ['salary', 'termnotice'],
    facts: {
      gross: 50000000,
      termScene: 'end',
      termMode: 'deadline',
    },
  },
  {
    id: 'term-full',
    title: '給与の税・確定申告・雇止めの予告・理由証明',
    question: '年収5000万円の会社員の税金と確定申告は？雇止めの予告期限と理由証明書についても知りたい',
    cases: ['salary-50m', 'payfile-fifty', 'termnotice-march', 'termletter-told'],
    expected: ['salary', 'payfile', 'termnotice', 'termletter'],
    facts: {
      gross: 50000000,
      filingPay: 50000000,
      termScene: 'end',
      termMode: 'deadline',
    },
  },
  {
    id: 'term-reverse',
    title: '雇止めの予告期間と給与の税',
    question: '雇止めの予告の対象は？年収5000万の税金も教えて',
    cases: ['termnotice-three', 'salary-50m'],
    expected: ['termnotice', 'salary'],
    facts: {
      gross: 50000000,
      termScene: 'end',
      termMode: 'rule',
    },
  },
  {
    id: 'term-speed',
    title: '雇止めの通知と普通車の交通違反',
    question: '雇止め予告の期限と普通車の信号無視の反則金',
    cases: ['termnotice-march', 'sigrate-red-car'],
    expected: ['termnotice', 'sigrate'],
    facts: {
      rateCar: 'car',
      termScene: 'end',
      termMode: 'deadline',
    },
  },
  {
    id: 'term-device',
    title: '普通車の携帯電話使用と雇止めの理由',
    question: '普通車の携帯電話使用等（保持）の反則金と雇止め理由証明書は？',
    cases: ['phonefine-holding-car', 'termletter-ended'],
    expected: ['phonefine', 'termletter'],
    facts: {
      mobileCar: 'car',
      mobileKind: 'holding',
    },
  },
  {
    id: 'term-lost',
    title: '雇止めの予告と離職票の交付希望',
    question: '雇い止めの予告期限と離職票の交付を希望するときの手続',
    cases: ['termnotice-march', 'jobletter-want'],
    expected: ['termnotice', 'jobletter'],
    facts: {
      termScene: 'end',
      termMode: 'deadline',
    },
  },
  {
    id: 'term-leave',
    title: '有休の付与と雇止めの理由',
    question: '有給休暇の付与日数と雇止め理由証明書を請求できるか教えて',
    cases: ['leave-full', 'termletter-told'],
    expected: ['leave', 'termletter'],
    facts: {},
  },
  {
    id: 'term-notice',
    title: '解雇予告手当と雇止めの30日前',
    question: '解雇予告手当と雇止めの予告期限はどう違う？',
    cases: ['notice-twenty', 'termnotice-march'],
    expected: ['notice', 'termnotice'],
    facts: {
      termScene: 'end',
      termMode: 'deadline',
    },
  },
  {
    id: 'term-days',
    title: '4週間前の予告と更新への期待',
    question: '雇い止めを28日前に通知された。間に合った？更新への期待は？',
    cases: ['termnotice-four-weeks', 'termrenew-expect'],
    expected: ['termnotice', 'termrenew'],
    facts: {
      termScene: 'end',
      termMode: 'days',
      termLead: 28,
    },
  },
  {
    id: 'term-boundary',
    title: '満了当日の予告と理由証明',
    question: '雇止めの予告は0日前でした。理由証明書は請求できますか',
    cases: ['termnotice-same', 'termletter-told'],
    expected: ['termnotice', 'termletter'],
    facts: {
      termScene: 'end',
      termMode: 'days',
      termLead: 0,
    },
  },
  {
    id: 'term-leap',
    title: 'うるう日と雇止めの申込み',
    question: '契約満了日は2028年3月30日。雇止めの予告期限と更新を求める場合の条件を知りたい',
    cases: ['termnotice-leap', 'termrenew-guide'],
    expected: ['termnotice', 'termrenew'],
    facts: {
      termScene: 'end',
      termMode: 'deadline',
      termEnd: '2028-03-30',
      renewFocus: 'guide',
    },
  },
]
export const fixedExamples: ConsultExample[] = rows.map(({ question, expected, facts }) => ({
  question,
  expected,
  ...(expected.includes('salary') ? { gross: typeof facts.gross === 'number' ? facts.gross : null } : {}),
  fields: Object.fromEntries(
    expected
      .filter((k) => Object.hasOwn(blank, k))
      .map((k) => [
        k,
        Object.fromEntries(blank[k].map((field) => [field, facts[k + '.' + field] ?? facts[field] ?? null])),
      ]),
  ),
}))
// Reuse requires the same employment relationship and an explicit choice.
function reuseFor(id: string): Pick<Journey, 'reuse' | 'reuseKeys'> {
  const both = ['termPrior', 'termCount']
  if (id === 'term-after') return { reuse: { termnotice: 'termletter' }, reuseKeys: { termnotice: both } }
  if (['term-trio', 'term-issue', 'term-full', 'term-boundary'].includes(id))
    return { reuse: { termletter: 'termnotice' }, reuseKeys: { termletter: both } }
  if (['term-deadline', 'term-late', 'term-span'].includes(id))
    return { reuse: { termletter: 'termnotice' }, reuseKeys: { termletter: ['termPrior'] } }
  return {}
}
export const fixedJourneys: Journey[] = rows.map(({ id, question, cases }) => ({
  id,
  question,
  cases,
  ...reuseFor(id),
  ...(id === 'term-both'
    ? { omitInactive: { 'termnotice-one-year': ['termPrior'], 'termletter-short': ['termPrior'] } }
    : {}),
}))
export const fixedTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
