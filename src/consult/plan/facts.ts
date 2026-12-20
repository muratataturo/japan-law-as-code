import { roadFacts } from '../road.ts'
import { comparisonWording, incompleteStart, contractTerm } from './calendar.ts'
import type { Rule, Facts } from '../../engine.ts'
import { unambiguousText } from '../../router/inputs.ts'
import { start, type Dialog } from '../dialog.ts'
import { readReply } from '../reply.ts'
import { quantityWords } from '../numbers.ts'
import { salaryFacts } from './salary-input.ts'
import { separateDebt, shortLateFee } from './spoken.ts'
import { topicRule } from './topics.ts'

type Label = [key: string, pattern: RegExp]
// An amount in one clause must be tied to its own subject. No attribution by order.
const principal: Label = [
  'principal',
  /(?:^|[、。,:;!?])(?:今回の)?(?:(?:借入れ?|貸付け?|ローン|借金)の?)?元本(?:が|は|:)?([\d,億万]+(?:円|万|億))(?=$|[。、,!?でのをと])/g,
]
const late = String.raw`(?:遅延損害金|遅延利率|遅延利息|延滞利息|延滞(?:したら|すると|すれば|時|の場合)|(?:返済|支払い?)(?:が|に|を)?遅れ(?:たら|ると|た場合))(?:の(?:年率|利率))?(?:が|は|:)?(?:年利|年率?)?(\d+(?:\.\d{1,2})?%)`
const anchors: Record<string, Label[]> = {
  income: [
    [
      'taxable',
      /(?<!非)(?:課税所得|課税総所得金額|所得控除後の総所得金額)(?:が|は|:)?(?:別に)?([\d,億万]+(?:円|万|億))(?![\d億万千百十円]|,\d)/g,
    ],
  ],
  estate: [
    [
      'taxable',
      /(?:課税遺産総額|基礎控除後の遺産額)(?:が|は|:)?([\d,億万]+(?:円|万|億))(?![\d億万千百十円]|,\d)/g,
    ],
  ],
  gift: [
    ['general', /一般贈与(?:財産)?(?:の合計)?(?:が|は|:)?([\d,億万]+(?:円|万|億))(?![\d億万千百十円]|,\d)/g],
    [
      'preferred',
      /特例贈与(?:財産)?(?:の合計)?(?:が|は|:)?([\d,億万]+(?:円|万|億))(?![\d億万千百十円]|,\d)/g,
    ],
  ],
  interest: [
    principal,
    [
      'rate',
      /(?<!遅延|延滞|損害金の|損害金)(?:通常(?:の)?(?:利率|年率|金利|利息|利子)|年利|利息|利子|借入金利)(?:が|は|:)?(?:年率?|年利)?(\d+(?:\.\d{1,2})?%)/g,
    ],
  ],
  damages: [principal, ['rate', new RegExp(late, 'g')]],
  designation: [['credited', /(?:本人請求と計画年休で取得済み|本人請求で取得済み)(?:は|が|:)?(\d+日)/g]],
  wage: [['hourly', /(?<!希望|最低|想定|平均)時給(?:は|が|:)?([\d,万]+円)/g]],
}

function capture(rule: Rule, facts: Facts, key: string, s: string, pattern: RegExp) {
  const matches = [...s.matchAll(pattern)]
  if (matches.length !== 1) return
  const m = matches[0]
  const before = s.slice(0, m.index)
  const after = s.slice(m.index! + m[0].length)
  if (
    /(?:最低|平均|希望|予定|想定|以前の|他の|別の|ではない|非|ほかの|不明な|前の|[他別])$/.test(before) ||
    /^(?:[\d.半%]|から|分の|超|強|弱|未満|以外|では|ずつ|と\d|か\d|欲し|増|減|予定|希望)/.test(after)
  )
    return
  if (
    key === 'rate' &&
    rule.id === 'interest' &&
    /(?:遅延|延滞|損害金|返済が遅).{0,8}$/.test(before.split(/[、。;!?]/).at(-1)!)
  )
    return
  const reply = readReply(rule, key, facts, m[1])
  if (reply.kind === 'answer') facts[key] = reply.value
}

export function draft(id: string, question: string, ids: string[]): Dialog {
  const rule = topicRule(id)
  if (!rule) throw Error('未収録のテーマです。')
  if (id === 'salary') {
    const facts = salaryFacts(question)
    return { ...start(rule, question, facts), proposed: Object.keys(facts) }
  }
  if (id === 'period') {
    const missing = incompleteStart(question)
    if (missing) return { ...start(rule, question, missing.facts), proposed: Object.keys(missing.facts) }
    const duration = contractTerm(question)
    if (duration) return { ...start(rule, question, duration), proposed: Object.keys(duration) }
    return { ...start(rule, comparisonWording(question)), question }
  }
  const road = roadFacts(id, question, ids)
  if (road) return { ...start(rule, question, road), proposed: Object.keys(road) }
  const d = start(rule, question)
  if (
    ['interest', 'damages'].includes(id) &&
    separateDebt.test(question.normalize('NFKC').replace(/\s/g, ''))
  )
    return start(rule, question, {})
  if (ids.length <= 1) return d
  const facts = { ...d.facts }
  if (
    id === 'registry' &&
    ids.includes('renounce') &&
    ids.includes('estatefile') &&
    !/出生|出産/.test(question)
  )
    facts.event = 'death'
  // In a combined question, an annual five-day obligation is not a second
  // work schedule. Keep other durations and possible contradictions intact.
  if (
    id === 'leave' &&
    /週(?:に)?[1-7一二三四五六七]日(?:か|または|又は|と|や|もしくは)週(?:に)?[1-7一二三四五六七]日/.test(
      question.normalize('NFKC').replace(/\s/g, ''),
    )
  )
    return start(rule, question, {})
  if (id === 'leave' && !/前職|予定|希望|実働|今週|残業|取れな|変則/.test(question)) {
    let context = question
      .normalize('NFKC')
      .replace(/\s/g, '')
      .replace(/休憩(?:時間)?を除く(?=週(?:に)?\d+時間)/g, '')
      .replace(
        /((?:バイト|アルバイト|パート|会社|職場)(?:に|、))入って(半年|\d+(?:か|カ|ヶ|箇)月)(?=。|です|、|$)/g,
        '$1勤続$2',
      )
      .replace(/(週[1-7]日で)(半年|\d+(?:か|カ|ヶ|箇)月)勤務(?=[、。!?,]|です|$)/g, '$1勤続$2')
    if (ids.includes('designation'))
      context = context.replace(
        /(?:年に?|毎年)(?:5|五)日(?=(?:取る|消化する|取得する|取らせる)(?:必要|義務))/g,
        '年の取得',
      )
    if (context !== question && !/\d\s+\d/.test(question.normalize('NFKC')))
      return { ...start(rule, context), question }
  }
  const raw = unambiguousText(
    question
      .replaceAll('どちらも', '両方とも')
      .replace(/(?:上限|限度)(?:を)?超え(?:ていますか|てる|ますか)?(?=[?？。]|$)/g, '上限の確認'),
  )
  if (!raw) return d
  let s = quantityWords(raw).replaceAll('パーセント', '%')
  if (!unambiguousText(s)) return d
  if (id === 'break' && !/拘束|含む|含め|週の|勤務予定|希望|予定|毎週|残業|所定|応募|変則/.test(s)) {
    // Separate a restatement of the topic from the duration of an actual break.
    // A greeting following a complete question does not turn the final
    // mention of 休憩 into a second duration. Keep corrections and conditions.
    const shorter = s
      .replace(
        /(?<=[。!?]|を確認したい|どうですか|教えて)(?:どうぞ|何卒)?よろしく(?:お願いします|お願いいたします|お願い致します|おねがいします)?[。!?]*$/,
        '',
      )
      .replace(
        /(実働[0-9]+時間(?:半|[0-9]+分)?)で休み(?:は|が)([0-9]+分)(?:だけ)?(?=。(?:最賃|最低賃金|時給)(?:と|や)休憩)/,
        '$1で休憩は$2',
      )
      .replace(
        /[。!?](?:最低賃金|最賃|時給)(?:と|や)休憩(?:時間)?(?:は|も|どっちも|どちらも|[、,]?両方(?:とも)?)(?:アウト|違反|大丈夫|問題ない)(?:ですか)?[?!。]*$/,
        '。',
      )
      .replace(/(\d+時間(?:半|\d+分)?)(?:アルバイト|バイト)し(?:て|た)(?=[、。,!何休]|$)/g, '$1働いて')
      .replace(
        /[。!?](?:最低賃金|最賃|時給|有休|有給)(?:と|や|、)休憩(?:時間)?(?:(?:は|について)(?:どうですか|大丈夫|教えて)?|を確認したい)[?!。]*$/,
        '。',
      )
    if (shorter !== s) Object.assign(facts, start(rule, shorter).facts)
    // “1日8時間半” may include the break. Ask for actual work and only
    // propose the independently labelled break in a separate clause.
    const withoutShift = shorter.replace(/(?:^|で|[、。,])1日\d+時間(?:半|\d+分)?(?=[、。,]休憩)/, '、')
    if (withoutShift !== shorter && !/休憩を含|休憩込|実働|勤務時間/.test(shorter)) {
      const { rest } = start(rule, withoutShift).facts
      if (rest !== undefined) facts.rest = rest
    }
  }
  const multipleLoans = ids.filter((t) => ['interest', 'consumer-delay', 'damages'].includes(t)).length > 1
  if (
    multipleLoans &&
    ids.includes('damages') &&
    ids.includes('interest') &&
    !ids.includes('consumer-delay')
  ) {
    // Only expand an abbreviated, explicitly annual overdue rate inside
    // a loan question. Keep the ordinary and overdue percentages separate.
    const overdue = shortLateFee(s)
    if (overdue && overdue.includes('年'))
      s = s.replace(overdue, '、返済が遅れたら' + overdue.slice(overdue.indexOf('年')))
    if (
      !/元本|追加|残高|ほかにも|別に|二つ|2つ|複数|残り|利息込み|年収|他の|別の|(?:貸し|借り)換え|借り増し|以前|過去|返済済|完済/.test(
        s,
      ) &&
      (s.match(/[万億]円?|(?<![万億])円/g)?.length ?? 0) === 1
    ) {
      s = s.replace(
        /(^|[、。,:;!?])(?:友人|知人|親(?:戚)?|父|母|銀行|消費者金融)から([0-9,]+(?:万|億)?円)を?借り(?:ています|ている|た|ました)(?=$|[。、,!?])/g,
        '$1元本$2',
      )
    }
  }
  if (multipleLoans && ['interest', 'consumer-delay', 'damages'].includes(id)) {
    // An isolated quoted rate is not necessarily both the ordinary rate and the late rate.
    delete facts.rate
    if ((s.match(/元本/g) ?? []).length > 1 || /別の借|他の借|複数の借|別の貸|ほかの貸|貸付先が違/.test(s))
      delete facts.principal
  }
  if (!/希望|想定|予定|求人|欲しい|見込|別件|別の人|違う人|異なる|訂正|別の契約|他の契約/.test(s)) {
    for (const [key, pattern] of anchors[id] ?? []) {
      if (key === 'rate' && /月利|日歩|月率|日率|1日あたり|1か月あたり/.test(s)) continue
      if (
        key === 'principal' &&
        ((s.match(/元本/g) ?? []).length !== 1 || /別の借|他の借|複数の借|別の貸|ほかの貸|貸付先が違/.test(s))
      )
        continue
      if (key === 'rate' && ids.includes('consumer-delay') && id === 'damages') continue
      if (key === 'rate' && id === 'interest') {
        // A late-payment clause can itself say 年利. Remove it before looking for the ordinary rate.
        const ordinary = s.replace(new RegExp(late, 'g'), '、')
        capture(rule, facts, key, ordinary, pattern)
      } else capture(rule, facts, key, s, pattern)
    }
  }
  // The date for a different procedure, a birthday, etc. does not identify a work day or holiday.
  if (
    (id === 'holiday' || id === 'wage') &&
    ids.some(
      (key) => key !== id && Object.values(topicRule(key)!.fields).some((field) => field.type === 'date'),
    )
  ) {
    if (id === 'wage' && !/勤務日|働いた日|勤務し|働いた|出勤し/.test(s)) delete facts.day
    if (
      id === 'holiday' &&
      !/(?:\d日|今日|昨日|明日|\d{4}[-/]\d+[-/]\d+)(?:って|は|が|も|の)?(?:国民の)?(?:祝日|休日)|(?:祝日|休日)か(?:どうか)?(?:知りたい|調べたい)日/.test(
        s,
      )
    )
      delete facts.day
  }
  if (ids.includes('land') && ids.includes('building') && /契約期間/.test(s)) {
    if (id === 'land') delete facts.years
    if (id === 'building') delete facts.months
  }
  return { ...d, facts, proposed: Object.keys(facts) }
}
