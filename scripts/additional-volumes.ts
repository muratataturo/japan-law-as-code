import assert from 'node:assert/strict'
import type { CatalogRow } from '../src/catalog.ts'
import type { Snapshot, Law } from './source-format.ts'

// Preserve the published volume order when a lookup-only law becomes a
// source for a decision. Only the selected ledger can supply decision text.
export const additionalVolumes = {
  market: '323AC0000000025',
  medicines: '335AC0000000145',
  medicinesOrder: '336M50000100001',
  marketOrder: '340CO0000000321',
  disclosure: '348M50000040005',
  tenderOffer: '402M50000040038',
  marketTerms: '405M50000040014',
  marketPenalties: '417M60000002017',
  marketOperators: '419M60000002052',
  tradeLimits: '419M60000002059',
  securitiesInfo: '420M60000002078',
  importantInfo: '429M60000002054',
  roadlaw: '327AC1000000180',
  roadlawOrder: '327CO0000000479',
  roadlawRules: '327M50004000025',
  roadDesign: '345CO0000000320',
  roadSign: '335M50004002003',
  roadService: '326AC0000000183',
  motor: '326AC0000000185',
  motorRules: '326M50000800074',
  vehicleSafety: '326M50000800067',
  storage: '337AC0000000145',
  parking: '332AC0000000106',
  bicycle: '355AC1000000087',
  carDamage: '330AC0000000097',
  carPunishment: '425AC0000000086',
  familyProcedure: '423AC0000000052',
  litigationPersonal: '415AC0000000109',
  mediation: '326AC1000000222',
  execution: '354AC0000000004',
  childSupport: '507M60000010056',
  guardian: '411AC0000000150',
  guardRegistry: '411AC0000000152',
  domestic: '413AC0100000031',
  childAbuse: '412AC1000000082',
  childWelfare: '322AC0000000164',
  childBasic: '504AC1000000077',
  singleParent: '336AC0000000238',
  supportService: '424AC0000000065',
  privacy: '415AC0000000057',
  privacyRules: '428M60020000003',
  numbers: '425AC0000000027',
  disclosureAct: '411AC0000000042',
  procedureAdmin: '405AC0000000088',
  stateDamage: '322AC0000000125',
  localTax: '325AC0000000226',
  localGovernment: '322AC0000000067',
  consumption: '363AC0000000108',
  collection: '334AC0000000147',
  stamp: '342AC0000000023',
  socialReview: '328AC0000000206',
  jobReview: '331AC0000000126',
  workAccident: '322AC0000000050',
  safety: '347AC0000000057',
  tempWork: '360AC0000000088',
  laborTribunal: '416AC0000000045',
  equality: '347AC0000000113',
  partTime: '405AC0000000076',
  employmentMeasures: '341AC0000000132',
  union: '324AC0000000174',
  freeWork: '505AC0000000025',
  wageSecurity: '351AC0000000034',
  employmentSecurity: '322AC0000000141',
  socialAssistance: '325AC0000000144',
  disability: '425AC0000000065',
  medical: '323AC0000000205',
  insolvency: '416AC0000000075',
  civilRehabilitation: '411AC0000000225',
  loan: '358AC1000000032',
  installment: '336AC0000000159',
  fairDisplay: '337AC0000000134',
  defects: '406AC0000000085',
  protection: '421AC0000000050',
  patent: '334AC0000000121',
  copyright: '345AC0000000048',
  trademark: '334AC0000000127',
  unfair: '405AC0000000047',
  commercial: '132AC0000000048',
  realtor: '327AC1000000176',
  condo: '337AC0000000069',
  rental: '502AC0000000060',
  zoning: '343AC0000000100',
  construction: '325AC0000000201',
  eviction: '426AC1000000127',
  criminalProcedure: '323AC0000000131',
  youth: '323AC0000000168',
  stalking: '412AC0100000081',
  immigration: '326CO0000000319',
  citizenship: '325AC0000000147',
  // Append to keep the order of the archived 69- and 146-volume retrieval studies.
  equalityRules: '361M50002000002',
  safetyRules: '347M50002000032',
  accidentBenefit: '349M50002000030',
  accidentRules: '330M50002000022',
  workPremium: '344AC0000000084',
  saleOrder: '351CO0000000295',
  safetyCenter: '350AC0000000057',
  safetyCenterRules: '350M50000002053',
  lectureLaw: '406M50400000004',
  laborRelations: '321AC0000000025',
  wageBankruptcy: '351CO0000000169',
  wageSecurityRules: '351M50002000026',
  localTaxOrder: '325CO0000000245',
  localTaxRules: '329M50000002023',
  childPayRules: '346M50000100033',
  realtorRules: '332M50004000012',
  storageOrder: '337CO0000000329',
  storageRules: '403M50400000001',
  safetyOrder: '347CO0000000318',
  office: '347M50002000043',
  enforcement: '416M60400000023',
  incomeOrder: '340CO0000000096',
  incomeRules: '340M50000040011',
  specialOrder: '332CO0000000043',
  nationalHealthOrder: '333CO0000000362',
  pensionOrder: '334CO0000000184',
  pensionRules: '335M50000100012',
} as const

export function articleVolumes(snapshot: Snapshot, catalog: ReadonlyMap<string, CatalogRow>) {
  const laws: Record<string, Law> = Object.fromEntries(
    Object.entries(snapshot.laws).filter(([key]) => !Object.hasOwn(additionalVolumes, key)),
  )
  const seen = new Set(Object.values(laws).map((law) => law.id))
  for (const [key, id] of Object.entries(additionalVolumes)) {
    assert.ok(!Object.hasOwn(laws, key) && !seen.has(id), '重複している法令 ' + id)
    if (Object.hasOwn(snapshot.laws, key)) {
      const law = snapshot.laws[key]
      assert.equal(law.id, id, '参照法令と判定法令のIDの不一致')
      laws[key] = law
      seen.add(id)
      continue
    }
    const row = catalog.get(id)
    assert.ok(row && row[4] === 'CurrentEnforced', id)
    const [, title, number, , , revision] = row
    assert.ok(revision.startsWith(id + '_'))
    const stamp = revision.split('_')[1]
    assert.match(stamp, /^\d{8}$/)
    const effectiveFrom = stamp.slice(0, 4) + '-' + stamp.slice(4, 6) + '-' + stamp.slice(6)
    assert.ok(effectiveFrom <= snapshot.asOf)
    laws[key] = { id, title, number, revision, effectiveFrom, articles: {} }
    seen.add(id)
  }
  return laws
}
