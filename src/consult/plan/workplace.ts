import { strikeBallot } from './work-situations.ts'
import { preferAmounts } from '../../router/average.ts'
import { workProtectionRequests } from '../../router/work-protection.ts'
import { nonWagePremium } from './night-work.ts'
import { premiumOverview } from './employment-context.ts'
import { employmentIntents, noticeTiming, unlimitedWork } from './work-questions.ts'
import { workloadArticle, workloadGoal } from '../provision-questions.ts'

// Keep the subject of a duration or a percentage attached to the right question.
// Similar nouns can describe a benefit, a period of leave, or the reason for dismissal.
const focus: Record<string, RegExp> = {
  regulations: /就業規則/,
  protection: /解雇制限|解雇の?禁止|解雇(?!予告)|クビ/,
  hours: /法定労働時間|週の労働時間/,
  dayoff: /法定休日の日数|4週4[日休]|休日数/,
  overtime: /(?:36|三六|サブロク)協定|時間外労働の(?:上限|限度)|残業時間の上限|残業の上限/,
  workload: /休日(?:出勤|労働)込み|単月100時間|複数月平均|休日労働を含/,
  premium: /割り?増し?率|何割増|深夜割増|何パーセント/,
  suspension: /休業手当/,
  finalpay: /金品の?返還|退職(?:時|後)の(?:賃金|給与|給料)/,
  prenatal: /産前|産休はいつから/,
  postpartum: /出産後|産後(?!パパ)/,
  feeding: /育児時間|授乳休憩/,
  retirement: /定年(?:年齢)?|雇用確保/,
  childcare: /(?:子の)?看護等?休暇/,
  careleave: /介護休業/,
  carebreak: /介護休暇/,
  papaleave: /産後パパ育休|パパ育休|出生時の?育児休業/,
}
export function workTopics(s: string, topics: Map<string, string>, withheld: string[], notices: string[]) {
  const remove = (id: string) => {
    if (topics.delete(id)) withheld.push(id)
  }
  // Recheck the whole request. The preceding sentence may identify the tax
  // whose collection is being described as a deduction from pay.
  if (topics.has('paydeduct') && !workProtectionRequests(s).has('paydeduct')) remove('paydeduct')
  employmentIntents(s, topics, remove)
  // The harassment checks use the rules in force from 1 October 2026.
  // A dated past incident must not silently inherit the current requirements.
  if (
    (topics.has('customercheck') || topics.has('reportharm')) &&
    /昨年|去年|一昨年|おととし|施行前|改正前|一年前|[1-9]年(?:前に|前の)|(?:平成\d+|令和(?:元|0?[1-7])|19\d{2}|20(?:[01]\d|2[0-5]))年|(?:2026|令和0?8)(?:年|[-/.])0?[1-9](?:月|[-/.])|(?:2026|令和0?8)年10月(?:1日)?(?:より前|の前|以前)/.test(
      s,
    )
  ) {
    remove('customercheck')
    remove('reportharm')
    notices.push(
      'カスハラの3要素と相談を理由にした不利益の判定は2026年10月1日以降の制度です。当時のルールや経過措置を確認してください。',
    )
  }
  // A vote within a union or an elapsed number of months since birth
  // is often context. Keep independent questions on elections and leave.
  if (
    (topics.has('strikevote') || strikeBallot(s)) &&
    !/選挙権|被選挙|国政|国会|公職|選挙で投票|選挙は|衆議院|参議院|知事選|市長選|投票は何歳/.test(s)
  )
    remove('election')
  if (
    (topics.has('pregend') || /妊婦(?:健診|検診)/.test(s)) &&
    !/(?:産後(?!パパ)|出産後)(?:の)?(?:休業|休み|休暇|就業|仕事|勤務|働|何日|何週|復職|いつ|労働)|復帰(?:は|でき)|産前産後|産前と産後/.test(
      s,
    )
  )
    remove('postpartum')
  if (nonWagePremium(s)) remove('premium')
  if (/(?:産前産後|産前と産後|産前・産後)(?:の)?(?:休暇|休業|働|制限|期間|の違い|何日)/.test(s)) {
    topics.set('prenatal', '産前')
    topics.set('postpartum', '産後')
  }
  if (
    /産休/.test(s) &&
    /産休(?:って|は|を|の|が)?(?:何日|いつ|どれくらい|期間|何週)/.test(s) &&
    !/産休.*(?:手当|給付|保険料)/.test(s)
  ) {
    topics.set('prenatal', '産休')
    if (!/産休(?:って|は|を)?(?:いつから|何週(?:間)?前)/.test(s)) topics.set('postpartum', '産休')
  }
  if (/産後パパ育|出生時育児休業/.test(s) && !/産後(?!パパ)|出産後|復帰|産休明け/.test(s))
    remove('postpartum')
  if (
    topics.has('protection') &&
    !/(?:産前|産後|産休).{0,12}(?:何週|期間は何日|復職|復帰|働け|いつから|取れる|就業制限|の期間と|の期間、)/.test(
      s,
    )
  ) {
    if (/産前産後休業|産後休業(?:中|に関する解雇|の解雇|時の解雇)|産休明け|産休中/.test(s)) {
      remove('postpartum')
      remove('prenatal')
    }
  }
  if (topics.has('protection') && !noticeTiming(s) && !/解雇(?:の)?予告|予告手当|何日前/.test(s))
    remove('notice')
  if (topics.has('prenatal') && !/産後(?!パパ)|出産後|復職|復帰|産休|産んだ後/.test(s)) remove('postpartum')
  if (
    topics.has('feeding') &&
    /授乳休憩|休憩とは別/.test(s) &&
    !/法定休憩|(?<!授乳)休憩時間|(?<!授乳)休憩(?:と育児|は|も|[？?、。])/.test(s)
  )
    remove('break')
  if (
    (topics.has('workload') || topics.has('premium')) &&
    !unlimitedWork(s) &&
    !/(?:36|三六|サブロク)協定の?(?:原則|限度|上限)|残業(?:時間)?の?上限|時間外労働の?(?:原則|限度|上限)|月45時間|年360時間|(?:月|年)何時間まで/.test(
      s,
    )
  )
    remove('overtime')
  const limits = s.match(workloadArticle)
  if (limits && workloadGoal.test(s)) {
    topics.set('workload', limits[0])
    // Paragraph 6 addresses actual work, including work on statutory holidays.
    // Preserve a concurrent request for the agreement's separate ordinary limit.
    const ordinary = s.match(
      /(?:原則|通常|一般|36協定)(?:の|で|は|も|における)?(?:上限|限度|時間)|(?:月|年)何時間まで|(?:月45|年360)時間|(?:36|三十六)条第?[4四]項|時間外労働の(?:上限|限度)(?:を教|も|は何|はいく|はど)/,
    )
    if (ordinary) topics.set('overtime', ordinary[0])
    else remove('overtime')
  } else if (topics.has('workload') && !/時間外|残業|休日(?:労働|出勤|も入|を含)|36協定/.test(s))
    remove('workload')
  if (
    /(?:残業代|残業手当|割増賃金).{0,9}(?:計算|いくら|何円|払われ|金額|いくらもらえ)/.test(s) &&
    !premiumOverview(s) &&
    !/割増率|何[%割倍]|何パーセント/.test(s)
  )
    remove('premium')
  if (
    /(?:看護等?休暇|介護休暇|介護休業|産後パパ育休|休業手当|育児時間)/.test(s) &&
    !/年休|年次|有給休暇.{0,10}(?:付与|何日|日数)|有[給休](?:と|や|も|・|、|は何日|の付与|の日数)/.test(s)
  ) {
    remove('leave')
    remove('designation')
  }
  if (/介護(?:休暇|休業).{0,6}(?:休業|休暇).{0,15}(?:違い|違う|比較|日数|両方)|介護の休暇と休業/.test(s)) {
    if (!/育児休業|看護等?休暇/.test(s)) {
      topics.set('carebreak', s.includes('介護休暇') ? '介護休暇' : '休暇')
      topics.set('careleave', s.includes('介護休業') ? '介護休業' : '休業')
    }
  }
  preferAmounts(s, topics, remove)
  for (const [id, re] of Object.entries(focus)) {
    if (!topics.has(id)) continue
    const cue = s.match(re)?.[0]
    if (cue) topics.set(id, cue)
  }
}

export function pregnancyLeaveChoices(question: string) {
  const q = question.normalize('NFKC').replace(/[\s。、?!]/g, '')
  if (
    question.length > 300 ||
    !/^(?:会社で|今|いま|現在)?妊娠(?:中|(?:第)?\d{1,2}週(?:目)?)?(?:です|ですが|で|なので|なんだけど|だと|の場合|のとき|したら|中に)?(?:仕事|会社|勤務)?(?:を|は|の)?(?:(?:どれくらい|どのくらい|どれぐらい|いつから|何日|何週間?|何回)?(?:休める|休めます|休めますか|休めるの|休みが取れる)|(?:休み|休暇)(?:は|を)(?:いつから|何日|何週間?|どのくらい|どれくらい|取れる|取れますか))$/.test(
      q,
    )
  )
    return
  return {
    kind: 'choose' as const,
    question,
    matches: ['visitweeks', 'prenatal', 'postpartum'].map((id) => ({
      id,
      score: 0,
      terms: [],
      direct: false,
    })),
    notices: [
      'どの休みについて知りたいですか？ 健診に必要な時間、出産前の休業、出産後の就業制限で扱いが違います。',
    ],
  }
}
