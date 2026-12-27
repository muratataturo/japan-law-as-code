import { lightingIds } from '../router/lighting.ts'
import { lightingReplies } from './lighting.ts'
import { laneIds } from '../router/lanes.ts'
import { laneReplies } from './lanes.ts'
import { termIds } from '../rules/term.ts'
import { fixedReplies } from './term.ts'
import { spacingIds } from '../router/spacing.ts'
import { creditIds } from '../router/credits.ts'
import { creditReplies } from './credits.ts'
import { offenceIds } from '../router/offences.ts'
import { offenceReplies } from './offences.ts'
import { licenceFineReplies } from './lic-fine.ts'
import { phoneReplies } from './phone-fine.ts'
import { speedReplies } from './velocity.ts'
import { spacingReplies } from './spacing.ts'
import { passingReplies } from './passing.ts'
import { passingIds } from '../router/passing.ts'
import { manoeuvreReplies } from './manoeuvres.ts'
import { manoeuvreIds } from '../router/manoeuvres.ts'
import { reliefReplies } from './pension-relief.ts'
import { pensionReliefIds } from '../router/pension-relief.ts'
import { billingReplies } from './billing-inputs.ts'
import { internationalReplies } from './international-inputs.ts'
import { basicReplies } from './basic-inputs.ts'
import { rejobReplies } from './reemployment-inputs.ts'
import { discardedCargo } from './cargo-inputs.ts'
import { averageReplies, discardedWages } from './average-inputs.ts'
import { insolvencyReplies, discardedFund } from './insolvency-inputs.ts'
import { householdReplies } from './household-inputs.ts'
import { expenseReplies, itemLabels } from './expense-inputs.ts'
import { wardenReplies } from './warden-inputs.ts'
import { ticketReplies } from './ticket-inputs.ts'
import { ticketIds } from '../router/ticket.ts'
import { parkingReplies } from './parking-inputs.ts'
import { garageReplies } from './garage-inputs.ts'
import { roadsideReplies } from './roadside-inputs.ts'
import { cargoReplies } from './cargo-inputs.ts'
import { employerIds } from '../router/employer.ts'
import { copiesIds } from '../router/copies.ts'
import { copiesReplies } from './copies-inputs.ts'
import { employerReplies } from './employer-inputs.ts'
import { occupationIds } from '../router/occupation.ts'
import { occupationReplies } from './occupation-inputs.ts'
import { lectureReplies } from './lecture-inputs.ts'
import { licenceReplies } from './licence-inputs.ts'
import { renewalAgeField, renewalReplies } from './renewal-inputs.ts'
import { incidentReplies } from './incident-inputs.ts'
import { serviceReplies } from './service-inputs.ts'
import { accidentReplies } from './accident-inputs.ts'
import { filingReplies } from './filing-inputs.ts'
import { equalityReplies } from './equality-inputs.ts'
import { protectionReplies } from './work-protection-inputs.ts'
import { residentReplies } from './resident-inputs.ts'
import { familyReplies } from './family-inputs.ts'
import { mobilityReplies } from './mobility-inputs.ts'
import { cycleReplies } from './cycle-inputs.ts'
import { travelReplies } from './travel-inputs.ts'
import { dutyReplies } from './road-duty-inputs.ts'
import type { Facts, Rule, Field, Scalar } from '../engine.ts'

// The declared fields and the stored record stay unchanged. Only display the active unit in the editor.
export function entryField(rule: Rule, key: string, facts: Facts): Field {
  const field = rule.fields[key]
  if (rule.id === 'jobdaily' && key === 'monthlyWage' && !facts.basis)
    return { ...field, label: '月給（1か月分）' }
  if (rule.id === 'meditem' && key === 'basis' && field.type === 'choice') {
    const labels = itemLabels(facts)
    if (labels)
      return {
        ...field,
        ...labels,
        help: '通常必要な水準を著しく超えない範囲に限ります。判断に迷ったら未確認を選べます。',
      }
  }
  if (
    (rule.id === 'jobexit' || rule.id === 'hireout') &&
    key === 'eventDay' &&
    facts.basis &&
    facts.basis !== 'review'
  )
    return { ...field, label: facts.basis === 'leaving' ? '退職日' : '資格喪失日' }
  if (field?.type === 'integer' && field.unit === 'bp') return { ...field, label: '契約年率' }
  if (rule.id === 'period' && key === 'amount' && field.type === 'integer' && facts.unit) {
    const units = rule.fields.unit
    if (units.type === 'choice' && Object.hasOwn(units.choices, facts.unit))
      return { ...field, unit: units.choices[facts.unit] }
  }
  if (rule.id === 'leave' && key === 'days') {
    if (facts.period === 'annual') return { ...field, label: '年間の所定労働日数' }
    if (facts.period === 'weekly') return { ...field, label: '週の所定労働日数' }
  }
  if (rule.id === 'registry' && key === 'on') {
    if (facts.event === 'birth') return { ...field, label: '出生の日' }
    if (facts.event === 'death') return { ...field, label: '死亡を知った日' }
  }
  return field
}

export function acceptsText(field: Field, key: string, rule: Rule) {
  if (rule.id === 'svcqual' && key === 'period') return true
  if (Object.hasOwn(creditReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(offenceReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(lightingReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(laneReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(fixedReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(licenceFineReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(phoneReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(speedReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(spacingReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(passingReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(manoeuvreReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(reliefReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(billingReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(internationalReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(basicReplies, rule.id + '.' + key) || Object.hasOwn(rejobReplies, rule.id + '.' + key))
    return true
  if (Object.hasOwn(averageReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(insolvencyReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(householdReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(expenseReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(wardenReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(ticketReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(parkingReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(garageReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(roadsideReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(cargoReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(copiesReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(employerReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(occupationReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(lectureReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(licenceReplies, rule.id + '.' + key)) return true
  if (renewalAgeField(rule.id, key) || Object.hasOwn(renewalReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(incidentReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(serviceReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(residentReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(familyReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(accidentReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(filingReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(equalityReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(protectionReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(mobilityReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(cycleReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(travelReplies, rule.id + '.' + key)) return true
  if (Object.hasOwn(dutyReplies, rule.id + '.' + key)) return true
  return field.type !== 'choice' || key === 'prefecture' || ('yes' in field.choices && 'no' in field.choices)
}

export function entryFields(rule: Rule, facts: Facts): [string, Field][] {
  const inactive = rule.inactive?.(facts)
  const keys = Object.keys(rule.fields).filter((k) => !inactive?.includes(k) || Object.hasOwn(facts, k))
  if (rule.id === 'period') {
    keys.splice(keys.indexOf('unit'), 1)
    keys.splice(keys.indexOf('amount'), 0, 'unit')
  }
  return keys.map((key) => [key, entryField(rule, key, facts)])
}

const dependent: Record<string, Record<string, string>> = {
  leave: { period: 'days' },
  period: { unit: 'amount' },
  registry: { event: 'on' },
}

// A different unit or event changes the meaning of a previous answer.
export function replaceFact(rule: Rule, previous: Facts, key: string, value?: Scalar) {
  const facts = { ...previous }
  const reset =
    rule.id === 'payfile' && key === 'filingCase' && value === 'one' && previous.filingCase !== value
      ? 'secondPay'
      : previous[key] !== value
        ? dependent[rule.id]?.[key]
        : undefined
  if (reset) delete facts[reset]
  if (value === undefined) delete facts[key]
  else facts[key] = value
  // Service prices belong to a specific contract and a period of performance.
  // Re-enter them if a material assumption is edited, including after a skip.
  const changed = previous[key] !== value && previous[key] !== undefined
  const cleared =
    rule.id === 'svcfee' && changed && (key === 'service' || key === 'phase')
      ? ['servicePrice', 'monthFee', 'supplied', 'applicability']
      : []
  if (
    employerIds.has(rule.id) &&
    changed &&
    key === 'basis' &&
    facts.eventDay !== undefined &&
    (rule.id === 'jobexit' || rule.id === 'hireout' || value === 'review')
  )
    cleared.push('eventDay')
  if (rule.id === 'paymonth' && (key === 'basis' || key === 'work')) {
    // Changing the set of shifts also changes which late hours are the
    // overlap. Keep a proposed count only while its scope stays the same.
    const other = rule.inactive?.(facts) ?? []
    if (
      key === 'work' &&
      (changed ||
        other.some((k) => (k === 'overtimeMinutes' || k === 'holidayMinutes') && Number(facts[k]) > 0)) &&
      Object.hasOwn(facts, 'nightMinutes')
    )
      cleared.push('nightMinutes')
    for (const k of other) if (Object.hasOwn(facts, k)) cleared.push(k)
  }
  if (
    creditIds.has(rule.id) ||
    offenceIds.has(rule.id) ||
    lightingIds.has(rule.id) ||
    laneIds.has(rule.id) ||
    termIds.has(rule.id) ||
    rule.id === 'licfine' ||
    rule.id === 'phonefine' ||
    rule.id === 'speedfine' ||
    spacingIds.has(rule.id) ||
    passingIds.has(rule.id) ||
    manoeuvreIds.has(rule.id) ||
    pensionReliefIds.has(rule.id) ||
    rule.id === 'nhiloss' ||
    rule.id === 'nhispan' ||
    rule.id === 'nhiincome' ||
    rule.id === 'taitofee' ||
    rule.id === 'taitopay' ||
    rule.id === 'nhimonths' ||
    rule.id === 'nhibill' ||
    rule.id === 'nhibalance' ||
    rule.id === 'swapstay' ||
    rule.id === 'swapcheck' ||
    rule.id === 'swapmarks' ||
    rule.id === 'visitdocs' ||
    rule.id === 'visitperiod' ||
    rule.id === 'visituse' ||
    rule.id === 'idpreturn' ||
    rule.id === 'idpissue' ||
    ticketIds.has(rule.id) ||
    copiesIds.has(rule.id) ||
    employerIds.has(rule.id) ||
    occupationIds.has(rule.id)
  ) {
    for (const k of rule.inactive?.(facts) ?? []) if (Object.hasOwn(facts, k)) cleared.push(k)
  }
  if (rule.id === 'jobdaily' && key === 'basis') {
    for (const k of rule.inactive?.(facts) ?? []) if (Object.hasOwn(facts, k)) cleared.push(k)
  }
  if (changed && rule.id === 'meditem' && key === 'item' && facts.basis !== undefined) cleared.push('basis')
  if (changed && rule.id === 'medvisit' && key === 'mode' && facts.alternative !== undefined)
    cleared.push('alternative')
  if (changed && rule.id === 'wardencareer' && key === 'route' && facts.fullYears !== undefined)
    cleared.push('fullYears')
  if (changed && rule.id === 'wardendoc' && key === 'paper' && facts.event !== undefined)
    cleared.push('event')
  if (changed && rule.id === 'ticketdays' && key === 'paper')
    for (const k of ['toldOn', 'received', 'stated', 'ended', 'hardship', 'correction'])
      if (Object.hasOwn(facts, k) && !cleared.includes(k)) cleared.push(k)
  if (changed && rule.id === 'ticketslip' && key === 'stage')
    for (const k of ['loss', 'timing']) if (Object.hasOwn(facts, k) && !cleared.includes(k)) cleared.push(k)
  if (changed && rule.id === 'ticketperson' && key === 'vehicle' && facts.basis !== undefined)
    cleared.push('basis')
  cleared.push(...discardedCargo(rule.id, facts, key, changed))
  cleared.push(...discardedFund(rule.id, facts, key, changed))
  cleared.push(...discardedWages(rule.id, facts, key, changed))
  for (const k of cleared) delete facts[k]
  return { facts, reset, cleared }
}
