import { averageIds } from '../router/average.ts'
import { yen } from '../router/inputs.ts'
import { getRule } from '../registry.ts'
import { fieldError, type Facts } from '../engine.ts'
import { labelledFacts } from './labels.ts'
import { normalizeDates } from './dates.ts'
import { quantityWords } from './numbers.ts'
const payKinds = {
  fixed: ['月給のみ', '月給だけ', '固定給のみ', '月給制のみ'],
  variable: ['時給だけ', '日給だけ', '時給のみ', '日給のみ', '出来高払いのみ'],
  mixed: ['混合給', '両方ある', '時給と通勤手当', '日給と通勤手当', '月給と日給'],
  unclear: ['内訳不明', '内訳が不明'],
}
const calculated = {
  ...payKinds,
  known: ['計算済みで整数円', '整数円', '円だけ', '銭なし'],
  fraction: ['銭あり', '銭まで', '銭単位', '小数あり'],
}
const confirmed = {
  standard: ['除外と期間を確認済み', '期間と除外を確認した', '確認済み'],
  review: ['未確認', '日雇い', 'まだ確認していない'],
}
export const averageReplies: Record<string, Record<string, string[]>> = {
  'avgspan.closing': {
    other: ['締め日不明', '複数の締め日'],
    end: ['月末', '末日', '毎月末', '月末締め'],
    fixed: ['毎月同じ日', '固定日'],
    none: ['なし', '締め日はない', '締め日なし'],
  },
  'avgspan.history': {
    other: ['勤務状況が不明', '入社日が不明'],
    full: ['期間内に入社も除外もない', 'どちらもない'],
    short: ['入社直後', '入社3か月未満'],
    skip: ['育休あり', '試用期間あり', '除外あり'],
  },
  'wageitem.item': {
    temporary: ['臨時の賃金'],
    injury: ['労災で療養休業'],
    employer: ['使用者の責任で休業'],
    other: ['支払いの性質が不明'],
    monthly: ['基本給', '残業代'],
    commute: ['毎月の通勤手当', '月額の通勤手当'],
    bonus: ['半年ごとのボーナス', '年2回の賞与', '年1回の賞与'],
    quarter: ['定期的に3か月ごとの賃金'],
    trial: ['試用期間'],
    care: ['育児休業', '介護休業', '育休'],
    maternity: ['産前産後休業'],
    kind: ['現物支給'],
  },
  'avgwage.payKind': payKinds,
  'avgwage.check': confirmed,
  'offamount.payKind': calculated,
  'offamount.check': confirmed,
  'fireamount.payKind': calculated,
  'fireamount.check': confirmed,
  'offamount.offScope': {
    full: ['会社の責任で終日', '使用者の責任で終日休業', '会社の責任で丸1日休業'],
    partial: ['一部のみ', '部分休業', '半日だけ', '午前だけ', '午後だけ'],
    other: ['責任不明', '不可抗力', '天災'],
  },
  'fireamount.applicability': {
    standard: ['例外も制限もない', '例外なし', '制限なしで例外なし'],
    review: ['試用期間', '例外がある', '制限あり'],
  },
  'advancepay.wages': {
    other: ['両方', '範囲が不明'],
    earned: ['もう働いた分', '既に働いた分', '働いた分だけ', 'すでに働いた分'],
    future: ['これからの分だけ', 'これから働く分だけ'],
  },
  'advancepay.person': {
    other: ['生計関係が不明'],
    self: ['本人', '私', '自分'],
    supported: ['私が養っている人', '自分の収入で生計を維持する人'],
    outside: ['無関係の人', '生計は別の友人'],
  },
  'advancepay.purpose': {
    other: ['ほかの理由', '理由が不明'],
    birth: ['出産', '出産費用'],
    illness: ['病気', '疾病'],
    disaster: ['災害', '被災'],
    marriage: ['結婚'],
    death: ['死亡'],
    return: ['やむを得ない帰郷'],
    living: ['普通の生活費'],
  },
}
const salaries = ['avgwage', 'offamount', 'fireamount']
export function discardedWages(id: string, facts: Facts, key: string, changed: boolean) {
  const rule = getRule(id)
  if (!rule || !averageIds.has(id)) return []
  const discarded = new Set(rule.inactive?.(facts) ?? [])
  if (changed) {
    if (key === 'payKind')
      for (const part of ['fixedPay', 'earnedPay', 'workDays', 'dailySen', 'dailyYen']) discarded.add(part)
    if (key === 'spanDays')
      for (const part of ['fixedPay', 'earnedPay', 'workDays', 'check']) discarded.add(part)
  }
  return [...discarded].filter((k) => k in facts)
}
export function averageFacts(id: string, input: string, today: string): Facts | undefined {
  if (!averageIds.has(id)) return
  const q = quantityWords(normalizeDates(input.normalize('NFKC').replace(/\s/g, '')) ?? '')
  const rule = getRule(id)!
  const facts: Facts = {}
  const add = (key: string, value: number | string | undefined) => {
    if (value !== undefined && rule.fields[key] && !fieldError(rule.fields[key], value)) facts[key] = value
  }
  if (
    !q ||
    /ではなく|じゃなく|ではない|でない|かもしれ|仮に|例えば|または|又は|ないし|あるいは|もしくは|それとも|(?:円|銭|日)(?:から|か|と)\d+|見込み|想定|不明|手取り(?:額|で|が|の|は)?\d|ではな|じゃな|でなく|もらえなかったら|だいたい|およそ|約\d|[~〜]|以上|未満|以内|を除|分から|わから/.test(
      q,
    )
  )
    return facts
  Object.assign(facts, labelledFacts(rule, q, today))
  function one(key: string, choices: Record<string, RegExp>) {
    const hits = Object.keys(choices).filter((k) => choices[k].test(q))
    if (hits.length === 1) add(key, hits[0])
  }
  function n(key: string, re: RegExp) {
    const a = [...q.matchAll(re)]
    if (a.length === 1) add(key, Number(a[0][1]))
  }
  if (id === 'avgspan') {
    const closes = [...q.matchAll(/(?<![0-9年./-])(?<![0-9]月)(\d{1,2})日締[切め]/g)]
    const end = /月末締[切め]|毎月末日締[切め]/.test(q),
      none = /締[切め]日(?:は|が)?(?:なし|ない|ありません)/.test(q)
    if (Number(end) + Number(none) + closes.length === 1) {
      if (closes.length === 1) {
        add('cutDay', Number(closes[0][1]))
        if (facts.cutDay) add('closing', 'fixed')
      } else add('closing', end ? 'end' : 'none')
    }
    const dates = [
      ...q.matchAll(
        /(?:休業初日|休業開始日|解雇(?:通告|通知)日|基準日)(?:は|が)?(\d{4})[年/-](\d{1,2})[月/-](\d{1,2})(?:日|(?=\D|$))/g,
      ),
    ]
    if (dates.length === 1) {
      const [, y, m, d] = dates[0]
      add('event', [y, m.padStart(2, '0'), d.padStart(2, '0')].join('-'))
    }
  }
  if (id === 'wageitem') {
    one('item', {
      bonus: /(?:年[12]回|半年(?:ごと|毎)|6か月(?:ごと|毎))の(?:賞与|ボーナス)/,
      commute: /(?:毎月|月額)の通勤手当/,
      trial: /試用期間/,
      maternity: /産前産後休業/,
      care: /育児休業|育休|介護休業/,
      kind: /現物支給/,
    })
  }
  if (id === 'advancepay') {
    one('wages', {
      earned: /(?:既に|すでに|もう)働いた分|働いた分(?:だけ|をもら|を貰|を請求|を受け取)/,
      future: /これから働く分だけ/,
    })
    one('purpose', {
      illness: /病気|疾病/,
      marriage: /結婚/,
      disaster: /被災|災害/,
      birth: /出産/,
      death: /死亡/,
      return: /やむを得(?:ない|ず).{0,10}帰郷/,
    })
    if (/(?:これから|来月|将来|まだ働いていない|翌月)/.test(q) && facts.wages === 'earned') delete facts.wages
    if (facts.purpose === 'return') n('returnDays', /(?<![\d月])(\d+)日間(?:の)?帰郷/g)
  }
  if (id === 'offamount') {
    const days = [
      ...q.matchAll(
        /(?<![\d年月./-])(\d+)日(?:間|分)?(?:の|だけ)?(?:終日)?休業(?!日数)|休業手当(?:を|は|が)?(\d+)日(?:間|分)/g,
      ),
    ]
    if (
      days.length === 1 &&
      !/(?:月|週|年)(?:の)?\d+日(?:休業|の休業)|\d+日(?:の)?(?:月曜|火曜|水曜|木曜|金曜|土曜|日曜)/.test(q)
    )
      add('offDays', Number(days[0][1] ?? days[0][2]))
    if (/部分休業|半日(?:だけ)?休業/.test(q)) add('offScope', 'partial')
  }
  if (id === 'fireamount') {
    n('notice', /(?<![\d年月./-])(\d+)日前(?:に|の|で)?(?:解雇の?|解雇を)?(?:予告|通告|通知|言われ)/g)
    if (/(?:郵送|郵便|書面|送[まり]|届い|受け取|配達|メール|発信|発送|到達)/.test(q)) delete facts.notice
    else if (/即日解雇/.test(q)) {
      if (/日前/.test(q)) delete facts.notice
      else add('notice', 0)
    }
  }
  if (salaries.includes(id)) {
    const otherPersons =
      /(?:同僚|家族|他人|他の人|別の人|友人|(?:夫|妻|父|母)(?:の|は|が)|前の(?:職場|会社)|前職|昨年の|去年の|と比較|2人|二人|別の会社)/.test(
        q,
      )
    if (otherPersons) return {}
    if (facts.offScope === 'partial') return { offScope: 'partial' }
    if (typeof facts.notice === 'number' && facts.notice >= 30) return { notice: facts.notice }
    const both = /(?:解雇|予告手当)/.test(q) && /休業手当/.test(q)
    const a = [
      ...q.matchAll(
        /平均賃金(?:は|が)?(?:1日|日額)?([\d,万億千百]+)円(?:(\d{1,2})銭)?(?![\d銭台]|程度|前後|くらい|ぐらい|と仮定|ならば|から|では)/g,
      ),
    ]
    if (
      id !== 'avgwage' &&
      a.length === 1 &&
      (!both || /同じ平均賃金/.test(q)) &&
      !/平均賃金.*平均賃金/.test(q)
    ) {
      const value = yen(a[0][1])
      add('dailyYen', value)
      if (facts.dailyYen) {
        add('payKind', a[0][2] ? 'fraction' : 'known')
        if (a[0][2]) add('dailySen', Number(a[0][2]))
      }
    }
    if (!facts.payKind && !both) {
      one('payKind', {
        fixed: /(?:月給|固定給|週給)(?:のみ|だけ|制のみ)/,
        variable: /(?:時給|日給|出来高給)(?:のみ|だけ|制のみ)/,
        mixed: /混合給|(?:時給|日給)(?:と|に)(?:月額|毎月)の通勤手当/,
      })
      n('spanDays', /(?:暦日数|対象期間の暦日|算定期間の暦日)(?:は|が)?(\d+)日/g)
      if (facts.payKind === 'mixed' || facts.payKind === 'variable')
        n('workDays', /(?:実働日数|労働日数|実労働日数)(?:が|は)?(\d+)日/g)
      for (const [key, re] of [
        [
          'fixedPay',
          /(?:固定部分|固定給|月給)(?:の)?(?:3か月分の)?(?:総額|合計)(?:は|が)?([\d,万億千百]+)円/g,
        ],
        ['earnedPay', /(?:変動部分|日給部分|時給部分)(?:の)?(?:総額|合計)(?:は|が)?([\d,万億千百]+)円/g],
      ] as const) {
        if (
          !facts.payKind ||
          (key === 'fixedPay' && facts.payKind === 'variable') ||
          (key === 'earnedPay' && facts.payKind === 'fixed')
        )
          continue
        const hits = [...q.matchAll(re)]
        if (hits.length === 1) add(key, yen(hits[0][1]))
      }
    }
  }
  if (
    (facts.payKind || facts.offScope || facts.purpose || facts.closing) &&
    rule.inactive?.(facts).some((k) => Object.hasOwn(facts, k))
  )
    return {}
  return facts
}
