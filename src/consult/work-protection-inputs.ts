import type { Facts, Rule } from '../engine.ts'
import { workProtectionIds } from '../router/work-protection.ts'
import { yen } from '../router/inputs.ts'

// A monthly salary is not automatically the period gross. A single reported
// amount is not necessarily the maximum. These facts always need confirmation.
const labels = {
  avgDaily:
    /(?:確定した)?(?:1日(?:分)?の)?平均賃金(?:日額)?(?:は|が|:)?(?:1日(?:あたり|当たり|につき|分)?(?:は|が|:)?|日額)?/,
  grossPeriod:
    /(?:当該|今(?:回|月)の|1)?(?:支払(?:い)?期(?:間)?の?)?(?:減給前の)?(?:賃金(?:の)?総額|総賃金(?:額)?|給与総額)(?:は|が|:)?/,
  largestCut:
    /(?:(?:最大の?1件|1件(?:あたり|当たり)?)(?:の)?(?:減給(?:額)?)?|最大(?:の)?減給(?:額)?|減給(?:額)?(?:の)?最大(?:額)?|1件(?:あたり|当たり)?(?:で)?最大(?:の減給(?:額)?)?)(?:は|が|:)?/,
  allCuts:
    /(?:(?:この|同じ|当該)?支払(?:い)?期(?:間)?(?:の)?)?(?:減給(?:額)?(?:の)?(?:合計(?:額)?|総額)|合計(?:の)?減給(?:額)?|減給額計)(?:は|が|:)?/,
}
function amounts(rule: Rule, s: string, facts: Facts) {
  if (
    /銭|小数|概算|推定|月額平均|年間平均|去年の|昨年の|前年の|以前は|見込|予定額|予想|仮定|目安|多分|たぶん|手取り|友人|知人|ならば|ないし|あるいは|場合によ|複数の支払|翌月に分|に分け/.test(
      s,
    )
  )
    return
  for (const [key, label] of Object.entries(labels)) {
    const rx = new RegExp('(?:' + label.source + ')([0-9,億万千百]+(?:円|万|億))', 'g')
    const hits = [...s.matchAll(rx)]
    if (hits.length !== 1) continue
    const { 0: token, 1: raw, index } = hits[0]
    if (
      /(?:最低|仮の|前年の|月の平均|時給の|年の|別の|基本給|前の|手取|相手の|減給後の|年間の|昨年度の|1か月の|月額の|同僚の|前回の|別の人の)$/.test(
        s.slice(0, index),
      )
    )
      continue
    if (
      /^(?:[\d.]|[、,とやか]\d+(?:万|円)|未満|以上|強|弱|ずつ|程度|足|不足|不足分|増|減|ほど|位|くらい|分の|引き|差し|から|超|以下|になった場合)/.test(
        s.slice(index + token.length),
      )
    )
      continue
    const v = yen(raw.replace(/円$/, ''))
    const f = rule.fields[key]
    if (v !== undefined && f.type === 'integer' && v >= f.min && v <= f.max) facts[key] = v
  }
}

export function protectionFacts(rule: Rule, s: string, facts: Facts) {
  if (!workProtectionIds.has(rule.id)) return
  if (
    /ではな|じゃな|訂正|たとえば|例えば|以前|希望|の例|複数の会社|別の会社|[0-9]円(?:か|と|や)[0-9]|変更前/.test(
      s,
    )
  )
    return
  if (rule.id === 'wagecut') amounts(rule, s, facts)
  if (rule.id === 'paycycle') {
    if (/(?:普通|通常)の(?:賃金|給与|給料)/.test(s) && !/賞与|臨時|手当|ボーナス/.test(s))
      facts.payNature = 'ordinary'
    if (
      /年金|税金|住民税|社会保険|締め?日|別の日|変更|休日|土日|祝日|遅れ|過ぎ|給与明細|賞与|ボーナス|手当|振込日|[0-9]日.{0,12}[0-9]日/.test(
        s,
      )
    )
      return
    const patterns = [
      ...s.matchAll(
        /(?:給与|給料|賃金)(?:の)?(?:日|は|を|が|支払(?:い)?日)?(?:を|が|は|:)?(毎月(?:第[1-4][月火水木金土日]曜(?:日)?|(?:[1-9]|1\d|2[0-8])日|末(?:日)?)|(?:2か月|2ヶ月|2カ月)ごとの?末日)/g,
      ),
    ]
    if (
      patterns.length === 1 &&
      !/(?:日|末|曜)から|までの間|以降|より|第.{1,4}と|隔週|の間|とは別|(?:日|末)(?:や|と|か|、)(?:毎|第|月|[0-9])/.test(
        s,
      )
    ) {
      const date = patterns[0][1]
      facts.payPattern = date.includes('第') ? 'weekday' : date.startsWith('2') ? 'skip' : 'fixed'
    }
  }
  if (rule.id === 'exitproof') {
    const requested = [
      ['length', /使用期間|勤務期間|在職期間|働いた期間/],
      ['duties', /業務の種類|仕事の種類|業務内容/],
      ['position', /地位|役職/],
      ['wages', /給料|賃金|給与/],
      ['cause', /退職(?:の)?(?:理由|事由)|解雇(?:の)?理由/],
    ] as const
    const clause = s
      .split(/[。!?;]+/)
      .filter((q) =>
        /退職(?:時の?|の)?証明|(?:勤務期間|働いた期間|在職期間|使用期間)(?:だけ|のみ)?(?:を|の)?証明/.test(q),
      )
    if (
      clause.length !== 1 ||
      /源泉徴収|年収|未払|給与所得|退職金|勤続年数|在職証明|解雇(?:の)?理由(?:の)?証明|交通費|雇用保険|手当|残業|支払日|天引き/.test(
        clause[0],
      )
    )
      return
    const items = requested.filter(([, pattern]) => pattern.test(clause[0]))
    if (items.length === 1) facts.exitField = items[0][0]
  }
}

export const protectionReplies: Record<string, Record<string, string[]>> = {
  'wagecut.cutScope': {
    discipline: ['就業規則の制裁で金額は確定', '就業規則の懲戒で確定'],
    other: ['欠勤控除', '降格', '弁償', '損害賠償'],
  },
  'workpenalty.breach': {
    labor: ['労働契約の不履行', '雇用契約の違反', '労働契約に違反'],
    separate: ['貸付金', '研修費', '業務委託'],
  },
  'workpenalty.damageTerm': {
    fine: ['違約金を事前に決めた', '事前に罰金を決めた'],
    set: ['事前に損害額を固定', 'あらかじめ賠償額を決めた'],
    actual: ['発生後の実損だけ', '事後に実損だけ請求'],
  },
  'paydeduct.deductKind': {
    part: ['一部控除', '給与の一部を控除', '通常の賃金から一部控除'],
    other: ['差押え', '差し押さえ', '相殺', '制裁'],
  },
  'paydeduct.deductBasis': {
    law: ['法令の根拠あり', '法令で認められている'],
    union: ['過半数組合との書面協定にある'],
    representative: ['過半数組合なしで過半数代表の書面協定にある'],
    outside: ['協定の範囲外で法令の根拠もない'],
    none: ['慣行のみ', '慣行だけ'],
  },
  'paycycle.payNature': {
    ordinary: ['通常の賃金', '普通の給与', '通常の給与', 'いつもの給料'],
    bonus: ['臨時の賃金', '賞与と確認済み'],
    award: ['省令の賞与相当手当'],
  },
  'paycycle.payPattern': {
    fixed: ['月末', '毎月末', '毎月末日', '毎月25日'],
    skip: ['2か月ごとの末日', '隔月の月末'],
    weekday: ['毎月第4金曜日', '毎月第3金曜日'],
    window: ['毎月20日から25日の間'],
  },
  'exitproof.exitField': {
    length: ['勤務期間', '在職期間', '使用期間'],
    duties: ['仕事の種類', '業務の種類'],
    position: ['地位', '役職'],
    wages: ['賃金', '給料', '給与'],
    cause: ['退職理由', '退職の事由', '解雇理由'],
  },
  'exitproof.itemRequest': {
    yes: ['請求した', '依頼した', 'はい'],
    no: ['請求していない', '頼んでいない', 'ほかの項目だけ', 'いいえ'],
  },
  'dismissproof.proofTiming': {
    notice: ['解雇予告期間中', '予告期間内', '解雇予告後で退職前'],
    after: ['退職後に初めて', '退職後の初回請求'],
    other: ['解雇予告前', '予告なし'],
  },
  'dismissproof.proofExit': {
    pending: ['まだ在職中', '在職中', '退職前'],
    dismissed: ['予告通り解雇', '予告どおり解雇された'],
    different: ['別の事由で退職した', '自己都合で退職した'],
  },
}
