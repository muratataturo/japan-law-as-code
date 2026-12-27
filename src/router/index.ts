import { lightingRequests, lightingIds } from './lighting.ts'
import { laneRequests, laneIds } from './lanes.ts'
import { termRequests, termIds } from './term.ts'
import { residentIds, residentRequests } from './resident.ts'
import { familyIds, familyRequests } from './family.ts'
import { internationalIds, internationalRequest } from './international.ts'
import { serviceIds, serviceRequests, serviceOverlap } from './services.ts'
import { enrollmentStops } from './enrollment.ts'
import { garageIds, garageRequests } from './garage.ts'
import { creditIds, creditRequests, creditContext } from './credits.ts'
import { offenceIds, offenceRequests, offenceContext } from './offences.ts'
import { licenceFineRequest } from './lic-fine.ts'
import { phoneRequest } from './phone-fine.ts'
import { velocityRequest, speedContext } from './velocity.ts'
import { spacingIds, spacingRequests, spacingContext } from './spacing.ts'
import { passingIds, passingRequests } from './passing.ts'
import { manoeuvreIds, manoeuvreRequests } from './manoeuvres.ts'
import { roadsideIds, roadsideRequests } from './roadside.ts'
import { cargoIds, cargoRequests } from './cargo.ts'
import { copiesIds, copiesRequests } from './copies.ts'
import { employerIds, employerRequests } from './employer.ts'
import { occupationIds, occupationRequests } from './occupation.ts'
import { basicRequest } from './basic-benefit.ts'
import { rejobRequest } from './reemployment.ts'
import { workTimeRequest } from './work-time.ts'
import { expenseRequest, expenseIds } from './health-expenses.ts'
import { wardenIds, wardenRequests } from './warden.ts'
import { ticketIds, ticketRequests } from './ticket.ts'
import { parkingIds, parkingRequests } from './parking.ts'
import { householdIds } from './households.ts'
import { lifeRequests } from './life.ts'
import { insolvencyIds, insolvencyRequests, fundConflict } from './insolvency.ts'
import { averageIds, averageRequests } from './average.ts'
import { lectureIds, lectureRequests } from './lecture.ts'
import { licenceIds, licenceRequests } from './licence.ts'
import { renewalIds, renewalRequests } from './renewal.ts'
import { incidentIds, incidentRequests } from './incident.ts'
import { accidentIds, accidentRequests } from './accident.ts'
import { filingIds, filingRequests } from './filing.ts'
import { equalityIds, equalityRequests } from './equality.ts'
import { workProtectionIds, workProtectionRequests } from './work-protection.ts'
import { mobilityIds, mobilityRequests, separateMotor } from './mobility.ts'
import { cycleIds, cycleRequests } from './cycle.ts'
import { travelIds, travelRequests } from './travel.ts'
import { dutyIds, dutyRequests } from './road-duties.ts'
import { parentBenefitIds, parentBenefitPurposes } from './parent-benefits.ts'
import { excluded, hintsFor } from './language.ts'
import { vocabulary } from './vocabulary.ts'
import { rules } from '../registry.ts'
export { suggestions } from './inputs.ts'

export type Match = { id: string; score: number; terms: string[]; direct: boolean }
export type Routing = { state: 'candidate' | 'ambiguous' | 'outside'; matches: Match[] }
export const model = 'ja-char-tfidf-v2'
const strip = (s: string) =>
  s
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[・\s、。！？?「」『』(),/.]/g, '')
    .replace(/第(\d+)条/g, '$1条')
    .replace(/クーリング[-ー]?オフ/g, 'クーリングオフ')
function grams(text: string) {
  const features = new Set<string>()
  for (const size of [2, 3])
    for (let i = 0; i + size <= text.length; i++) features.add(text.slice(i, i + size))
  return features
}
type Vector = { weights: Map<string, number>; norm: number }
const ruleTitles = new Map(rules.map((r) => [r.id, strip(r.name)]))
const prototypes = rules.map((r) => {
  if (!vocabulary[r.id]) throw new Error('Missing prototypes for ' + r.id)
  const phrases = [...new Set([...vocabulary[r.id], r.name])].map(strip)
  const words = new Set(phrases.flatMap((p) => [...grams(p)]))
  return { id: r.id, phrases, words }
})
const freq = new Map<string, number>()
for (const { words } of prototypes) for (const word of words) freq.set(word, (freq.get(word) ?? 0) + 1)
function vector(text: string): Vector {
  const weights = new Map<string, number>()
  let sum = 0
  for (const word of grams(text)) {
    const w = 1 + Math.log((1 + prototypes.length) / (1 + (freq.get(word) ?? 0)))
    weights.set(word, w)
    sum += w * w
  }
  return { weights, norm: Math.sqrt(sum) }
}
function cosine(a: Vector, b: Vector) {
  if (!a.norm || !b.norm) return 0
  let sum = 0
  for (const [word, w] of a.weights) sum += w * (b.weights.get(word) ?? 0)
  return sum / (a.norm * b.norm)
}
const corpus = prototypes.map(({ id, phrases }) => ({
  id,
  examples: phrases.map((p) => ({ p, v: vector(p) })),
}))
// Deterministic character n-gram retrieval. A ranking score is not a probability.
// Exact matching provides an explanation for short inputs, cosine handles minor wording changes.
export function route(question: string, contextual = true, limit = 3): Routing {
  const text = strip(question.slice(0, 300))
  if (text.length < 2) return { state: 'outside', matches: [] }
  const q = vector(text)
  const resident = contextual ? residentRequests(question.slice(0, 300)) : undefined
  const family = contextual ? familyRequests(question.slice(0, 300)) : undefined
  const services = contextual ? serviceRequests(question.slice(0, 300)) : undefined
  const hiddenServices = services?.size
    ? serviceOverlap(question.normalize('NFKC').replace(/\s/g, ''), services)
    : undefined
  const recordStop = contextual ? enrollmentStops(question.slice(0, 300)) : undefined
  const garage = contextual ? garageRequests(question.slice(0, 300)) : undefined
  const credits = contextual ? creditRequests(question) : undefined
  const omitCredits = credits?.size ? creditContext(question, credits) : undefined
  const charges = contextual ? offenceRequests(question) : undefined
  const ignoredCharges = charges?.size ? offenceContext(question, charges) : undefined
  const lamps = contextual ? lightingRequests(question) : undefined
  const lanes = contextual ? laneRequests(question) : undefined
  const fixedTerms = contextual ? termRequests(question) : undefined
  const licenceFine = contextual ? licenceFineRequest(question) : undefined
  const phone = contextual ? phoneRequest(question) : undefined
  const velocity = contextual ? velocityRequest(question) : undefined
  const skipVelocity = velocity ? speedContext(question) : undefined
  const spacing = contextual ? spacingRequests(question) : undefined
  const ignoredSpacing = spacing ? spacingContext(question, spacing) : undefined
  const pass = contextual ? passingRequests(question) : undefined
  const manoeuvres = contextual ? manoeuvreRequests(question) : undefined
  const roadside = contextual ? roadsideRequests(question.slice(0, 300)) : undefined
  const cargo = contextual ? cargoRequests(question.slice(0, 300)) : undefined
  const copies = contextual ? copiesRequests(question.slice(0, 300)) : undefined
  const employer = contextual ? employerRequests(question.slice(0, 300)) : undefined
  const occupation = contextual ? occupationRequests(question.slice(0, 300)) : undefined
  const timeRules = contextual ? workTimeRequest(question.slice(0, 300)).rules : undefined
  const payMonth = timeRules?.get('paymonth')
  const international = contextual ? internationalRequest(question.slice(0, 300)).rules : undefined
  const jobdaily = contextual ? basicRequest(question.slice(0, 300)) : undefined
  const rejob = contextual ? rejobRequest(question.slice(0, 300)) : undefined
  const expenses = contextual ? expenseRequest(question.slice(0, 300)).rules : undefined
  const wardens = contextual ? wardenRequests(question.slice(0, 300)) : undefined
  const tickets = contextual ? ticketRequests(question.slice(0, 300)) : undefined
  const parking = contextual ? parkingRequests(question.slice(0, 300)) : undefined
  const life = contextual ? lifeRequests(question.slice(0, 300)) : undefined
  const wageFund = contextual ? insolvencyRequests(question.slice(0, 300)) : undefined
  const averages = contextual ? averageRequests(question.slice(0, 300)) : undefined
  const lecture = contextual ? lectureRequests(question.slice(0, 300)) : undefined
  const licence = contextual ? licenceRequests(question.slice(0, 300)) : undefined
  const renewal = contextual ? renewalRequests(question.slice(0, 300)) : undefined
  const incident = contextual ? incidentRequests(question.slice(0, 300)) : undefined
  const accident = contextual ? accidentRequests(question.slice(0, 300)) : undefined
  const filing = contextual ? filingRequests(question.slice(0, 300)) : undefined
  const equality = contextual ? equalityRequests(question.slice(0, 300)) : undefined
  const protections = contextual ? workProtectionRequests(question.slice(0, 300)) : undefined
  const mobility = contextual ? mobilityRequests(question.slice(0, 300)) : undefined
  const cycle = contextual ? cycleRequests(question.slice(0, 300)) : undefined
  const travel = contextual ? travelRequests(question.slice(0, 300)) : undefined
  if (phone?.conduct) travel?.set('drivephone', phone.action)
  const road = contextual ? dutyRequests(question.slice(0, 300)) : undefined
  const benefits = contextual
    ? parentBenefitPurposes(question.slice(0, 300).normalize('NFKC').replace(/\s/g, ''))
    : undefined
  const matches = corpus
    .map(({ id, examples }) => {
      const terms = examples
        .filter(({ p }) => text.includes(p))
        .map((x) => x.p)
        .sort((a, b) => b.length - a.length)
      let similarity = 0,
        nearest = ''
      for (const { p, v } of examples) {
        const value = cosine(v, q)
        if (value > similarity) {
          similarity = value
          nearest = p
        }
      }
      const requested =
        garage?.get(id) ??
        credits?.get(id) ??
        charges?.get(id) ??
        lamps?.get(id) ??
        lanes?.get(id) ??
        fixedTerms?.get(id) ??
        (id === 'licfine' ? licenceFine?.word : undefined) ??
        (id === 'phonefine' ? phone?.word : undefined) ??
        (id === 'speedfine' ? velocity : undefined) ??
        spacing?.get(id) ??
        pass?.get(id) ??
        manoeuvres?.get(id) ??
        roadside?.get(id) ??
        cargo?.get(id) ??
        copies?.get(id) ??
        employer?.get(id) ??
        occupation?.get(id) ??
        international?.get(id) ??
        (id === 'jobdaily' ? jobdaily : undefined) ??
        (id === 'rejob' ? rejob : undefined) ??
        (id === 'paymonth' ? payMonth : id === 'weekextra' ? timeRules?.get('weekextra') : undefined) ??
        expenses?.get(id) ??
        wardens?.get(id) ??
        tickets?.get(id) ??
        parking?.get(id) ??
        life?.hints.get(id) ??
        wageFund?.get(id) ??
        averages?.get(id) ??
        lecture?.get(id) ??
        licence?.get(id) ??
        renewal?.get(id) ??
        incident?.get(id) ??
        services?.get(id) ??
        accident?.get(id) ??
        filing?.get(id) ??
        equality?.get(id) ??
        protections?.get(id) ??
        benefits?.get(id) ??
        mobility?.get(id) ??
        cycle?.get(id) ??
        travel?.get(id) ??
        road?.get(id) ??
        family?.get(id) ??
        resident?.get(id)
      const spans = requested ? [requested] : contextual ? hintsFor(id, text) : []
      if (benefits && parentBenefitIds.has(id) && !requested && ruleTitles.get(id) !== text) terms.length = 0
      terms.unshift(...spans)
      const direct = terms.length > 0
      const strength = direct
        ? Math.min(0.65, 0.35 + 0.043 * terms[0].length + 0.035 * (terms.length - 1))
        : 0
      const score = Math.round(Math.min(1, direct ? strength + 0.35 * similarity : 0.85 * similarity) * 100)
      return {
        id,
        score: spans.length ? Math.max(70, score) : score,
        terms: direct ? terms.slice(0, 3) : [nearest],
        direct,
      }
    })
    .filter((x) => {
      if (
        charges &&
        text !== ruleTitles.get(x.id) &&
        ((offenceIds.has(x.id) && !charges.has(x.id)) || ignoredCharges?.has(x.id))
      )
        return false
      if (
        contextual &&
        text !== ruleTitles.get(x.id) &&
        ((x.id === 'licfine' && !licenceFine) ||
          (x.id === 'liccarry' && licenceFine && !licenceFine.carry) ||
          (x.id === 'phonefine' && !phone) ||
          (x.id === 'drivephone' && phone && !phone.conduct))
      )
        return false
      if (lamps && lightingIds.has(x.id) && !lamps.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (lanes && laneIds.has(x.id) && !lanes.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (fixedTerms && termIds.has(x.id) && !fixedTerms.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (credits && creditIds.has(x.id) && !credits.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (omitCredits?.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (recordStop?.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (garage && garageIds.has(x.id) && !garage.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (
        contextual &&
        text !== ruleTitles.get(x.id) &&
        ((x.id === 'speedfine' && !velocity) || skipVelocity?.has(x.id))
      )
        return false
      if (
        spacing &&
        ((spacingIds.has(x.id) && !spacing.has(x.id)) || ignoredSpacing?.has(x.id)) &&
        text !== ruleTitles.get(x.id)
      )
        return false
      if (pass && passingIds.has(x.id) && !pass.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (manoeuvres && manoeuvreIds.has(x.id) && !manoeuvres.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (roadside && roadsideIds.has(x.id) && !roadside.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (cargo && cargoIds.has(x.id) && !cargo.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (copies && copiesIds.has(x.id) && !copies.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (
        x.id === 'jobcover' &&
        employer?.has('jobenter') &&
        !/加入(?:の)?(?:条件|要件|義務)|何時間|適用(?:条件|基準|要件)|入れる|入る必要|加入できる|加入すべき/.test(
          text,
        )
      )
        return false
      if (employer && employerIds.has(x.id) && !employer.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (occupation && occupationIds.has(x.id) && !occupation.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (
        tickets?.size &&
        x.id === 'blueticket' &&
        !/(?:何歳|何才|対象年齢|年齢条件|年齢の条件|年齢も)/.test(question)
      )
        return false
      if (contextual && x.id === 'weekextra' && !timeRules?.has('weekextra') && text !== ruleTitles.get(x.id))
        return false
      if (
        contextual &&
        internationalIds.has(x.id) &&
        !international?.has(x.id) &&
        text !== ruleTitles.get(x.id)
      )
        return false
      if (contextual && x.id === 'jobdaily' && !jobdaily && text !== ruleTitles.get(x.id)) return false
      if (contextual && x.id === 'rejob' && !rejob && text !== ruleTitles.get(x.id)) return false
      if (contextual && x.id === 'paymonth' && !payMonth && text !== ruleTitles.get(x.id)) return false
      if (expenses && expenseIds.has(x.id) && !expenses.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (wardens && wardenIds.has(x.id) && !wardens.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (tickets && ticketIds.has(x.id) && !tickets.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (parking && parkingIds.has(x.id) && !parking.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (life && householdIds.has(x.id) && !life.hints.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (life?.stop.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (
        protections &&
        workProtectionIds.has(x.id) &&
        !protections.has(x.id) &&
        text !== ruleTitles.get(x.id)
      )
        return false
      if (
        averages?.has('fireamount') &&
        x.id === 'notice' &&
        !/予告(?:手当)?(?:の|は)?(?:期間|日数|何日|いつ|と)/.test(text)
      )
        return false
      if (averages?.has('offamount') && x.id === 'suspension' && !/何割|割合|足り|下回/.test(text))
        return false
      if (hiddenServices?.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (services && serviceIds.has(x.id) && !services.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (wageFund && fundConflict(text, x.id, wageFund) && text !== ruleTitles.get(x.id)) return false
      if (wageFund && insolvencyIds.has(x.id) && !wageFund.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (averages && averageIds.has(x.id) && !averages.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (lecture && lectureIds.has(x.id) && !lecture.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (licence && licenceIds.has(x.id) && !licence.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (renewal && renewalIds.has(x.id) && !renewal.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (incident && incidentIds.has(x.id) && !incident.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (accident && accidentIds.has(x.id) && !accident.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (filing && filingIds.has(x.id) && !filing.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (equality && equalityIds.has(x.id) && !equality.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (resident && residentIds.has(x.id) && !resident.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (family && familyIds.has(x.id) && !family.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (
        mobility &&
        (cycleIds.has(x.id) || ['sidewalk', 'helmet', 'bikefoot', 'blueticket'].includes(x.id)) &&
        separateMotor(question.slice(0, 300).normalize('NFKC').replace(/\s/g, ''))
      )
        return false
      if (mobility && mobilityIds.has(x.id) && !mobility.has(x.id) && text !== ruleTitles.get(x.id))
        return false
      if (cycle && cycleIds.has(x.id) && !cycle.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (travel && travelIds.has(x.id) && !travel.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (road && dutyIds.has(x.id) && !road.has(x.id) && text !== ruleTitles.get(x.id)) return false
      if (
        x.id === 'sidewalk' &&
        cycle?.size &&
        !/(?<!横断)歩道(?!橋)|歩車道/.test(text) &&
        !/自転車の通行場所|自転車はどこを/.test(text)
      )
        return false
      if (
        road?.has('bikefoot') &&
        x.id === 'sidewalk' &&
        !/年齢|何歳|通れる|走って(?:も|いい)|条件|通行(?:でき|の可否)/.test(text)
      )
        return false
      if (benefits?.size && ['papaleave', 'careleave'].includes(x.id)) {
        if (
          x.id === 'papaleave' &&
          !/(?:パパ育休|出生時の?育児休業)(?:は|を|の)?(?:何日|何回|分割|取得|期間|日数|いつから|いつまで)/.test(
            text,
          )
        )
          return false
        if (
          x.id === 'careleave' &&
          !/介護休業と介護休暇|介護休暇と介護休業|介護休業(?:は|を|の)?(?:何日|何回|分割|取得|期間|日数|いつから|いつまで)/.test(
            text,
          )
        )
          return false
      }
      return (!contextual || !excluded(x.id, text)) && (x.direct || x.score >= 38)
    })
    .sort((a, b) => b.score - a.score || (a.id < b.id ? -1 : 1))
    .slice(0, limit)
  if (!matches.length) return { state: 'outside', matches: [] }
  const top = matches[0]
  const multiple =
    matches.length > 1 &&
    (matches[1].score >= top.score - 11 ||
      (matches[1].direct &&
        top.direct &&
        !top.terms.some((a) => matches[1].terms.some((b) => a.includes(b)))))
  return { state: multiple || !top.direct ? 'ambiguous' : 'candidate', matches }
}
