import { example as e } from './types.ts'
import { expenseSources as s } from '../rules/health-expenses.ts'

const annual = 'medcost',
  net = 'mednet',
  otc = 'medotc',
  file = 'medfile',
  visit = 'medvisit',
  item = 'meditem',
  notice = 'mednotice'
const yes = { covers: 1 },
  no = { covers: 0 }
const standard = { applicability: 'standard' }
const check = { applicability: 'review' }
const cost = (netMedical: number, incomeTotal = 3_000_000) => ({ ...standard, netMedical, incomeTotal })
const paid = (coveredCost: number, benefit: number, unrelated: number) => ({
  ...standard,
  coveredCost,
  benefit,
  unrelated,
})
const self = (otcPaid: number) => ({ ...standard, action: 'done', otcPaid })
const taxi = { mode: 'taxi', necessity: 'patient' }
const manual = { attachNotice: 0, keepYears: 5 }
const more = (listed: number, actual: number, outsideNotice: number) => ({
  ...standard,
  listed,
  actual,
  outsideNotice,
})
export const healthExpenseExamples = [
  e(
    annual,
    'low',
    '総所得金額等120万円で負担9万円',
    'table',
    cost(90000, 1200000),
    'calculated',
    { deduction: 30000 },
    { ...s.ordinary, note: '国税庁の総所得金額等200万円未満の計算方法に、補てん後の額を仮定した。' },
  ),
  e(annual, 'usual', '対象医療費18万円、総所得金額等300万円', 'ordinary', cost(180000), 'calculated', {
    deduction: 80000,
  }),
  e(annual, 'zero', '対象額は0円', 'edge', cost(0), 'calculated', { deduction: 0 }),
  e(annual, 'five', '5％ちょうどで超過なし', 'edge', cost(70000, 1400000), 'calculated', { deduction: 0 }),
  e(annual, 'cross', '5％より1円多い', 'edge', cost(70001, 1400000), 'calculated', { deduction: 1 }),
  e(annual, 'line', '総所得金額等200万円かつ医療費10万円', 'edge', cost(100000, 2000000), 'calculated', {
    deduction: 0,
  }),
  e(annual, 'over', '総所得金額等200万円超、負担は10万円と1円', 'edge', cost(100001, 2000001), 'calculated', {
    deduction: 1,
  }),
  e(annual, 'cap', '超過分が200万円ちょうど', 'edge', cost(2100000), 'calculated', { deduction: 2000000 }),
  e(annual, 'roof', '控除額の上限を1円超える', 'edge', cost(2100001), 'calculated', { deduction: 2000000 }),
  e(annual, 'fraction', '基準と所得控除額に1円未満の端数', 'exception', cost(100000, 1999999), 'review'),
  e(annual, 'capped', '基準に端数があっても控除額は上限', 'edge', cost(2100000, 1999999), 'calculated', {
    deduction: 2000000,
  }),
  e(annual, 'check', '補てん額などが分からない', 'exception', check, 'review'),
  e(annual, 'other', '異なる年の支払額', 'exception', { ...cost(500000), ...check }, 'review'),
  e(annual, 'missing', '総所得金額等は未入力', 'invalid', { ...standard, netMedical: 230000 }, 'missing'),
  e(annual, 'invalid', '支払額が負', 'invalid', cost(-1), 'invalid'),
  e(annual, 'bad', '総所得金額等の欄に端数', 'invalid', cost(90000, 12.7), 'invalid'),

  e(
    net,
    'excess',
    '入院費12万円に給付15万円、ほかの通院費4万円',
    'table',
    paid(120000, 150000, 40000),
    'calculated',
    { offset: 120000, left: 0, netMedical: 40000 },
    { ...s.ordinary, note: '給付の余りをほかから引かない取扱いを、別の通院費と入院給付金で再構成した。' },
  ),
  e(
    net,
    'part',
    '入院費20万円に給付5万円、ほかの費用3万円',
    'ordinary',
    paid(200000, 50000, 30000),
    'calculated',
    { offset: 50000, left: 150000, netMedical: 180000 },
  ),
  e(
    net,
    'birth',
    '出産育児一時金のみを差し引く例',
    'table',
    paid(580000, 500000, 0),
    'calculated',
    { offset: 500000, left: 80000, netMedical: 80000 },
    { ...s.birth, note: '出産費用・一時金の額は仮定。休業中の出産手当金は補てんに入れない。' },
  ),
  e(net, 'equal', '入院費と入院給付金が同じ', 'edge', paid(90000, 90000, 0), 'calculated', {
    offset: 90000,
    left: 0,
    netMedical: 0,
  }),
  e(net, 'none', '給付なし、通院費のみ', 'edge', paid(0, 0, 120000), 'calculated', {
    offset: 0,
    left: 0,
    netMedical: 120000,
  }),
  e(net, 'larger', '一つの費用に給付が1円超過', 'edge', paid(48000, 48001, 2), 'calculated', {
    offset: 48000,
    left: 0,
    netMedical: 2,
  }),
  e(net, 'check', 'どの費用を補うか未確認', 'exception', check, 'review'),
  e(
    net,
    'missing',
    '別の対象費用は未回答',
    'invalid',
    { ...standard, coveredCost: 32000, benefit: 20000 },
    'missing',
  ),
  e(net, 'invalid', '給付額が負', 'invalid', paid(28000, -1, 0), 'invalid'),

  e(
    otc,
    'work',
    '申告者本人が職場の定期健康診断を受け、対象薬が年5万円',
    'table',
    self(50000),
    'calculated',
    { deduction: 38000 },
    { ...s.test, note: '対象となる取組を職場の定期健康診断とした。医薬品購入費の額は仮定。' },
  ),
  e(otc, 'same', '通常の例と同額の控除になる対象薬9万2千円', 'ordinary', self(92000), 'calculated', {
    deduction: 80000,
  }),
  e(otc, 'zero', '対象の購入費が0円', 'edge', self(0), 'calculated', { deduction: 0 }),
  e(otc, 'line', '対象薬の購入費が年12,000円', 'edge', self(12000), 'calculated', { deduction: 0 }),
  e(otc, 'plus', '対象薬の購入費が年12,001円', 'edge', self(12001), 'calculated', { deduction: 1 }),
  e(otc, 'max', '年10万円で上限', 'edge', self(100000), 'calculated', { deduction: 88000 }),
  e(otc, 'over', '対象薬の購入費が年100,001円', 'edge', self(100001), 'calculated', { deduction: 88000 }),
  e(otc, 'family', '健診を受けたのは同一生計の家族だけ', 'table', { action: 'family' }, 'unmet', no, {
    ...s.self,
    note: '本人が行った取組なしという条件で、購入費は問わない。',
  }),
  e(otc, 'none', '取組なし、薬代は分かる', 'exception', { ...self(180000), action: 'none' }, 'unmet', no),
  e(otc, 'check', '健診の要件を未確認', 'exception', { action: 'check' }, 'review'),
  e(otc, 'receipt', '対象の薬かを確認できない', 'exception', { ...self(34000), ...check }, 'review'),
  e(otc, 'missing', '対象薬の購入費は未回答', 'invalid', { ...standard, action: 'done' }, 'missing'),
  e(otc, 'invalid', '確認した購入費に負の数', 'invalid', self(-1), 'invalid'),

  e(file, 'manual', '領収書から明細書を作る', 'table', { filing: 'manual' }, 'calculated', manual, {
    ...s.form,
    note: '紙で通常の明細書を提出し、医療費通知を添付しない例。',
  }),
  e(
    file,
    'full',
    '全件が適格な通知に記載され、その通知を添付',
    'table',
    { filing: 'full' },
    'calculated',
    { attachNotice: 1, keepYears: 0 },
    { ...s.receipts, note: 'Q4の6項目を確認し、適格な通知の添付で全額をカバーすると仮定。' },
  ),
  e(file, 'part', '通知以外に自費の対象費用がある', 'ordinary', { filing: 'part' }, 'calculated', {
    attachNotice: 1,
    keepYears: 5,
  }),
  e(file, 'lack', '通知の記載不足で領収書を利用', 'edge', { filing: 'missing' }, 'calculated', manual),
  e(file, 'check', '電子申告の扱いなどは別に確認', 'exception', { filing: 'check' }, 'review'),
  e(file, 'missing', 'どの方法を使うか未回答', 'invalid', {}, 'missing'),
  e(file, 'invalid', '通知と明細の選択が不正', 'invalid', { filing: 'other' }, 'invalid'),

  e(visit, 'rail', '治療に必要な電車代', 'ordinary', { mode: 'public', necessity: 'patient' }, 'met', yes),
  e(
    visit,
    'child',
    '小さい子の通院に必要な付添人のバス代',
    'table',
    { mode: 'public', necessity: 'child' },
    'met',
    yes,
    { ...s.travel, note: '必要な付添人の交通費の例。通常必要な範囲のバス代とした。' },
  ),
  e(visit, 'car', '通院のための自家用車の駐車場代', 'table', { mode: 'car' }, 'unmet', no, {
    ...s.travel,
    note: '自家用車の駐車代を対象外とする例。',
  }),
  e(
    visit,
    'taxi',
    '公共交通が利用できず治療に必要なタクシー',
    'edge',
    { ...taxi, alternative: 'unable' },
    'met',
    yes,
  ),
  e(
    visit,
    'bus',
    '電車が使えたときのタクシー',
    'edge',
    { mode: 'taxi', alternative: 'available' },
    'unmet',
    no,
  ),
  e(visit, 'home', '出産のため実家に帰る運賃', 'table', { necessity: 'personal' }, 'unmet', no, {
    ...s.birth,
    note: '診療のための通院費とは区別する帰省の例。',
  }),
  e(visit, 'check', 'ほかの移動手段は未確認', 'exception', { ...taxi, alternative: 'check' }, 'review'),
  e(visit, 'unknown', '通院費の種類を確認中', 'exception', { mode: 'check' }, 'review'),
  e(visit, 'missing', 'タクシー利用で代替手段は未回答', 'invalid', taxi, 'missing'),
  e(
    visit,
    'invalid',
    'タクシー利用で公共交通の利用可否に不正値',
    'invalid',
    { ...taxi, alternative: 'invalid' },
    'invalid',
  ),

  e(item, 'cold', '風邪を治療するための薬', 'table', { item: 'drug', basis: 'required' }, 'met', yes, {
    ...s.cost,
    note: '風邪をひいた場合の治療用の医薬品の例。',
  }),
  e(item, 'vitamin', '健康増進目的だけのビタミン剤', 'table', { item: 'drug', basis: 'other' }, 'unmet', no, {
    ...s.cost,
    note: '病気の治療を目的としない購入の例。',
  }),
  e(item, 'child', '発育上必要な矯正', 'table', { item: 'dental', basis: 'required' }, 'met', yes, {
    ...s.travel,
    note: '成長を阻害しないため必要とされる矯正の例。',
  }),
  e(item, 'look', '美容目的だけの矯正', 'edge', { item: 'dental', basis: 'other' }, 'unmet', no),
  e(item, 'room', '本人希望だけで選んだ差額ベッド', 'table', { item: 'bed', basis: 'other' }, 'unmet', no, {
    ...s.stay,
    note: '入院費用の具体例のうち、自己都合の個室を確認。',
  }),
  e(item, 'usual', '治療のため通常必要な部屋代', 'ordinary', { item: 'bed', basis: 'required' }, 'met', yes),
  e(item, 'lunch', '病院に支払った入院中の食事代', 'table', { item: 'meal', basis: 'required' }, 'met', yes, {
    ...s.stay,
    note: '病院で支給され、入院費に含まれる食事を想定。',
  }),
  e(item, 'outside', '病院外で頼んだ出前', 'ordinary', { item: 'meal', basis: 'other' }, 'unmet', no),
  e(
    item,
    'assist',
    '必要な療養を依頼した付添人の所定料金',
    'ordinary',
    { item: 'care', basis: 'required' },
    'met',
    yes,
  ),
  e(item, 'family', '親族に支払った付添料', 'edge', { item: 'care', basis: 'other' }, 'unmet', no),
  e(item, 'check', '必要性が分からない矯正', 'exception', { item: 'dental', basis: 'check' }, 'review'),
  e(item, 'missing', '薬の目的が未回答', 'invalid', { item: 'drug' }, 'missing'),
  e(item, 'invalid', '費目に未知の値', 'invalid', { item: 'unknown', basis: 'other' }, 'invalid'),

  e(
    notice,
    'sample',
    '通知176,584円のうち年内支払153,300円、ほかに診療12,000円と交通費1,560円',
    'table',
    more(176584, 153300, 13560),
    'calculated',
    { paid: 166860 },
    {
      ...s.form,
      note: '2ページの通知欄と明細欄の記入例を使い、二つに重複がないと仮定して合計した。合計は独自の計算。',
    },
  ),
  e(notice, 'same', '通知と実費が一致、ほかの費用なし', 'ordinary', more(60000, 60000, 0), 'calculated', {
    paid: 60000,
  }),
  e(notice, 'none', '通知分が前年の支払いのみ', 'edge', more(10000, 0, 2000), 'calculated', { paid: 2000 }),
  e(notice, 'round', '領収書の実費を使用した例', 'edge', more(1288, 1290, 0), 'calculated', { paid: 1290 }),
  e(notice, 'hold', '支払った年を照会中', 'exception', check, 'review'),
  e(notice, 'missing', '通知額を入力し実費は未回答', 'invalid', { ...standard, listed: 134500 }, 'missing'),
  e(notice, 'invalid', '通知以外の支払額が負', 'invalid', more(50000, 45000, -1), 'invalid'),
]
