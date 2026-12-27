import { lightingFacts } from './lighting.ts'
import { laneFacts } from './lanes.ts'
import { separateNotice } from '../router/term.ts'
import { fixedFacts } from './term.ts'
import { averageFacts } from './average-inputs.ts'
import { insolvencyFacts } from './insolvency-inputs.ts'
import { creditFacts } from './credits.ts'
import { creditIds } from '../router/credits.ts'
import { licenceFineFacts } from './lic-fine.ts'
import { phoneFacts } from './phone-fine.ts'
import { offenceFacts } from './offences.ts'
import { offenceIds } from '../router/offences.ts'
import { speedFacts } from './velocity.ts'
import { spacingFacts } from './spacing.ts'
import { passingFacts } from './passing.ts'
import { manoeuvreFacts } from './manoeuvres.ts'
import { reliefFacts } from './pension-relief.ts'
import { billingFacts } from './billing-inputs.ts'
import { householdFacts } from './household-inputs.ts'
import { internationalFacts } from './international-inputs.ts'
import { basicInputs } from './basic-inputs.ts'
import { rejobInputs } from './reemployment-inputs.ts'
import { weekInputs } from './week-inputs.ts'
import { payInputs } from './pay-inputs.ts'
import { expenseFacts } from './expense-inputs.ts'
import { wardenFacts } from './warden-inputs.ts'
import { ticketFacts } from './ticket-inputs.ts'
import { parkingFacts } from './parking-inputs.ts'
import { garageFacts } from './garage-inputs.ts'
import { roadsideFacts } from './roadside-inputs.ts'
import { cargoFacts } from './cargo-inputs.ts'
import { copiesFacts } from './copies-inputs.ts'
import { employerFacts } from './employer-inputs.ts'
import { occupationFacts } from './occupation-inputs.ts'
import { lectureFacts } from './lecture-inputs.ts'
import { licenceFacts } from './licence-inputs.ts'
import { renewalFacts } from './renewal-inputs.ts'
import { incidentFacts } from './incident-inputs.ts'
import { serviceFacts } from './service-inputs.ts'
import { accidentFacts } from './accident-inputs.ts'
import { filingFacts } from './filing-inputs.ts'
import { equalityFacts } from './equality-inputs.ts'
import { protectionFacts } from './work-protection-inputs.ts'
import { mailedDismissal } from './plan/workplace-help.ts'
import { fieldError, type Facts, type Rule } from '../engine.ts'
import { suggestions, unambiguousText } from '../router/inputs.ts'
import { medicalFacts, childLabels } from './medical.ts'
import { insuranceFacts } from './insurance.ts'
import { workplaceFacts } from './workplace.ts'
import { residentFacts } from './resident-inputs.ts'
import { familyFacts } from './family-inputs.ts'
import { roadFacts } from './road.ts'
import { japanDay } from './options.ts'
import { readReply } from './reply.ts'
import { smallNumbers, quantityWords } from './numbers.ts'
import { labelledFacts } from './labels.ts'
import { datedFacts, normalizeDates } from './dates.ts'

function workplace(rule: Rule, s: string) {
  const f = rule.fields.prefecture
  if (
    f?.type !== 'choice' ||
    /在住|在宅|居住|自宅|住ん|住み|転勤|派遣|引越|引っ越|本社|出張|住所|通勤|出身|研修先/.test(s)
  )
    return
  const names = new Map<string, string>()
  for (const place of Object.keys(f.choices)) {
    names.set(place, place)
    names.set(place.replace(/[都府県]$/, ''), place)
  }
  // Match the longest place at each position. 東京都 must not also match 京都.
  const all = new RegExp([...names.keys()].sort((a, b) => b.length - a.length).join('|'), 'g')
  const found = [...s.matchAll(all)]
  if (found.length !== 1) return
  const [m] = found
  const before = s.slice(0, m.index)
  const after = s.slice(m.index! + m[0].length)
  if (
    /(?:勤務地|勤務先)(?:は|が|:)?$/.test(before) ||
    /^(?:で(?:働|勤務|アルバイト|バイト|パート|時給)|の(?:最賃|最低賃金))/.test(after)
  )
    return names.get(m[0])
}

// A bare stem such as 働 also starts 働けますか and 働いていません.
// Accept a stated duration or a specific hypothetical (働いたら), leaving
// ambiguous phrases in place so that the extra duration prevents autofill.
function workStatement(match: string, lead: string, time: string, verb: string, at: number, text: string) {
  const after = text.slice(at + match.length)
  const form =
    verb === '働'
      ? /^(?:いてい?ます|いていた|いてる|きました|きます|いた(?:ら|のに|とき|時)?|いて|き|く(?:とき|と|場合|なら)?)/
      : /^(?:してい?ます|していた|してる|しました|して|したら?|です|でした|で|し|なら|の場合)?/
  const ending = form.exec(after)
  if (
    !ending ||
    !/^(?:$|[。、,!?・\d]|ので|けど|けれど|[のん]ですが|が[、。]|日は|休|昼休)/.test(
      after.slice(ending[0].length),
    )
  )
    return match
  return lead + '実働' + time
}

function hours(text: string) {
  // Normalize only descriptions of a single working day. Preserve unmatched text so that
  // suggestions can reject conflicting durations and ask for the actual break.
  if (
    /拘束|休憩含|分込み|時間込み|引い|含め|うち|毎週|週に|1週間|交代|時から|時間外|残業|交替|[.．]\d|短縮/.test(
      text,
    )
  )
    return text
  return smallNumbers(text)
    .replace(
      /(実働|実労働(?:時間)?|勤務時間)(は|が|:)?1日(?:あたり|当たり|につき|に)?(?=\d+(?:時間(?:半|\d+分)?|分)(?:$|[。、,!?・]|です|でした|で(?:休憩|昼休み)))/g,
      '$1$2',
    )
    .replace(/(?:昼休み|昼休憩|休けい|休み時間)/g, '休憩')
    .replace(/(^|[。、,!?])勤務(?:は|が)?(?=\d+時間)/g, '$1勤務時間')
    .replace(
      /(^|今日|昨日|[はがにでを、。!?,:・])(?:(?:1日(?:あたり|当たり|につき|に)?|毎日)は?)?(\d+時間(?:半|\d+分)?|\d+分)(?:だけ)?(働|の?(?:労働|勤務))/g,
      workStatement,
    )
    .replace(/(^|けど|けれども?|[はがにでを、。!?,てときら])(\d+時間(?:半|\d+分)?|\d+分)の?休憩/g, '$1休憩$2')
    .replace(
      /(^|[、。!?,てきがらはで])(\d+時間(?:半|\d+分)?|\d+分)(?:しか休め(?:なかった|ませんでした|ません|ない)(?=$|[、。!?,がけの])|(?:だけ)?休(?:みました|んだ))/g,
      '$1休憩$2',
    )
    .replace(
      /休憩(?:時間)?(?:は|が|を)?(?:まったく|全く|全然|一切|1度も)?(?:取れませんでした|とれませんでした|取れなかった|とれなかった|ありませんでした|取らなかった|とらなかった|取っていません|取ってない|ゼロ)(?=$|[。、,!?がのけで])/g,
      '休憩なし',
    )
    .replace(
      /(休憩(?:時間)?(?:は|が|を)?(?:\d+時間(?:半|\d+分)?|\d+分))しか(?:取れ|とれ|休め)(?:なかった|ませんでした)/g,
      '$1',
    )
}

// A single complete labelled token can become a proposal. Parse it with exactly
// the same validation, scale and units as a reply to the next question.
function capture(rule: Rule, facts: Facts, key: string, text: string, pattern: RegExp, today: string) {
  const found = [...text.matchAll(pattern)]
  if (found.length !== 1) return
  const raw = found[0][1]
  if (!raw) return
  const parsed = readReply(rule, key, facts, raw, today)
  if (parsed.kind === 'answer') facts[key] = parsed.value
}

function dateOfDay(rule: Rule, facts: Facts, text: string, today: string) {
  const relative = [...text.matchAll(/一昨日|今日|本日|昨日|明日/g)]
  if (rule.id === 'wage' && /支給|給料日|契約日|給与日|支払日|振り?込|発効|改定|採用日|面接/.test(text)) {
    delete facts.day
    return
  }
  if (!relative.length) return
  // Do not infer a date from "today" near a conflicting date, or a date of payment.
  delete facts.day
  if (
    relative.length !== 1 ||
    /\d+(?:年|月|日|[/-]\d)|来月|先月|来週|来年|今月|今週|今年|明後日|あさって|明々後日|明明後日|昨年|去年|先週|週間|何日後/.test(
      text,
    )
  )
    return
  if (
    rule.id === 'wage' &&
    !/(?:働いた|働きました|勤務した|勤務しました|出勤した|働いた日|勤務日)/.test(text)
  )
    return
  const parsed = readReply(rule, 'day', facts, relative[0][0], today)
  if (parsed.kind === 'answer') facts.day = parsed.value
}

function leave(rule: Rule, facts: Facts, text: string, today: string) {
  const s = smallNumbers(text)
  if (!unambiguousText(s) || /(?:希望|予定|シフト次第|隔週|月ごと|変則|増減|変更|ばらばら|不定)/.test(s))
    return
  // Do not borrow service already attached to another person.
  const anotherWorker =
    /(?:父|母|夫|妻|娘|息子|家族|同僚|上司|友人|親戚|知人|前任者|同居人|兄|姉|弟|妹|彼女|彼)(?:の勤続|が|は|も|の勤務)|(?:[A-Z一-龯ぁ-ん]{1,6}さん|同僚|友人)は.{0,20}(?:勤務|勤続|入社|勤め)/.test(
      s,
    )
  // A duration preceding a job or an occupation is usable only when the
  // worker describes continuing service. A reference period is not tenure.
  if (
    !anotherWorker &&
    !/前職|転職|退職|再雇用|前の(?:職場|会社)|別(?:の|会社)|掛け持ち|かけもち|掛持ち|派遣先|合計|通算|間のうち|過去|以内|他社|見込|予定|休職|休業|(?:数|何)年|約\d|およそ|ほど|未満|以上|超え|断続|勤めていま(?:した|せん)|働いていま(?:した|せん)/.test(
      s,
    ) &&
    (s.match(/半年|\d+年|\d+(?:か|ヶ|カ|箇)月/g) ?? []).length === 1
  ) {
    capture(
      rule,
      facts,
      'months',
      s,
      /(?<![\d.])([1-9]\d?年)間(?:、|,)?(?:ずっと|同じ会社で|この会社で)?(?:[一-龯ァ-ヴー]{1,12}として)?(?:勤めて|働いて|勤務して|在籍して)(?:いる|います|おります|きました|きた|ます)(?!が終|かどうか)/g,
      today,
    )
  }
  // Do not infer employment duration from the length of an absence or the age of the employee.
  if (
    !anotherWorker &&
    !/前職|転職|退職|別の会社|掛け持ち|かけもち|掛持ち|もう辞め|昨年入社|だけ勤務しました|だけ働きました/.test(
      s,
    ) &&
    (s.match(/半年|\d+年(?!間)|\d+(?:か|ヶ|カ|箇)月/g) ?? []).length === 1
  )
    capture(
      rule,
      facts,
      'months',
      s,
      /(?:勤続(?:期間)?|入社(?:して|から)?|(?:勤務|パート|アルバイト|バイト)を(?:始|はじ)めて|働き(?:始|はじ)めて|継続勤務)(?:は|が|:)?(半年|\d+年半?|\d+(?:か|ヶ|カ|箇)月)(?![\d半]|後|前|経ってから)/g,
      today,
    )
  if (
    /今週|先週|来週|毎月|連続|週休|週に?\d+日(?:は|が|を)?(?:休み|休む|休暇|有給|有休|年休|欠勤|休業|休ん|取得|取れ|取りた)|(?:休み|有給|有休|年休|欠勤|休暇)(?:を|が|は)?週(?:に)?\d+日/.test(
      s,
    )
  )
    return
  // "週3日で1日5時間" specifies days per week. It does not give the
  // contractual weekly hours. Do not multiply or strip a second weekly value.
  const dayCounts = s.replace(/(^|[で、。・,])1日(?:あたり|当たり|につき)?(?=\d+時間)/g, '$1')
  if ((dayCounts.match(/(?<![\d.])\d+日(?!目|前|後|付|まで)/g) ?? []).length === 1) {
    capture(rule, facts, 'days', s, /(?:毎週|週)(?:に|の所定労働日数は?)?([1-7]日)(?![\d目間前後付])/g, today)
    if (facts.days !== undefined) facts.period = 'weekly'
    else {
      capture(
        rule,
        facts,
        'days',
        s,
        /(?:年間の?所定労働日数|年間勤務日数)(?:は|が|:)?(\d+日)(?![\d目間前後付])/g,
        today,
      )
      if (facts.days !== undefined) facts.period = 'annual'
    }
  }
  if ((s.match(/\d+時間/g) ?? []).length === 1 && !/(?:実働|残業|時間外|休憩|実際|今週|先週)/.test(s))
    capture(
      rule,
      facts,
      'minutes',
      s,
      /(?:毎週|週)(?:に|の?所定労働時間(?:は|が)?)?(\d+時間(?:半|\d+分)?)(?![\d.分半秒])/g,
      today,
    )
}

function sale(rule: Rule, facts: Facts, text: string) {
  // The terms here are the user's description of the method. Never infer that the
  // transaction satisfies the statutory conditions or that a notice was effective.
  const method = rule.fields.method
  if (
    method.type !== 'choice' ||
    /ような|ように|かも|疑い|どれ|当たる|あたる|該当|分類|みたい|だろう|かな|なのか|っぽい|に入る|かどうか|でもなく/.test(
      text,
    )
  )
    return
  const kinds = Object.entries(method.choices).filter(([, label]) => text.includes(label))
  if (kinds.length !== 1) return
  const [value, label] = kinds[0]
  const rest = text.replace(label, '')
  if (/ではな|ではありませ|でな(?:い|く)|じゃな|では無|に当たら|に該当しな|違う取引|未確認/.test(text)) return
  if (
    value === 'online' &&
    /^(?:で|の|は|なら|から|、|。)/.test(text.slice(text.indexOf(label) + label.length)) &&
    !/訪問|対面|店頭|店舗|電話勧誘|電話販売|マルチ|連鎖販売|特定継続|業務提供|オークション|フリマ/.test(rest)
  ) {
    facts.method = value
    return
  }
  if (/通販|ネット販売|ネットで|店頭|店舗購入|テレビ販売|電話勧誘|電話販売|訪問販売|訪問購入/.test(rest))
    return
  if (
    /^(?:で(?:す|した|の|買|購|契|受|クーリ|解約)|で(?=[^。!?、]{0,14}(?:を買|を購|を契約|の契約|を注文|を売っ|を売却|工事を頼|工事が終|施工を依頼))|の|契約|を|、|。)/.test(
      text.slice(text.indexOf(label) + label.length),
    )
  )
    facts.method = value
}

// Initial values remain visible, removable proposals. No assumptions about legal scope.
export function proposals(rule: Rule, question: string, today = japanDay()): Facts {
  // In an ISO date followed by a duration, the final digit before から belongs to
  // the day. Keep ordinary numeric ranges subject to the shared ambiguity guard.
  if (question.length > 300) return {}
  if (question !== rule.name && rule.id !== 'salary') {
    const scoped = separateNotice(question, rule.id)
    if (
      question !== scoped &&
      (!scoped || question.length > 300 || /発送|送付|郵送|投函|消印|届いていない/.test(question))
    )
      return {}
    question = scoped
  }
  // The sender's dispatch date is not evidence of receipt.
  if (rule.id === 'notice' && mailedDismissal(question.normalize('NFKC').replace(/\s/g, ''))) return {}
  const lamps = lightingFacts(rule, question === rule.name ? '' : question)
  if (lamps) return lamps
  const lanes = laneFacts(rule, question === rule.name ? '' : question)
  if (lanes) return lanes
  const fixed = fixedFacts(rule, question === rule.name ? '' : question, today)
  if (fixed) return fixed
  const average = averageFacts(rule.id, question === rule.name ? '' : question, today)
  if (average) return average
  const insolvency = insolvencyFacts(rule.id, question === rule.name ? '' : question, today)
  if (insolvency) return insolvency
  if (creditIds.has(rule.id)) return creditFacts(rule.id, question === rule.name ? '' : question)
  if (offenceIds.has(rule.id)) return offenceFacts(rule.id, question === rule.name ? '' : question)
  if (rule.id === 'licfine') return licenceFineFacts(question === rule.name ? '' : question)
  if (rule.id === 'phonefine') return phoneFacts(question === rule.name ? '' : question)
  if (rule.id === 'speedfine') return speedFacts(question === rule.name ? '' : question)
  const distances = spacingFacts(rule.id, question === rule.name ? '' : question)
  if (distances) return distances
  const overtaking = passingFacts(rule.id, question === rule.name ? '' : question)
  if (overtaking) return overtaking
  const movement = manoeuvreFacts(rule.id, question === rule.name ? '' : question)
  if (movement) return movement
  const relief = reliefFacts(rule.id, question === rule.name ? '' : question)
  if (relief) return relief
  const insurance = billingFacts(rule.id, question === rule.name ? '' : question)
  if (insurance) return insurance
  const household = householdFacts(rule.id, question === rule.name ? '' : question)
  if (household) return household
  const ticketText = question === rule.name || question === rule.question ? '' : question
  const overseas = internationalFacts(rule, ticketText)
  if (overseas) return overseas
  const expense =
    rule.id === 'jobdaily'
      ? basicInputs(rule, ticketText)
      : rule.id === 'rejob'
        ? rejobInputs(rule, ticketText)
        : rule.id === 'weekextra'
          ? weekInputs(ticketText)
          : rule.id === 'paymonth'
            ? payInputs(rule, ticketText)
            : expenseFacts(rule, ticketText)
  if (expense) {
    // An isolated field read-back must also work for the longer form labels.
    // Require a complete reply, and leave a multi-clause query to the scoped reader.
    const one = ticketText.normalize('NFKC').trim()
    for (const [key, field] of Object.entries(rule.fields)) {
      if (field.type !== 'integer' || !one.startsWith(field.label)) continue
      const raw = one.slice(field.label.length).replace(/^\s*[はが:]\s*/, '')
      const parsed = readReply(rule, key, {}, raw, today)
      if (parsed.kind === 'answer') return { [key]: parsed.value }
    }
    return expense
  }
  const warden = wardenFacts(rule.id, ticketText)
  if (warden) return warden
  const payText =
    rule.id === 'ticketdays'
      ? normalizeDates(ticketText.normalize('NFKC').replace(/\s/g, ''))?.replace(
          /青(?:切符|キップ|きっぷ)を(\d{4}年\d{1,2}月\d{1,2}日)に(?:受け取った|受け取りました|渡された)/g,
          '告知日は$1',
        )
      : undefined
  const ticket = ticketFacts(rule.id, ticketText, payText ? datedFacts(rule, payText, today) : {})
  if (ticket) return ticket
  const parking = parkingFacts(rule.id, question === rule.name ? '' : question)
  if (parking) return parking
  const garage = garageFacts(rule.id, question === rule.name ? '' : question)
  if (garage) return garage
  const roadside = roadsideFacts(rule.id, question === rule.name ? '' : question)
  if (roadside) return roadside
  const cargo = cargoFacts(rule.id, question === rule.name ? '' : question)
  if (cargo) return cargo
  const copies = copiesFacts(rule.id, question === rule.name ? '' : question)
  if (copies) return copies
  const employer = employerFacts(rule.id, question === rule.name ? '' : question)
  if (employer) return employer
  const occupation = occupationFacts(rule.id, question === rule.name ? '' : question)
  if (occupation) {
    // Reuse the same parser as a follow-up for a single explicit field
    // label. This path cannot pull a number out of a different question.
    const text = question.normalize('NFKC').trim()
    for (const [key, field] of Object.entries(rule.fields)) {
      if (field.type !== 'integer' || !text.startsWith(field.label)) continue
      const raw = text.slice(field.label.length).replace(/^\s*[はが:]\s*/, '')
      const parsed = readReply(rule, key, {}, raw, today)
      return parsed.kind === 'answer' ? { [key]: parsed.value } : {}
    }
    return occupation
  }
  const lecture = lectureFacts(rule.id, question === rule.name ? '' : question)
  if (lecture) return lecture
  const licence = licenceFacts(rule.id, question)
  if (licence) return licence
  const renewal = renewalFacts(rule.id, question)
  if (renewal) return renewal
  const incident = incidentFacts(rule.id, question)
  if (incident) return incident
  const resident = residentFacts(rule.id, question)
  if (resident) return resident
  const family = familyFacts(rule.id, question)
  if (family) return family
  const road = roadFacts(rule.id, question)
  if (road) return road
  const original =
    rule.id === 'period'
      ? question
          .normalize('NFKC')
          .replace(/(?<![\d./-])(\d{4})([/-])(\d{1,2})\2(\d{1,2})(?=から\d)/g, '$1年$3月$4日')
      : question
  const normalized =
    rule.id === 'childamount'
      ? childLabels(original)
      : rule.id === 'leave'
        ? original.replace(
            /((?:会社|職場|事業所)(?:によって|ごとに)(?:年次有給休暇|年休|有休|休暇|有給休暇)?の?(?:取[り]?扱い|制度|決まり|ルール)(?:は|が))違う(?=の|[?？。]|$)/g,
            '$1異なる',
          )
        : original
  const input =
    rule.id === 'jobcover'
      ? original.replace(/見込み/g, '見込')
      : rule.area === '年金' || rule.area === '子育て'
        ? normalized
            .normalize('NFKC')
            .replace(/振り?込み/g, '振込')
            .replace(/令和([1-9]|[1-9]\d)年(?=\d{1,2}月分)/g, (_, y) => String(2018 + Number(y)) + '年')
        : normalized
  const precise =
    rule.id === 'visitweeks' ? input.replace(/ど(?:の|れ)?(?:くらい|ぐらい)/g, 'どれほど') : input
  const text = unambiguousText(precise.replace(/どう違う(?=[？?。]|$)/g, 'の違い'))
  // "Within eight days" is a range, never a date. In a question about
  // the difference between returns and cooling-off, a single unambiguous
  // description can still identify the sales channel.
  if (!text && rule.id === 'cooling') {
    const about = precise.normalize('NFKC').replace(/\s/g, '')
    // The trader's quoted question may contain a negation. Remove just
    // this quoted invitation for the channel proposal, keeping the account
    // of the completed transaction and every uncertainty outside the quote.
    if (about.includes('「')) {
      const narrative = unambiguousText(
        about.replace(/(?:ではなく|じゃなく)?「[^「」]{1,32}(?:ありませんか|ないか|ないですか)[?]?」/g, 'と'),
      )
      if (narrative) {
        const f: Facts = {}
        serviceFacts(rule, narrative, f)
        if (f.method === 'purchase') return f
      }
    }
    if (/通信販売/.test(about) && /返品/.test(about) && /クーリング[・ー-]?オフ/.test(about)) {
      const labels = unambiguousText(
        about
          .replace(/(?<![0-9])(?:[1-9]|[12][0-9]|30)日以内/g, '期間内')
          .replace(/(クーリング[・ー-]?オフ)とは違う(?=の|ん|[?。]|$)/g, '$1との違い'),
      )
      if (labels) {
        const f: Facts = {}
        sale(rule, f, labels)
        if (f.method === 'online') return f
      }
    }
  }
  if (!text) return {}
  const hasDate = Object.values(rule.fields).some((field) => field.type === 'date')
  const s = hasDate ? normalizeDates(text) : text
  if (!s) return {}
  const quantities = quantityWords(s)
  if (!unambiguousText(quantities)) return {}
  const facts = suggestions(rule.id, rule.id === 'break' ? hours(s) : quantities)
  Object.assign(facts, labelledFacts(rule, quantities, today))
  if (rule.id === 'giftfile') {
    const years = [...quantities.matchAll(/(?<![\d,])(?:令和([1-9]\d?)|(\d{4}))年(?!度)/g)]
    if (years.length === 1 && !/希望|仮定|かもしれ|(?:年|に)贈与する予定|かどうか|または/.test(quantities)) {
      const [year, era, y] = years[0]
      const rest = quantities.split(year)[1]
      if (
        /^(?:中|の間|分)?(?:に受けた|にもらった|に|の)?(?:現金を)?(?:贈与(?:を受け|された|してもら|があった)|[0-9万億,]+円を贈与され)/.test(
          rest,
        ) &&
        !/^の?贈与税/.test(rest)
      ) {
        const v = era ? 2018 + Number(era) : Number(y)
        if (!fieldError(rule.fields.givenYear, v)) facts.givenYear = v
      }
    } else delete facts.givenYear
  }
  accidentFacts(rule, quantities, facts)
  filingFacts(rule, quantities, facts)
  equalityFacts(rule, quantities, facts)
  protectionFacts(rule, quantities, facts)
  workplaceFacts(rule, quantities, facts, today)
  insuranceFacts(rule, quantities, facts, today)
  medicalFacts(rule, quantities, facts, today)
  if (rule.id === 'wage') {
    const place = workplace(rule, s)
    if (place) facts.prefecture = place
  }
  if (rule.id === 'holiday' || rule.id === 'wage') dateOfDay(rule, facts, s, today)
  if (hasDate) Object.assign(facts, datedFacts(rule, s, today))
  if (rule.id === 'notice' && !('notice' in facts) && (quantities.match(/\d+日/g) ?? []).length === 1)
    capture(
      rule,
      facts,
      'notice',
      quantities,
      /予告から解雇まで(?:は|が|:)?(\d+日)(?![\d目間前後付])/g,
      today,
    )
  if (rule.id === 'leave') leave(rule, facts, s, today)
  if (rule.id === 'postpartum' && (smallNumbers(s).match(/\d+日/g) ?? []).length === 1)
    capture(
      rule,
      facts,
      'day',
      smallNumbers(s),
      s.includes('産後の日数')
        ? /産後の日数(?:は|が|:)?(\d+日)(?![\d半間前後])/g
        : /(?:産後|出産してから)(?:は|の|:)?(\d+日目)(?![\d半])/g,
      today,
    )
  if (rule.id === 'cooling') sale(rule, facts, s)
  serviceFacts(rule, quantities, facts)
  return facts
}
