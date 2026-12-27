import type { VolumeEntry, VolumeManifest } from './law-volume.ts'
import { common } from './law-aliases.ts'

// The user chooses a collection explicitly. Its contents are independent of
// the query and may overlap. Preserve manifest order for deterministic replay.
const groups: Record<string, [string, string]> = {
  road: [
    '道路・交通',
    'traffic trafficOrder trafficRules enforcement lectureLaw safetyCenter safetyCenterRules roadlaw roadlawOrder roadlawRules roadDesign roadSign roadService motor motorRules vehicleSafety storage storageOrder storageRules parking bicycle carDamage carPunishment civil stateDamage',
  ],
  family: [
    '家族・相続',
    'civil age registry resident estate property familyProcedure litigationPersonal mediation execution childSupport guardian guardRegistry domestic childAbuse childWelfare singleParent',
  ],
  child: [
    '子育て・学校',
    'childPay childPayRules childBasic childWelfare childAbuse singleParent supportService school schoolhealth schoolRule familycare childcareRule employment employmentRules civil age domestic',
  ],
  work: [
    '仕事・雇用',
    'labor workrules wage wageOrder premium contract employment employmentRules workAccident accidentRules accidentBenefit workPremium safety safetyRules safetyOrder office tempWork laborTribunal equality equalityRules partTime employmentMeasures union laborRelations freeWork wageSecurity wageBankruptcy wageSecurityRules employmentSecurity familycare childcareRule elder jobReview',
  ],
  insurance: [
    '年金・社会保険・福祉',
    'pension pensionOrder pensionRules pensionRate employeePension employeeRules employment employmentRules health healthOrder healthRules nationalHealth nationalHealthOrder nationalHealthRules seniorHealth nursingInsurance socialReview jobReview socialAssistance disability medical workAccident accidentRules accidentBenefit workPremium',
  ],
  tax: [
    '税金',
    'income incomeOrder incomeRules specialOrder recovery estate tax taxOrder special localTax localTaxOrder localTaxRules consumption collection stamp publicRound',
  ],
  consumer: [
    '契約・買い物・債務',
    'civil age consumer sale saleOrder loan installment fairDisplay defects protection insolvency civilRehabilitation interest execution',
  ],
  housing: [
    '住まい・土地',
    'civil lease property realtor realtorRules condo rental zoning construction eviction mediation execution',
  ],
  info: [
    '個人情報・行政',
    'privacy privacyRules numbers disclosureAct procedureAdmin appeals admin stateDamage resident localGovernment constitution election holiday foundation adminHoliday immigration citizenship',
  ],
  justice: [
    '刑事・裁判',
    'constitution penal criminalProcedure procedure mediation execution youth stalking domestic childAbuse drinking smoking carPunishment laborTribunal familyProcedure litigationPersonal',
  ],
  trade: [
    '会社・金融',
    'company commercial market marketOrder disclosure tenderOffer marketTerms marketPenalties marketOperators tradeLimits securitiesInfo importantInfo unfair',
  ],
  medicine: [
    '医療・医薬品',
    'medical medicines medicinesOrder health healthOrder healthRules nationalHealth nationalHealthOrder nationalHealthRules seniorHealth',
  ],
  ip: ['著作権・知的財産', 'patent copyright trademark unfair civil'],
}
export const searchScopes = ['all', ...Object.keys(groups)]
export type Scope = {
  id: string
  title: string
  mb: string
  manifest: VolumeManifest
}
export function selectScope(books: VolumeManifest, id: string): Scope {
  if (id !== 'all' && !Object.hasOwn(groups, id)) throw Error('検索範囲を確認してください。')
  const selected = id === 'all' ? null : new Set(groups[id][1].split(' '))
  const entries = books.entries.filter((v) => !selected || selected.has(v.key))
  if (
    !entries.length ||
    (selected && selected.size !== entries.length) ||
    new Set(entries.map((v) => v.key)).size !== entries.length
  )
    throw Error('検索範囲と収録法令が一致しません。')
  const totals = { laws: entries.length, articles: 0, paragraphs: 0, ranges: 0, withLayout: 0 }
  let bytes = 0
  for (const v of entries) {
    for (const k of ['articles', 'paragraphs', 'ranges', 'withLayout'] as const) totals[k] += v[k]
    bytes += v.bytes
  }
  return {
    id,
    title: id === 'all' ? 'すべての法令' : groups[id][0],
    mb: (Math.ceil(bytes / 100000) / 10).toFixed(1),
    manifest: { ...books, entries, totals },
  }
}
const normalize = (s: string) =>
  s
    .normalize('NFKC')
    .replace(/[\s「」『』]/g, '')
    .toLowerCase()

// A specific citation to another collection is a reason to ask the reader
// to widen the scope. Never trigger that download on the reader's behalf.
export function outsideCitations(books: VolumeManifest, selected: Scope, question: string) {
  if (selected.id === 'all') return []
  let q = normalize(question)
  const matches = new Map<string, VolumeEntry[]>()
  for (const v of books.entries) {
    for (const s of [v.title, ...v.aliases, ...(common.get(v.key) ?? [])]) {
      const name = normalize(s)
      if (!name || !q.includes(name)) continue
      const list = matches.get(name) ?? []
      if (!list.includes(v)) list.push(v)
      matches.set(name, list)
    }
  }
  const active = new Set(selected.manifest.entries.map((v) => v.key))
  const outside = new Set<string>()
  for (const [name, list] of [...matches].sort(([a], [b]) => b.length - a.length)) {
    if (
      q
        .split(name)
        .slice(1)
        .some((t) => /^(?:の)?第?[0-9一二三四五六七八九十百千]+条(?!例|約|件)/.test(t))
    ) {
      for (const v of list) if (!active.has(v.key)) outside.add(v.title)
    }
    q = q.replaceAll(name, ' ')
  }
  return [...outside]
}
