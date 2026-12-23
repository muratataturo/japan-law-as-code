import type { Facts, Rule } from '../engine.ts'
import { careIntent } from './plan/care-context.ts'
import { proposesNight } from './plan/night-work.ts'
import { readReply } from './reply.ts'

// Explicit quantities are editable proposals. Never guess a statutory qualification,
// whether a worker is exempt, the wage band or how a company counts holidays.
const labels: Record<string, [string, RegExp][]> = {
  regulations: [
    [
      'workers',
      /(?:1店舗|店舗|事業場|当店|この店|この営業所)(?:で|には|に|は|の)?(?:従業員|労働者)?(?:が|を)?常時(?:パートも含めて)?(\d+人)/g,
    ],
  ],
  protection: [
    [
      'elapsed',
      /(?:療養休業|労災休業|産前産後休業|産休)(?:が|を|の)?(?:終了後|が?終わって|が?明けて|明けから)(\d+日)(?:目)?/g,
    ],
  ],
  hours: [
    [
      'longest',
      /(?:一番長い日|最長日|週で最長の日|最長の日)(?:の|で|は)(?:実働|実労働)(?:は|が)?(\d+時間(?:半|\d+分)?|\d+分)/g,
    ],
    [
      'weekly',
      /(?:今週|週|1週間)の?(?:実働|実労働)(?:時間|合計)?(?:が|は|で)?(?:計|合計)?(\d+時間(?:半|\d+分)?|\d+分)/g,
    ],
  ],
  suspension: [['paid', /(?:その日|この日|1日)(?:の|分の)?休業手当(?:が|は)?([\d,万]+円)/g]],
  carebreak: [
    ['familyCount', /(?:要介護状態の|要介護の|介護休暇の対象)(?:対象)?家族(?:が|は)(\d+人)/g],
    [
      'careUsed',
      /(?:今年度|この年度)(?:に|の|は)?介護休暇(?:は|を)(\d+日)(?:取得済み|使った|利用した|消化済み)/g,
    ],
  ],
  childcare: [
    [
      'childrenCount',
      /(?:小学校3年生|小3|小学3年生)(?:修了)?までの(?:子供|子ども|こども|子)(?:が|は)?(\d+人)/g,
    ],
    [
      'childUsed',
      /(?:今年度|この年度)(?:に|の|は)?(?:子の)?看護等?休暇(?:は|を)(\d+日)(?:取得済み|使った|利用した|消化済み)/g,
    ],
  ],
  feeding: [['infantMonths', /生後(?:満)?(\d+(?:か|ヶ|カ|箇)月)/g]],
  finalpay: [
    [
      'afterRequest',
      /(?:退職後の賃金|給料|退職後の給料|金品返還)(?:の|を)?請求(?:してから|から|後)(\d+日)(?:目)?/g,
    ],
  ],
}
const duration: Record<string, [RegExp, string, string]> = {
  careleave: [/介護休業/, 'careDays', 'careTimes'],
  papaleave: [/産後パパ育休|出生時育児休業|パパ育休/, 'birthDays', 'birthTimes'],
}

// A statement that no allowance was paid proposes zero for this payment
// only. Do not infer the reason for the closure or a full day of leave.
function noAllowance(s: string) {
  if (
    !/休業|会社(?:の)?都合.{0,14}休ま/.test(s) ||
    /円|万円|%|割|部分休業|一部|半日|短縮|育[児休]|介護|傷病|労災|通勤|出産|雇用保険|生活保護|解雇予告|まだ|今後|予定|仮に|もし|見込|はず|未定|かも|知人|同僚|去年|以前|前回|先月|ときは|場合|なくても|なら|としたら|支給日|でしょうか|ですか|かどうか|わからな|不明|とは限ら|という噂|と聞き|ときき|ないわけ|出るか|別の会社|上司は|別の手当|仮定|たとえば|例えば/.test(
      s,
    )
  )
    return false
  const none =
    /(?:休業手当(?:て)?(?:が|は|を|も)?(?:全く|一切|全然|何も|まったく)?|(?:何も|一切|まったく|全く|全然)(?:休業)?手当(?:て)?(?:が|も|を)?)(?:支払われ(?:ない|なかった|ません)|払われ(?:ない|なかった|ません)|もらえ(?:なかった|ていない|ていません|ません)|支給され(?:ない|なかった|ません|ていない|ていません)|出(?:ない|なかった|ません)|なし|ゼロ|不支給)(?:でした)?(?=$|[。!、]|ので|のですが|んですが|けど|けれど|ですが|でした)/g
  const hits = [...s.matchAll(none)]
  return (
    hits.length === 1 &&
    !/手当|支給済|入金され|支払われた|受け取った|支払った|後で支払/.test(s.replace(none, ''))
  )
}
export function workplaceFacts(rule: Rule, s: string, facts: Facts, today: string) {
  const id = rule.id
  if (id === 'careleave') {
    const intent = careIntent(s)
    if (intent?.record || intent?.transfer || intent?.unclear) {
      delete facts.careDays
      delete facts.careTimes
      return
    }
  }
  if (id === 'premium' && proposesNight(s)) facts.night = 'yes'
  if (
    !Object.hasOwn(labels, id) &&
    !Object.hasOwn(duration, id) &&
    !['prenatal', 'overtime', 'workload', 'retirement'].includes(id)
  )
    return
  if (
    /推定|予定額|総額は未定|希望額|別件|別の人|別の家族|予定では|たぶん|訂正|前年|昨年度|[\d]日か\d|(?:人|分|回|円|時間)(?:か|と|や|から)\d/.test(
      s,
    )
  ) {
    for (const k of Object.keys(facts)) delete facts[k]
    return
  }
  if (id === 'suspension' && !('paid' in facts) && noAllowance(s)) facts.paid = 0
  const apply = (key: string, quantity: string) => {
    const r = readReply(rule, key, {}, quantity, today)
    if (r.kind === 'answer') {
      if (key in facts && facts[key] !== r.value) delete facts[key]
      else facts[key] = r.value
    }
  }
  if (
    id === 'retirement' &&
    !/今は|現在|本人は|従業員は|年金|私(?:は|が)|誕生日|定年後|再雇用の|希望|延長|引き上げ|廃止|以降|未満|以上|以下|ではな|じゃな/.test(
      s,
    )
  ) {
    const ages = [...s.matchAll(/(?<!\d)([1-9]\d)[歳才]/g)]
    if (ages.length === 1 && /[1-9]\d[歳才](?:を|が|の)定年/.test(s)) apply('retirementAge', ages[0][1])
  }
  for (const [key, pattern] of labels[id] ?? []) {
    const matches = [...s.matchAll(pattern)]
    if (matches.length !== 1) {
      if (matches.length > 1) delete facts[key]
      continue
    }
    const m = matches[0]
    const before = s.slice(0, m.index)
    const after = s.slice(m.index! + m[0].length)
    if (
      /(?:非|以前の|先月の|前の|別の|仮の|他人の|先週の)$/.test(before) ||
      /^(?:[\d.半]|ほど|前|後|弱|強|ずつ|以外|足り|不足|増|減|少な|追加|と聞|だろう|超|分の|では|から\d|だったら|あたり|分割)/.test(
        after,
      )
    ) {
      delete facts[key]
      continue
    }
    apply(key, m[1])
  }
  if (duration[id]) {
    const [re, days, times] = duration[id]
    // A bare number after a different leave request is never reused here.
    const phrases = s.split(/[。!?、,・；;]|それと|さらに|それから/)
    const own = phrases.filter((c) => re.test(c) && /\d+(?:日|回)/.test(c))
    if (own.length > 1) {
      delete facts[days]
      delete facts[times]
    }
    if (own.length === 1) {
      const section = own[0].split(re).slice(1)
      if (
        section.length !== 1 ||
        /介護休[業暇]|看護等?休暇|育児休[業暇]|年休|有給|パパ育休|それぞれ|1回につき|ずつ|毎回|何日|何回|取得済|残[り日]|合算前/.test(
          section[0],
        )
      )
        return
      const line = section[0]
      for (const [key, pattern] of [
        [days, /(?:通算|合計|全部で|計)(\d+日)(?:間)?(?![\d目半前後以ず超])/g],
        [times, /(\d+回)(?:に分け|分割|に分割|で合計|で通算|にわけ)/g],
      ] as const) {
        const m = [...line.matchAll(pattern)]
        if (m.length === 1 && line.match(key === days ? /\d+日/g : /\d+回/g)?.length === 1)
          apply(key, m[0][1])
      }
    }
  }
  if (id === 'prenatal' && !/もし|仮に|それとも|の場合|なら|双子か|単胎か|単胎と|多胎と|ではなく/.test(s)) {
    if (/(?:双子|三つ子|多胎)(?:を妊娠|妊娠中|を授か|です|で産前)/.test(s) && !s.includes('単胎'))
      facts.pregnancy = 'multiple'
    if (/単胎(?:妊娠中|です|で産前)/.test(s) && !/多胎|双子|三つ子/.test(s)) facts.pregnancy = 'single'
  }
  if (id === 'overtime' && !/休日労働|休日出勤|か月|累計|休出|所定外/.test(s)) {
    const ms = [
      ...s.matchAll(
        /(?:^|[、。,:]|協定で)(?:法定)?(?:時間外労働|残業時間|残業)(?:は|が|を)?(月|年)(?:に|間)?(?:合計)?(\d+時間(?:半|\d+分)?|\d+分)(?![\d.超以上程度未満])/g,
      ),
    ]
    if (
      ms.length === 1 &&
      s.match(/\d+時間/g)?.length === 1 &&
      !/(?:年間|年の|年と月|月と年|月間と年|月間の上限)/.test(s)
    ) {
      apply('extended', ms[0][2])
      if ('extended' in facts) facts.window = ms[0][1] === '月' ? 'month' : 'year'
    }
  }
}
