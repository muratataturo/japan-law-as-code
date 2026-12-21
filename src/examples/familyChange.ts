import { familySources as source } from '../rules/familyChange.ts'
import { example as e } from './types.ts'

const start = '2026-04-01'
const eve = '2026-03-31'
const support = { divorce: start, arrangement: 'none', care: 'standard', minors: 2 }
const unpaid = { arose: start, applicability: 'standard', beneficiaries: 2, due: 180000 }
const base = { divorce: start, applicability: 'standard' }
const earlier = { years: 2, first: '2026-04-01', end: '2028-03-31' }
const later = { years: 5, first: '2026-04-02', end: '2031-04-01' }
function dates(id: 'assetlimit' | 'splitlimit') {
  const reading = id === 'assetlimit' ? source.assets : source.pension
  return [
    e(id, 'start', '施行日に離婚・5年の原則', 'table', base, 'calculated', later, {
      ...reading,
      note: '公表された期間に基づき、施行日の翌日を起算日とする事例を作成。休日調整前。',
    }),
    e(id, 'before', '施行前日に離婚・従来の2年', 'table', { ...base, divorce: eve }, 'calculated', earlier, {
      ...reading,
      note: '改正前の離婚の例外を適用。申立日ではなく離婚日で区別。',
    }),
    e(id, 'leap', 'うるう日に離婚', 'edge', { ...base, divorce: '2024-02-29' }, 'calculated', {
      years: 2,
      first: '2024-03-01',
      end: '2026-02-28',
    }),
    e(id, 'feb', '起算日がうるう日', 'edge', { ...base, divorce: '2024-02-28' }, 'calculated', {
      years: 2,
      first: '2024-02-29',
      end: '2026-02-28',
    }),
    e(id, 'year', '大みそかに離婚', 'ordinary', { ...base, divorce: '2025-12-31' }, 'calculated', {
      years: 2,
      first: '2026-01-01',
      end: '2027-12-31',
    }),
    e(id, 'special', '特別な事情がある', 'exception', { ...base, applicability: 'review' }, 'review'),
    e(id, 'future', '基準日より後の離婚', 'exception', { ...base, divorce: '2026-12-19' }, 'review'),
    e(id, 'early', '計算対象より前の離婚', 'exception', { ...base, divorce: '2008-03-31' }, 'review'),
    e(id, 'missing', '離婚日が不明', 'invalid', { applicability: 'standard' }, 'missing'),
    e(id, 'invalid', '4月31日は存在しない', 'invalid', { ...base, divorce: '2026-04-31' }, 'invalid'),
  ]
}

export const familyChangeExamples = [
  e(
    'legalcare',
    'start',
    '施行日に離婚・2人を継続して監護',
    'table',
    support,
    'calculated',
    { monthly: 40000, covers: 1 },
    { ...source.support, note: '裁判所の説明にある子1人当たりの額から、子が2人で丸1か月分の例を構成。' },
  ),
  e('legalcare', 'one', '1人を主に監護する場合の月額', 'ordinary', { ...support, minors: 1 }, 'calculated', {
    monthly: 20000,
    covers: 1,
  }),
  e(
    'legalcare',
    'before',
    '施行前日の離婚・通常の養育費は別',
    'edge',
    { ...support, divorce: eve },
    'unmet',
    { covers: 0 },
  ),
  e('legalcare', 'settled', '離婚時に既に決めた', 'edge', { ...support, arrangement: 'already' }, 'unmet', {
    covers: 0,
  }),
  e('legalcare', 'later', '離婚後の合意あり', 'exception', { ...support, arrangement: 'review' }, 'review'),
  e('legalcare', 'refusal', '支払拒絶などの例外', 'exception', { ...support, care: 'review' }, 'review'),
  e(
    'legalcare',
    'future',
    '基準日より後の離婚',
    'exception',
    { ...support, divorce: '2026-12-19' },
    'review',
  ),
  e(
    'legalcare',
    'missing',
    '養育費の取決めが未入力',
    'invalid',
    { divorce: start, minors: 1, care: 'standard' },
    'missing',
  ),
  e('legalcare', 'invalid', '対象の子の人数が負数', 'invalid', { ...support, minors: -1 }, 'invalid'),
  e(
    'carepriority',
    'start',
    '子2人・月額18万円の取決め',
    'table',
    unpaid,
    'calculated',
    { cap: 160000, secured: 160000, covers: 1 },
    { ...source.priority, note: '裁判所が示す月額の上限と人数を使い、全額未払いの定期金1期の例を構成。' },
  ),
  e('carepriority', 'before', '施行前日に発生した分', 'edge', { ...unpaid, arose: eve }, 'unmet', {
    covers: 0,
  }),
  e('carepriority', 'under', '月額合計が上限より1円低い', 'edge', { ...unpaid, due: 159999 }, 'calculated', {
    cap: 160000,
    secured: 159999,
    covers: 1,
  }),
  e('carepriority', 'equal', '月額合計が上限と同額', 'edge', { ...unpaid, due: 160000 }, 'calculated', {
    cap: 160000,
    secured: 160000,
    covers: 1,
  }),
  e(
    'carepriority',
    'over',
    '子1人・上限より1円高い',
    'edge',
    { ...unpaid, beneficiaries: 1, due: 80001 },
    'calculated',
    { cap: 80000, secured: 80000, covers: 1 },
  ),
  e(
    'carepriority',
    'one',
    '子1人・月6万円の取決め',
    'ordinary',
    { ...unpaid, beneficiaries: 1, due: 60000 },
    'calculated',
    { cap: 80000, secured: 60000, covers: 1 },
  ),
  e(
    'carepriority',
    'future',
    '基準日より後の発生分',
    'exception',
    { ...unpaid, arose: '2026-12-19' },
    'review',
  ),
  e(
    'carepriority',
    'partial',
    '一部入金がある',
    'exception',
    { ...unpaid, applicability: 'review' },
    'review',
  ),
  e(
    'carepriority',
    'missing',
    '発生日が分からない',
    'invalid',
    { applicability: 'standard', beneficiaries: 1, due: 60000 },
    'missing',
  ),
  e('carepriority', 'invalid', '未払額が負数', 'invalid', { ...unpaid, due: -1 }, 'invalid'),
  ...dates('assetlimit'),
  ...dates('splitlimit'),
  e(
    'jointcare',
    'daily',
    '食事など重大な影響のない日常の世話',
    'table',
    { authority: 'both', act: 'daily' },
    'calculated',
    { single: 1 },
    { ...source.care, note: '日常の行為の説明を基に、別段の監護者の指定がない場面を作成。' },
  ),
  e(
    'jointcare',
    'major',
    '重大な決定で急迫の事情もない',
    'ordinary',
    { authority: 'both', act: 'major' },
    'calculated',
    { single: 0 },
  ),
  e(
    'jointcare',
    'urgent',
    '子の利益のため急迫の事情',
    'exception',
    { authority: 'both', act: 'urgent' },
    'calculated',
    { single: 1 },
  ),
  e(
    'jointcare',
    'unable',
    '他方が親権を行えない',
    'exception',
    { authority: 'both', act: 'unable' },
    'calculated',
    { single: 1 },
  ),
  e('jointcare', 'order', '監護者の指定あり', 'exception', { authority: 'review', act: 'major' }, 'review'),
  e(
    'jointcare',
    'unknown',
    '日常の行為に当たるか不明',
    'exception',
    { authority: 'both', act: 'review' },
    'review',
  ),
  e('jointcare', 'missing', '行為の内容が不明', 'invalid', { authority: 'both' }, 'missing'),
  e('jointcare', 'invalid', '未定義の事由', 'invalid', { authority: 'both', act: 'agree' }, 'invalid'),
]
