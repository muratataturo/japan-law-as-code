import { parentBenefitsRules } from './rules/parentBenefits.ts'
import { parentingRules } from './rules/parenting.ts'
import { inheritanceTaxRules } from './rules/inheritanceTax.ts'
import { successionRules } from './rules/succession.ts'
import { medicalRules } from './rules/medical.ts'
import { basicBenefit } from './rules/basic-benefit.ts'
import { reemployment } from './rules/reemployment.ts'
import { pensionReliefRules } from './rules/pension-relief.ts'
import { insuranceRules } from './rules/insurance.ts'
import { workplaceRules, familyWorkRules } from './rules/workplace.ts'
import { familyChangeRules } from './rules/familyChange.ts'
import { mobilityRules } from './rules/mobility.ts'
import { cycleRules } from './rules/cycle.ts'
import { offenceRules } from './rules/offences.ts'
import { phoneFine } from './rules/phone-fine.ts'
import { licFine } from './rules/lic-fine.ts'
import { lightingRules } from './rules/lighting.ts'
import { laneRules } from './rules/lanes.ts'
import { termRules } from './rules/term.ts'
import { creditsRules } from './rules/credits.ts'
import { velocityRules } from './rules/velocity.ts'
import { spacingRules } from './rules/spacing.ts'
import { passingRules } from './rules/passing.ts'
import { manoeuvreRules } from './rules/manoeuvres.ts'
import { travelRules } from './rules/travel.ts'
import { roadDutyRules } from './rules/roadDuties.ts'
import { roadRules } from './rules/road.ts'
import { restrictionRules } from './rules/restrictions.ts'
import { wageRules } from './rules/wages.ts'
import { contractRules } from './rules/contracts.ts'
import { voteRules } from './rules/votes.ts'
import { residentRules } from './rules/resident.ts'
import { taxRules } from './rules/tax.ts'
import { interestRules } from './rules/interest.ts'
import { calendarRules } from './rules/calendar.ts'
import { assess } from './engine.ts'
import { occupationRules } from './rules/occupation.ts'
import { employerRules } from './rules/employer.ts'
import { copiesRules } from './rules/copies.ts'
import { cargoRules } from './rules/cargo.ts'
import { roadsideRules } from './rules/roadside.ts'
import { garageRules } from './rules/garage.ts'
import { weekOvertime } from './rules/week-overtime.ts'
import { monthPremium } from './rules/month-premium.ts'
import { healthExpenseRules } from './rules/health-expenses.ts'
import { wardenRules } from './rules/warden.ts'
import { ticketCalendarRules } from './rules/ticket-calendar.ts'
import { ticketRules } from './rules/ticket.ts'
import { parkingRules } from './rules/parking.ts'
import { householdsRules } from './rules/households.ts'
import { collectionRules } from './rules/collection.ts'
import { insolvencyRules } from './rules/insolvency.ts'
import { averageRules } from './rules/average.ts'
import { lectureRules } from './rules/lecture.ts'
import { lossRules } from './rules/nhi-loss.ts'
import { taitoRules } from './rules/taito.ts'
import { billingRules } from './rules/billing.ts'
import { exchangeRules } from './rules/exchange.ts'
import { visitorRules } from './rules/visitors.ts'
import { internationalRules } from './rules/international.ts'
import { licenceRules } from './rules/licence.ts'
import { renewalRules } from './rules/renewal.ts'
import { incidentRules } from './rules/incident.ts'
import { serviceRules } from './rules/services.ts'
import { accidentRules } from './rules/accident.ts'
import { filingRules } from './rules/filing.ts'
import { equalityRules } from './rules/equality.ts'
import { workProtectionRules } from './rules/workProtection.ts'
import { laborRules } from './rules/labor.ts'

export const rules = [
  ...laborRules,
  ...wageRules,
  ...calendarRules,
  ...taxRules,
  ...residentRules,
  ...interestRules,
  ...contractRules,
  ...occupationRules,
  ...employerRules,
  ...copiesRules,
  ...cargoRules,
  ...roadsideRules,
  ...garageRules,
  ...parkingRules,
  ...wardenRules,
  ...healthExpenseRules,
  weekOvertime,
  monthPremium,
  ...ticketCalendarRules,
  ...ticketRules,
  ...householdsRules,
  ...collectionRules,
  ...insolvencyRules,
  ...averageRules,
  ...lectureRules,
  ...licenceRules,
  ...lossRules,
  ...taitoRules,
  ...billingRules,
  ...exchangeRules,
  ...visitorRules,
  ...internationalRules,
  ...renewalRules,
  ...incidentRules,
  ...serviceRules,
  ...voteRules,
  ...roadRules,
  ...restrictionRules,
  ...workplaceRules,
  ...familyWorkRules,
  ...insuranceRules,
  ...pensionReliefRules,
  basicBenefit,
  reemployment,
  ...medicalRules,
  ...successionRules,
  ...inheritanceTaxRules,
  ...parentingRules,
  ...parentBenefitsRules,
  ...roadDutyRules,
  ...travelRules,
  ...offenceRules,
  ...creditsRules,
  phoneFine,
  licFine,
  ...termRules,
  ...laneRules,
  ...lightingRules,
  ...velocityRules,
  ...spacingRules,
  ...passingRules,
  ...manoeuvreRules,
  ...cycleRules,
  ...mobilityRules,
  ...workProtectionRules,
  ...equalityRules,
  ...filingRules,
  ...accidentRules,
  ...familyChangeRules,
]
const index = new Map(rules.map((rule) => [rule.id, rule]))
if (index.size !== rules.length) throw new Error('Duplicate rule ID')
export const getRule = (id: string) => index.get(id)
export function decide(id: string, facts: unknown) {
  return assess(getRule(id), facts)
}
