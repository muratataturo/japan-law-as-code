import { entryField } from './fields.ts'
import { fieldError, validDate, type Field, type Facts, type Rule, type Scalar } from '../engine.ts'
import { dayAfter } from '../rules/dates.ts'
import { printPercent } from './percent.ts'

const relatives = {
  children: [0, 1, 2, 3],
  grandchildren: [0, 1, 2],
  ancestors: [0, 1, 2],
  full: [0, 1, 2],
  half: [0, 1, 2],
}
const members = { seats: [100, 300, 465], present: [100, 200, 300] }
const loans = { principal: [100000, 500000, 1000000], rate: [1500, 1800, 2000] }
const requiredRate = [1000, 1200, 1300]
const gifts = [0, 1000000, 3000000, 5000000]
const fees = [0, 10000, 30000, 50000]
// Editing shortcuts, not official rates or statistical observations. Never initialize a field from this list.
const values: Record<string, Record<string, number[]>> = {
  carlamp: {
    darkRange: [10, 49, 50, 51, 100, 199, 200, 201],
    lampAhead: [30, 49, 50, 51, 100, 199, 200, 201],
  },
  parklamp: {
    darkRange: [10, 49, 50, 51, 100, 199, 200, 201],
    parkWidth: [400, 500, 549, 550, 551, 600, 750, 1000],
  },
  lowbeam: {
    darkRange: [10, 49, 50, 51, 100, 199, 200, 201],
    beamCd: [5000, 9999, 10000, 10001, 20000, 40000],
  },
  towlane: { trailerGross: [500, 700, 749, 750, 751, 1000, 1500, 2000] },
  termnotice: { termLead: [0, 7, 14, 28, 29, 30, 31, 60] },
  nhiloss: { lossAge: [30, 45, 60, 64, 65], lossCode: [11, 12, 21, 22, 23, 31, 32, 33, 34, 40] },
  nhiincome: {
    lossSalary: [0, 1000000, 2160000, 3000000],
    lossWage: [0, 2000000, 3200000, 4230000, 5000000],
  },
  taitofee: {
    feeHeadPay: [0, 3000000, 4230000, 5000000, 50000000],
    feeMatePay: [0, 1200000, 2500000, 5000000],
    feeHeadNet: [0, 430000, 1000000, 2500000, 48050000],
    feeMateNet: [0, 430000, 1000000, 1670000],
    feeKids: [1, 2, 3, 4],
    feeSmall: [0, 1, 2, 3],
  },
  taitopay: {
    payMedical: [47600, 180000, 424605, 670000],
    paySenior: [17600, 60000, 157867, 260000],
    payCare: [0, 17800, 78851, 170000],
    payChild: [0, 1873, 13877, 30000],
  },
  nhibalance: {
    adjustedFee: [0, 60000, 120000, 240000],
    receivedFee: [0, 50000, 80000, 140000],
    oldDebt: [0, 5000, 10000, 20000],
  },
  swapstay: { stayDays: [60, 89, 90, 120, 365] },
  swapmarks: { swapCorrect: [44, 45, 50], swapScore: [65, 70, 80] },
  weekextra: Object.fromEntries(
    ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'].map((day) => [day, [0, 240, 420, 450, 480, 540]]),
  ),
  paymonth: {
    basePay: [170000, 240000, 300000, 400000, 500000],
    monthMinutes: [9000, 9600, 10080, 10200],
    yearMinutes: [108000, 115200, 120000, 124800],
    overtimeMinutes: [0, 600, 1200, 2700, 3600, 3900],
    holidayMinutes: [0, 240, 480, 960],
    nightMinutes: [0, 60, 120, 300, 600],
  },
  medcost: {
    netMedical: [0, 90000, 100000, 150000, 180000, 300000],
    incomeTotal: [1000000, 1500000, 2000000, 3000000, 5000000],
  },
  mednet: {
    coveredCost: [50000, 100000, 120000, 200000, 500000],
    benefit: [0, 30000, 50000, 100000, 150000],
    unrelated: [0, 10000, 30000, 40000, 100000],
  },
  medotc: { otcPaid: [0, 12000, 30000, 50000, 100000] },
  mednotice: {
    listed: [50000, 100000, 150000, 200000],
    actual: [0, 50000, 100000, 150000, 200000],
    outsideNotice: [0, 5000, 10000, 20000, 50000],
  },
  wardencard: { age: [17, 18, 20, 40, 65] },
  wardencareer: { fullYears: [0, 2, 3, 4, 5, 10] },
  avgspan: { cutDay: [5, 10, 15, 20, 25] },
  avgwage: {
    spanDays: [89, 90, 91, 92],
    fixedPay: [21000, 600000, 843990, 900000, 1200000],
    earnedPay: [180000, 300000, 393600, 540000],
    workDays: [30, 41, 54, 60, 66],
  },
  offamount: {
    offDays: [1, 2, 3, 5, 10, 20],
    spanDays: [89, 90, 91, 92],
    fixedPay: [21000, 600000, 843990, 900000, 1200000],
    earnedPay: [180000, 300000, 393600, 540000],
    workDays: [30, 41, 54, 60, 66],
    dailyYen: [5990, 8000, 9173, 10000, 15000],
    dailySen: [0, 11, 50, 76, 80],
  },
  fireamount: {
    notice: [0, 7, 11, 14, 29, 30],
    spanDays: [89, 90, 91, 92],
    fixedPay: [21000, 600000, 843990, 900000, 1200000],
    earnedPay: [180000, 300000, 393600, 540000],
    workDays: [30, 41, 54, 60, 66],
    dailyYen: [5990, 8000, 9173, 10000, 15000],
    dailySen: [0, 11, 50, 76, 80],
  },
  advancepay: { returnDays: [3, 6, 7, 10, 14] },
  fundsize: { staff: [30, 50, 100, 300], capital: [10000000, 50000000, 100000000, 300000000] },
  fundsum: {
    ageAtExit: [25, 30, 35, 45, 50],
    arrears: [20000, 500000, 2000000, 3000000],
    wageOwed: [0, 250000, 500000, 1500000],
    exitOwed: [0, 500000, 1200000, 3200000],
  },
  paylate: { principal: [100000, 200000, 250000, 300000] },
  fundtax: { paymentYen: [880000, 1360000, 1760000, 2960000] },
  resmatch: {
    billed: [50000, 120000, 180000, 250000],
    payrollTax: [0, 60000, 120000, 150000],
    pensionTax: [0, 30000, 50000, 60000],
    directTax: [0, 25000, 30000, 70000],
  },
  resstart: { startAnnual: [30000, 50000, 50100, 86400] },
  resprior: { priorAnnual: [48000, 50000, 60000, 90400] },
  resqual: { ageApril: [64, 65, 70, 75], benefitYear: [179999, 180000, 600000, 1200000, 1800000] },
  resadjust: {
    oldOct: [8400, 10000, 14400, 25000],
    oldDec: [8300, 10000, 14400, 24900],
    oldFeb: [8300, 10000, 14400, 24900],
    newAutumn: [0, 20000, 27000, 32100, 50100],
  },
  parkuse: { orders: [0, 1, 2, 3, 4] },
  garagefit: { metres: [0, 500, 1000, 2000, 2001] },
  roadtime: { minutes: [60, 420, 480, 600, 719, 720, 1440], night: [0, 60, 240, 479, 480] },
  loadlength: {
    base: [400, 3400, 4500, 5000, 6000],
    extent: [600, 3400, 5000, 5500, 6000],
    first: [0, 100, 150, 300, 500],
    second: [0, 100, 150, 300, 500],
  },
  loadwidth: {
    base: [400, 1480, 1700, 1800, 2000],
    extent: [600, 1480, 1800, 2000, 2160],
    first: [0, 100, 150, 180, 200],
    second: [0, 100, 150, 180, 200],
  },
  loadheight: {
    designated: [3800, 3900, 4000, 4100],
    bed: [500, 800, 1000, 1200],
    height: [500, 1000, 1500, 2000, 2600],
  },
  loadmass: { capacity: [350, 1000, 1500, 2000, 4000], weight: [30000, 60000, 120000, 350000, 2000000] },
  jobletter: { age: [35, 58, 59, 60, 65] },
  exampart: { weekly: [900, 1200, 1440, 1799, 1800, 1920], usual: [2100, 2250, 2400] },
  examreport: { workers: [1, 10, 30, 49, 50, 100] },
  liespace: { workers: [10, 29, 30, 45, 49, 50, 100], women: [0, 10, 20, 29, 30, 35] },
  legalcare: { minors: [1, 2, 3, 4] },
  resplace: { fiscal: [2025, 2026, 2027] },
  resbill: { annual: [54000, 119500, 120000, 194500] },
  respay: { annual: [119500, 120000, 194500, 240000] },
  respension: { annual: [36000, 54000, 72000, 96000], provisional: [12000, 18000, 24000, 36000] },
  resexit: { balance: [12000, 36000, 60000, 120000], payable: [0, 36000, 100000, 200000] },
  carepriority: { beneficiaries: [1, 2, 3, 4], due: [30000, 50000, 60000, 80000, 100000] },
  benefitqual: { insuredMonths: [6, 11, 12, 18, 24] },
  childwork: { workDays: [0, 3, 5, 10, 11], workMinutes: [0, 480, 2400, 4800, 4860] },
  birthwork: {
    birthDays: [7, 10, 14, 28],
    workDays: [0, 3, 5, 10, 11],
    workMinutes: [0, 480, 2400, 4800, 4860],
  },
  carework: { calendarDays: [10, 14, 28, 30, 31], workDays: [0, 3, 5, 10, 11] },
  leavepay: {
    wageDay: [8000, 10000, 12000, 16540, 17000],
    paidDays: [1, 14, 28, 30, 31],
    priorDays: [0, 14, 28, 150, 180],
    unitPay: [0, 30000, 48000, 100000, 300000],
  },
  birthpay: {
    wageDay: [8000, 10000, 12000, 16540, 17000],
    birthDays: [7, 10, 14, 28],
    unitPay: [0, 30000, 48000, 100000, 300000],
  },
  supportpay: { wageDay: [8000, 10000, 12000, 16540, 17000], supportDays: [13, 14, 21, 28, 30] },
  carepay: {
    wageDay: [8000, 10000, 12000, 18220, 20000],
    paidDays: [1, 14, 28, 30, 31],
    unitPay: [0, 30000, 48000, 100000, 300000],
  },
  shortpay: {
    baseMonth: [200000, 250000, 300000, 400000, 496200],
    shortWage: [150000, 200000, 250000, 280000, 450000],
  },
  benefitfree: { benefit: [18004, 100000, 150000, 201000, 332454] },
  parentparts: { parts: [1, 2, 3] },
  parentplus: { usedDays: [0, 14, 28, 56, 57] },
  shortshift: { scheduledMinutes: [330, 360, 390, 450, 480] },
  flexwork: { measures: [0, 1, 2, 3, 5] },
  flexremote: { remoteDays: [5, 9, 10, 12] },
  flexdays: { supportDays: [5, 9, 10, 12] },
  familyexempt: { spanMonths: [1, 6, 12, 13] },
  familyhours: { extended: [1200, 1440, 1500, 9000] },
  familynight: { spanMonths: [1, 3, 6, 7] },
  parentpublish: { employees: [100, 300, 301, 500] },
  careoptions: { careMonths: [12, 24, 36, 48], uses: [1, 2, 3] },
  careinfo: { yearStart: [1, 4, 7, 10] },
  estateprice: { count: [1, 2, 3, 4], net: [36000000, 48000000, 100000000, 200000000] },
  lifeallowance: { count: [1, 2, 3, 4], received: [5000000, 10000000, 15000000, 20000000] },
  deathpay: { count: [1, 2, 3, 4], received: [5000000, 10000000, 15000000, 20000000] },
  minorcredit: { age: [0, 10, 15, 17, 18] },
  disabilitycredit: { age: [15, 60, 65, 84, 85] },
  spousecap: {
    net: [100000000, 200000000, 320000000, 400000000],
    acquired: [50000000, 100000000, 160000000, 200000000],
  },
  giftadd: { recent: [0, 500000, 1000000, 1100000], earlier: [0, 500000, 1000000, 1600000] },
  giftfile: { givenYear: [2026, 2025, 2024] },
  standardpay: { remuneration: [200000, 290000, 300000, 500000] },
  sick: { absent: [3, 4, 10, 30], average: [170000, 200000, 300000, 400000] },
  maternity: { average: [170000, 200000, 300000, 400000] },
  baby: { infants: [1, 2, 3] },
  voluntary: { continuous: [1, 2, 6, 12, 24] },
  seniorcover: { age: [64, 65, 74, 75, 80] },
  carecover: { age: [39, 40, 64, 65, 75] },
  childamount: { underThree: [0, 1, 2, 3], older: [0, 1, 2, 3], siblings: [0, 1, 2, 3] },
  national: { age: [19, 20, 30, 59, 60] },
  kosei: { age: [18, 20, 65, 69, 70] },
  pensionbase: { age: [60, 64, 65, 70], qualified: [60, 119, 120, 240, 480] },
  pensionwork: {
    age: [60, 64, 65, 70],
    qualified: [119, 120, 240, 480],
    employeeMonths: [0, 1, 12, 120, 240],
  },
  jobcover: { weekly: [900, 1199, 1200, 1800, 2400], prospect: [14, 30, 31, 60, 365] },
  jobmonth: { paidDays: [8, 10, 11, 15, 20], paidMinutes: [3600, 4799, 4800, 7200] },
  jobqual: { recentTwo: [6, 11, 12, 18, 24], recentOne: [0, 5, 6, 11, 12] },
  jobwait: { idle: [0, 1, 6, 7, 8] },
  sigscale: { signalSpeed: [20, 30, 36, 40, 50, 60, 80, 100] },
  idpphoto: { photoHeight: [45, 30, 40, 35], photoWidth: [35, 24, 30, 45] },
  jobdaily: {
    basicAge: [29, 35, 45, 60, 64, 65],
    statedWage: [3203, 5000, 5480, 8000, 10000, 13490],
    monthlyWage: [150000, 200000, 250000, 300000, 400000, 500000],
    sixWages: [900000, 1200000, 1500000, 1800000, 2400000, 3000000],
    basisDays: [90, 100, 110, 120, 126, 130],
    fixedWages: [300000, 450000, 600000, 750000, 900000, 1200000],
  },
  rejob: {
    benefitDays: [90, 120, 150, 180, 270, 360],
    daysLeft: [0, 30, 59, 60, 90],
    jobDaily: [2562, 4000, 5000, 5454, 6745],
    lossAge: [29, 35, 45, 59, 60, 64],
  },
  jobdays: { separation: [29, 35, 45, 60, 64], earnedYears: [0, 1, 5, 10, 20] },
  jobsenior: { seniorMonths: [6, 11, 12, 60], daysLeft: [7, 30, 50, 90] },
  regulations: { workers: [5, 9, 10, 15, 30] },
  protection: { elapsed: [0, 1, 14, 30, 31] },
  hours: { longest: [360, 450, 480, 540], weekly: [1800, 2100, 2400, 2520] },
  dayoff: { daysOff: [0, 1, 2, 3, 4] },
  overtime: { extended: [1200, 2400, 2520, 2700, 3600] },
  workload: { span: [1, 2, 3, 4, 5, 6], combined: [4200, 4800, 5400, 6000] },
  suspension: { averagePay: [8000, 10000, 12000, 15000], paid: [0, 4800, 6000, 7200, 9000] },
  finalpay: { afterRequest: [0, 3, 7, 8, 14] },
  feeding: { infantMonths: [3, 6, 11, 12] },
  retirement: { retirementAge: [59, 60, 63, 65, 70] },
  childcare: { childrenCount: [1, 2, 3], childUsed: [0, 1, 3, 5] },
  carebreak: { familyCount: [1, 2, 3], careUsed: [0, 1, 3, 5] },
  careleave: { careDays: [14, 30, 60, 93, 94], careTimes: [1, 2, 3, 4] },
  papaleave: { birthDays: [7, 14, 28, 29], birthTimes: [1, 2, 3] },
  pointcarry: { creditOld: [1, 2, 3, 4, 5], creditNew: [1, 2, 3, 4, 5] },
  pointnotice: { noticeTotal: [1, 2, 3, 4, 5, 6] },
  speedfine: {
    paceOver: [10, 15, 20, 25, 30, 35, 40, 50],
    paceLimit: [30, 40, 50, 60, 80, 100],
    paceActual: [50, 60, 70, 80, 100, 120],
  },
  highgap: { gapSpeed: [60, 80, 90, 100, 120] },
  tramstop: { tramGap: [0, 100, 149, 150, 151, 180, 200] },
  passzone: { passDistance: [0, 1000, 2500, 2999, 3000, 3001, 5000] },
  passcentre: { leftWidth: [250, 300, 400, 500, 550, 599, 600, 601, 700] },
  crosspass: { distance: [0, 2999, 3000, 3001, 5000] },
  childseat: { age: [0, 3, 5, 6, 7] },
  payfile: {
    filingPay: [3000000, 6000000, 20000000, 20000001, 50000000],
    filingOther: [0, 100000, 200000, 200001, 300000],
    secondPay: [50000, 100000, 200000, 200001, 500000],
    filingCredits: [0, 150000, 300000, 500000, 1000000],
  },
  pensionfile: {
    filePension: [1200000, 2400000, 4000000, 4000001],
    pensionOther: [0, 100000, 200000, 200001, 300000],
  },
  yearadjust: { adjustPay: [3000000, 6000000, 20000000, 20000001, 50000000] },
  onestop: { recipients: [1, 3, 5, 6, 10] },
  sideprofit: {
    sideSales: [100000, 200000, 300000, 500000, 1000000],
    sideCosts: [0, 30000, 50000, 100000, 200000],
  },
  fileday: { incomeYear: [2026, 2025, 2024, 2023, 2022] },
  accdays: { lostDays: [1, 3, 4, 5, 7, 14], dailyBasis: [4350, 6522, 10000, 15000] },
  accpay: { dailyBasis: [4350, 6522, 10000, 15000] },
  svcqual: { contractPrice: [49999, 50000, 50001, 60000, 120000, 400000] },
  svcfee: {
    servicePrice: [60000, 120000, 200000, 300000, 500000],
    supplied: [0, 10000, 20000, 30000, 50000, 100000],
    monthFee: [10000, 15000, 20000, 30000, 50000],
  },
  cashsale: { salePrice: [1000, 2000, 2999, 3000, 3001, 5000] },
  accbase: { injuryMonth: [8, 9, 10, 11, 12], priorWages: [300000, 600000, 900000, 1200000] },
  acccharge: { careTotal: [100, 200, 3000, 10000] },
  injuryreport: { awayDays: [0, 1, 3, 4, 10], occurredMonth: [1, 3, 4, 7, 10, 12] },
  visitweeks: { gestation: [12, 23, 24, 35, 36] },
  strikevote: { voteMembers: [10, 25, 50, 100], voteYes: [5, 10, 15, 51] },
  wagecut: {
    avgDaily: [8000, 10000, 12000, 15000],
    grossPeriod: [200000, 250000, 300000, 400000],
    largestCut: [1000, 3000, 5000, 10000],
    allCuts: [5000, 10000, 20000, 30000],
  },
  assistlimit: { assistSpeed: [9, 10, 17, 24] },
  assistcheck: { assistSpeed: [9, 10, 17, 24], assistPercent: [0, 100, 150, 200] },
  smallmotor: {
    motorLength: [170, 180, 190, 191],
    motorWidth: [45, 55, 60, 61],
    motorWatts: [250, 350, 600, 601],
    motorTop: [15, 19, 20, 21],
  },
  smallage: { riderAge: [14, 15, 16, 18] },
  cyclefit: { longCm: [170, 180, 190, 191], wideCm: [55, 59, 60, 61] },
  sidewalk: { age: [12, 13, 18, 69, 70] },
  ticketperson: { age: [15, 16, 17, 18, 20] },
  blueticket: { age: [14, 15, 16, 17, 18] },
  license: { age: [16, 17, 18, 19], months: [0, 5, 6, 11] },
  nostop: { distance: [300, 500, 600, 1000, 1100] },
  nopark: { distance: [100, 200, 300, 500, 600] },
  clearance: { width: [300, 340, 350, 400] },
  alcohol: { age: [17, 18, 19, 20, 21] },
  tobacco: { age: [17, 18, 19, 20, 21] },
  criminalage: { age: [12, 13, 14, 15, 16] },
  salary: {
    gross: [3000000, 5000000, 10000000, 50000000],
    insurance: [0, 500000, 1000000, 1500000, 2000000],
  },
  break: { work: [360, 480, 481, 540], rest: [0, 30, 45, 60] },
  leave: {
    months: [6, 18, 30, 42],
    total: [100, 120, 240],
    attended: [80, 100, 120],
    minutes: [1200, 1800, 2400],
    days: [3, 4, 5],
  },
  designation: { grant: [5, 10, 15, 20], credited: [0, 3, 5] },
  notice: { notice: [0, 7, 14, 30] },
  conversion: { contracts: [1, 3, 5, 6], months: [12, 36, 60, 72] },
  postpartum: { day: [28, 42, 43, 56] },
  wage: { hourly: [1100, 1200, 1300, 1500] },
  'wage-conversion': {
    daily: [0, 8000, 10000],
    monthly: [0, 200000, 250000],
    excluded: [0, 5000, 10000],
    annualDays: [220, 240, 250],
    minutes: [420, 450, 480],
    requiredRate,
  },
  'wage-commission': {
    fixed: [0, 100000, 200000],
    variable: [50000, 100000, 200000],
    scheduled: [9600, 10200, 10800],
    actual: [9600, 10800, 12000],
    requiredRate,
  },
  period: { amount: [1, 2, 3, 6] },
  inheritance: relatives,
  allowance: { others: [1, 2, 3], adopted: [0, 1, 2, 3] },
  estate: { taxable: [10000000, 30000000, 50000000, 100000000], ...relatives },
  income: { taxable: [2000000, 3000000, 5000000, 7000000] },
  gift: { general: gifts, preferred: gifts },
  interest: { ...loans, balance: [0, 100000, 500000] },
  damages: { ...loans, rate: [1460, 2000, 2400] },
  cancellation: { fee: fees, average: fees },
  'consumer-delay': { rate: [1000, 1460, 1500] },
  land: { years: [0, 10, 20, 30] },
  building: { months: [6, 12, 24, 36] },
  marriage: { first: [17, 18, 20], second: [17, 18, 20] },
  quorum: members,
  repass: { ...members, yes: [100, 150, 200] },
  amendment: {
    lower: [300, 400, 465],
    lowerYes: [200, 300, 310],
    upper: [150, 200, 248],
    upperYes: [100, 150, 166],
  },
  stock: { total: [100, 1000, 10000], attending: [60, 600, 6000], votes: [40, 400, 4000] },
}

export type Option = { value: Scalar; label: string }
export function japanDay(now = new Date()) {
  return new Date(now.getTime() + 9 * 3600 * 1000).toISOString().slice(0, 10)
}

function dates(key: string, facts: Facts, today: string): Option[] {
  if (key === 'revisedOn')
    return ['10-10', '10-11', '12-10', '12-11'].map((code) => ({
      value: '2026-' + code,
      label: '2026年' + code.replace('-', '月') + '日',
    }))
  if (key === 'divorce' || key === 'arose')
    return [
      { value: '2026-03-31', label: '施行前日' },
      { value: '2026-04-01', label: '施行日' },
      { value: '2026-04-30', label: '施行月末' },
    ]
  if (key === 'born' || key === 'workerBirth') return []
  if (key === 'coveredDay') {
    let month = today.slice(0, 7) + '-01'
    return [0, 1, 2].map(() => {
      const value = month
      month = dayAfter(month, -1).slice(0, 7) + '-01'
      return { value, label: value.slice(0, 4) + '年' + Number(value.slice(5, 7)) + '月分' }
    })
  }
  const pair: Record<string, [Scalar, string]> = {
    learned: [facts.made, '処分と同じ日'],
    sent: [facts.start, '起算日と同じ日'],
    acquired: [facts.known, '相続を知った日と同じ'],
    discovered: [facts.opened, '相続開始と同じ日'],
    submitted: [facts.leaving, '転出と同じ日'],
  }
  const days: Option[] = []
  const ref = pair[key]
  if (ref && validDate(ref[0])) days.push({ value: ref[0], label: ref[1] })
  for (const [label, offset] of [
    ['今日', 0],
    ['昨日', -1],
    ['一昨日', -2],
  ] as const) {
    const d = dayAfter(today, offset)
    if (!days.some((x) => x.value === d)) days.push({ value: d, label })
  }
  return days.slice(0, 3)
}

export function formatValue(field: Field, value: Scalar) {
  if (field.type === 'choice')
    return Object.hasOwn(field.choices, value) ? field.choices[value] : String(value)
  if (field.type === 'date' || typeof value !== 'number') return String(value)
  if (field.unit === '年' || field.unit === '年度' || field.unit === '年分') return String(value) + field.unit
  if (field.unit === 'mm')
    return value === 0
      ? '0mm'
      : value < 1000 && value % 10 === 0
        ? value / 10 + 'cm'
        : value >= 1000
          ? value / 1000 + 'm'
          : value + 'mm'
  if (field.unit === 'g')
    return value >= 1000
      ? (value / 1000).toLocaleString('ja-JP', { maximumFractionDigits: 3 }) + 'kg'
      : value + 'g'
  if (field.unit === 'cm') return (value / 100).toFixed(2).replace(/\.?0+$/, '') + 'm'
  if (field.unit === 'bp') return printPercent(value) + '%'
  if (field.unit === '分' && value >= 60)
    return Math.trunc(value / 60) + '時間' + (value % 60 ? (value % 60) + '分' : '')
  if (field.unit === '円' && value >= 10000 && value % 10000 === 0)
    return value % 1e8 === 0
      ? (value / 1e8).toLocaleString('ja-JP') + '億円'
      : (value / 1e4).toLocaleString('ja-JP') + '万円'
  return value.toLocaleString('ja-JP') + field.unit
}

function examples(rule: Rule, key: string, facts: Facts) {
  const id = rule.id
  const all = values[id]?.[key] ?? []
  if (id === 'jobdaily' && key === 'fixedWages' && typeof facts.sixWages === 'number') {
    const total = facts.sixWages
    return [...new Set([Math.floor(total / 2), ...all])].filter((v) => v > 0 && v < total)
  }
  if (
    id === 'jobdaily' &&
    key === 'statedWage' &&
    typeof facts.basicAge === 'number' &&
    facts.basicAge >= 60 &&
    facts.basicAge < 65
  )
    return [5480, 7588, 7589, 10000, 12120, 17400]
  if (
    id === 'rejob' &&
    key === 'daysLeft' &&
    typeof facts.benefitDays === 'number' &&
    facts.benefitDays % 30 === 0
  ) {
    const t = facts.benefitDays / 3
    return [0, t - 1, t, 2 * t - 1, 2 * t, facts.benefitDays]
  }
  if (id === 'liespace' && key === 'women' && typeof facts.workers === 'number') {
    const total = facts.workers
    // Always include the two sides of the legal boundary, never more than the total.
    return all.filter((v) => v <= total)
  }
  if (id === 'strikevote' && key === 'voteYes' && typeof facts.voteMembers === 'number') {
    const total = facts.voteMembers,
      half = Math.floor(total / 2)
    return [half, half + 1, total, 0].filter((v) => v <= total)
  }
  if (id === 'wagecut') {
    // Suggest the user's own number for a single incident. Keep over-limit
    // values available for people checking an actual deduction.
    if (key === 'allCuts' && typeof facts.largestCut === 'number') {
      const max = facts.largestCut
      if (max === 0) return [0]
      const limit = typeof facts.grossPeriod === 'number' ? Math.floor(facts.grossPeriod / 10) : undefined
      return [max, ...all, ...(limit !== undefined ? [limit, limit + 1] : [])].filter((n) => n >= max)
    }
    if (key === 'largestCut' && typeof facts.avgDaily === 'number') {
      const limit = Math.floor(facts.avgDaily / 2)
      return [limit, limit + 1, ...all].filter((v) => typeof facts.allCuts !== 'number' || v <= facts.allCuts)
    }
  }
  if (id === 'leave') {
    if (key === 'days' && facts.period === 'annual') return [100, 150, 200, 240]
    if (key === 'total' && facts.months === 6) return [60, 100, 120]
    if (key === 'attended' && typeof facts.total === 'number')
      return [0, ...all.filter((v) => v < Number(facts.total)), facts.total].slice(-4)
  }
  if (id === 'salary' && key === 'insurance' && typeof facts.gross === 'number') {
    const limit = facts.gross
    const amounts = limit < 5000000 ? [0, 100000, 200000, 300000, 500000] : all
    return amounts.filter((amount) => amount <= limit)
  }
  if (id === 'overtime' && key === 'extended' && facts.window === 'year') return [14400, 19200, 21600, 24000]
  if (
    id === 'workload' &&
    key === 'combined' &&
    typeof facts.span === 'number' &&
    facts.span >= 2 &&
    facts.span <= 6
  )
    return [3600, 4200, 4800, 5400].map((v) => v * Number(facts.span))
  if (id === 'dayoff' && key === 'daysOff' && facts.cycle === 'four') return [2, 3, 4, 6, 8]
  if ((id === 'careleave' && key === 'careTimes') || (id === 'papaleave' && key === 'birthTimes')) {
    const days = facts[id === 'careleave' ? 'careDays' : 'birthDays']
    if (typeof days === 'number') return all.filter((v) => v <= days)
  }
  if (id === 'interest' && key === 'balance' && facts.kind === 'single') return [0]
  if (id === 'period' && key === 'amount' && facts.unit === 'days') return [7, 14, 30]
  const bound: Record<string, string> = {
    present: 'seats',
    yes: 'present',
    upperYes: 'upper',
    lowerYes: 'lower',
    attending: 'total',
    votes: 'attending',
    excluded: 'monthly',
  }
  const n = bound[key] ? facts[bound[key]] : undefined
  if (typeof n === 'number' && Number.isSafeInteger(n) && n >= 0) {
    if (key === 'excluded') return all.filter((x) => x <= n)
    return [Math.floor(n * 0.5), Math.floor(n * 0.6), Math.ceil(n * 0.8), n]
  }
  return all
}

export function optionsFor(rule: Rule, key: string, facts: Facts, today = japanDay()): Option[] {
  const f = entryField(rule, key, facts)
  if (rule.id === 'penlimit' && key === 'coveredDay')
    return ['2024-04', '2024-09', '2024-11', '2024-12', '2025-01', '2025-02'].map((d) => ({
      value: d + '-01',
      label: d.slice(0, 4) + '年' + Number(d.slice(5)) + '月分',
    }))
  if (rule.id === 'resplace' && key === 'moved' && typeof facts.fiscal === 'number') {
    const y = facts.fiscal
    return [String(y - 1) + '-12-31', String(y) + '-01-01', String(y) + '-01-02'].map((value) => ({
      value,
      label: value,
    }))
  }
  if (
    f.type === 'date' &&
    key === 'eventDay' &&
    ['jobenter', 'jobexit', 'jobshift', 'hirein', 'hireout'].includes(rule.id)
  ) {
    const first = today.slice(0, 7) + '-01'
    const last = dayAfter(first, -1)
    const from = last.slice(0, 7) + '-01'
    const ends = rule.id === 'jobexit' || rule.id === 'hireout'
    const choices = [
      { value: first, label: '今月1日' },
      { value: last, label: '先月末' },
    ]
    if (ends) choices.reverse()
    return [
      ...choices,
      { value: today === first ? from : today, label: today === first ? '先月1日' : '今日' },
    ]
  }
  if (
    f.type === 'date' &&
    rule.id === 'visitperiod' &&
    validDate(facts.arrived) &&
    /^((18|19|20|21)\d{2}|2200)-/.test(facts.arrived)
  ) {
    const arrived = facts.arrived
    const offsets = (values: [number, string][]): Option[] =>
      values.map(([days, label]) => ({ value: dayAfter(arrived, days), label }))
    if (key === 'issuedAbroad')
      return offsets([
        [0, '上陸と同じ日'],
        [-1, '上陸の前日'],
        [-7, '上陸の1週間前'],
      ])
    if (key === 'lastEffective')
      return offsets([
        [-7, '今回の上陸の1週間前'],
        [-28, '今回の上陸の4週間前'],
        [-182, '今回の上陸の26週間前'],
      ])
    if (key === 'printedEnd') {
      const month = dayAfter(arrived.slice(0, 7) + '-01', 31).slice(0, 7)
      const yearEnd = arrived.slice(0, 4) + '-12-31'
      const last = dayAfter(month + '-01', -1)
      return [...new Set([arrived, last, yearEnd, Number(arrived.slice(0, 4)) + 1 + '-12-31'])]
        .slice(0, 3)
        .map((value) => ({ value, label: value }))
    }
  }
  if (f.type === 'date') return dates(key, facts, today)
  if (f.type === 'choice') {
    if (rule.id === 'jobdaily' && key === 'basis') {
      const pay = facts.monthlyWage !== undefined
      const priority = pay
        ? ['month', 'six']
        : facts.sixWages !== undefined
          ? facts.fixedWages !== undefined
            ? ['mixed', 'time', 'short']
            : facts.basisDays !== undefined
              ? ['time', 'mixed', 'short']
              : ['six', 'time', 'mixed', 'short']
          : []
      const labels: Record<string, string> = pay
        ? { month: 'はい、6か月とも同じ月給', six: '月によって違うので合計額を使う' }
        : {}
      return [...new Set([...priority, ...Object.keys(f.choices)])].map((value) => ({
        value,
        label: labels[value] ?? f.choices[value],
      }))
    }
    const keys =
      key === 'district' && rule.id === 'garagearea'
        ? ['ward', 'town', 'unknown']
        : key === 'swapIssuer'
          ? ['tw', 'kr', 'de', 'hi', 'in', 'other', 'unknown']
          : key === 'prefecture'
            ? ['東京都', '神奈川県', '大阪府', '愛知県', '福岡県']
            : Object.keys(f.choices)
    return keys
      .filter((v) => Object.hasOwn(f.choices, v))
      .map((value) => ({ value, label: f.choices[value] }))
  }
  return [...new Set(examples(rule, key, facts))]
    .filter((value) => !fieldError(f, value))
    .map((value) => ({
      value,
      label:
        rule.id === 'idpphoto'
          ? value + 'mm'
          : f.unit === '%'
            ? value + '%'
            : f.unit === 'km/h'
              ? '時速' + value + 'km'
              : f.unit === 'W'
                ? value + 'W'
                : rule.id === 'cyclefit' || rule.id === 'smallmotor'
                  ? value + 'cm'
                  : rule.id === 'break' && key === 'rest'
                    ? value + '分'
                    : formatValue(f, value),
    }))
}
