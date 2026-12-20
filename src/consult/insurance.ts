import type { Facts, Rule } from '../engine.ts'
import { readReply } from './reply.ts'

// Only lift explicitly attached facts. Do not decide statutory coverage, the
// reason for separation or entitlement from the wording of a question.
export function insuranceFacts(rule: Rule, s: string, facts: Facts, today: string) {
  const id = rule.id
  if (rule.area !== '年金' && rule.area !== '雇用保険') return
  if (/別の人|父の|母の|両親|家族の|夫の|妻の|希望|訂正|(?<!雇用)予定|[かと]\d+歳/.test(s)) return
  const fill = (key: string, re: RegExp) => {
    if (Object.hasOwn(facts, key)) return
    const m = [...s.matchAll(re)]
    if (m.length !== 1) return
    const after = s.slice(m[0].index! + m[0][0].length)
    if (/^(?:[.\d半]|超|以上|未満|以下|ほど|くらい|ぐらい|強|弱|前後|を除|から\d|か\d|と\d|ずつ)/.test(after))
      return
    const r = readReply(rule, key, facts, m[0][1], today)
    if (r.kind === 'answer') facts[key] = r.value
  }
  if (
    ['national', 'kosei', 'pensionbase', 'pensionwork'].includes(id) &&
    (s.match(/\d+歳/g) ?? []).length === 1 &&
    !/離職時|退職時|退職年齢|受給開始年齢|定年|誕生日|生まれ/.test(s)
  ) {
    fill(
      'age',
      /(?:^|今は?|現在は?|私は|教えてください。)(?:満)?(\d{1,3}歳)(?=です|で、|、|。|の(?:学生|正社員)|で(?:国民年金|厚生年金|受給資格期間|老齢))/g,
    )
  }
  if (id === 'pensionfee') {
    fill('fiscal', /((?:202[67]|令和[89八九])年度)/g)
    const target = /(?<!\d)(202[678])年(\d{1,2})月分(?:の)?国民年金/.exec(s)
    if (!/年度|[何別昨来]年|以前|別件/.test(s) && target && (s.match(/\d+年/g) ?? []).length === 1) {
      const m = Number(target[2])
      const fiscal = Number(target[1]) - Number(m <= 3)
      if (m >= 1 && m <= 12 && [2026, 2027].includes(fiscal)) facts.fiscal = fiscal === 2026 ? 'fy26' : 'fy27'
    }
  }
  if (
    (id === 'pensiondue' || id === 'pensionpay') &&
    !/生まれ|生年月日|加入日|退職日|離職日|支給開始|納付した|児童手当/.test(s)
  ) {
    fill('coveredDay', /(?<!\d)((?:\d{4}|令和\d{1,2})年\d{1,2}月)分/g)
  }
  if (id === 'jobcover' && !/実働|残業|実労働|複数|前職|平均|変形|時給|休憩|\d時間.{0,15}\d+時間/.test(s)) {
    fill('weekly', /(?:週(?:に|の所定(?:時間)?は?)?|1週間に)(\d{1,3}時間(?:半|\d+分)?)(?!分の)/g)
    fill('prospect', /(\d{1,4}日)(?:間)?(?:雇用される|雇われる|の雇用見込|の契約で)/g)
  }
  if (id === 'jobwait') fill('idle', /(?:求職申込日から|申込後|求職申込後)(?:通算)?(\d+日)(?!間以内)/g)
  if (id === 'jobdays' && !/定年|退職予定/.test(s)) fill('separation', /(\d{1,3}歳)で(?:離職|退職)/g)
}
