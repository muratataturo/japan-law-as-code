import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  ticketdays: ['paper', 'correction', 'hardship', 'toldOn', 'stated', 'received', 'ended'],
  ticketpay: ['kind', 'plan'],
  blueticket: ['age'],
  drivephone: ['moving', 'phoneUse'],
  sigrate: ['rateUse', 'rateScene', 'rateCar'],
  stoprate: ['rateUse', 'rateScene', 'rateCar'],
  walkrate: ['rateUse', 'rateCar'],
  pointcarry: ['creditGoal', 'creditScope', 'creditAfter', 'creditOld', 'creditBefore', 'creditNew'],
  pointdoc: ['creditRecord'],
  pointnotice: ['creditNotice', 'creditHistory', 'noticeTotal'],
  phonefine: ['mobileUse', 'mobileKind', 'mobileCar'],
  speedfine: ['paceUse', 'paceMode', 'paceOver', 'paceLimit', 'paceActual', 'paceRoad', 'paceCar'],
  payfile: ['filingPay', 'filingCase', 'filingOther', 'secondPay', 'filingCredits'],
}
type Row = {
  id: string
  title: string
  question: string
  expected: string[]
  cases: string[]
  facts: Record<string, Scalar>
}
const rows: Row[] = [
  {
    id: 'mobile-trio',
    title: '年収と車種の違う2件',
    question: '年収5000万の税金と普通車のながらスマホの反則金と自転車の信号無視の反則金は？',
    cases: ['salary-50m', 'phonefine-compare-car', 'sigrate-red-bike'],
    expected: ['salary', 'phonefine', 'sigrate'],
    facts: {
      gross: 50000000,
      mobileCar: 'car',
      rateCar: 'bike',
    },
  },
  {
    id: 'mobile-tax',
    title: '年収と自転車の違反',
    question: '会社員で年収5000万の税金と自転車のながらスマホの反則金と点数',
    cases: ['salary-50m', 'phonefine-holding-bike'],
    expected: ['salary', 'phonefine'],
    facts: {
      gross: 50000000,
      mobileCar: 'bike',
    },
  },
  {
    id: 'mobile-full',
    title: '給与・確定申告・スマホの罰則・点数の確認',
    question:
      '年収5000万円の会社員の税金と確定申告は？普通車で携帯電話使用等（保持）の反則金と点数は？自分の免許の今の累積点数を確認したい。',
    cases: ['salary-50m', 'payfile-fifty', 'phonefine-holding-car', 'pointdoc-current'],
    expected: ['salary', 'payfile', 'phonefine', 'pointdoc'],
    facts: {
      gross: 50000000,
      filingPay: 50000000,
      mobileCar: 'car',
      mobileKind: 'holding',
      creditRecord: 'current',
    },
  },
  {
    id: 'mobile-two',
    title: '手持ちと危険を比較して記録も確認',
    question: '普通車で携帯電話使用等（保持）と交通の危険の違い、罰金と点数は？過去の違反履歴を調べたい',
    cases: ['phonefine-compare-car', 'pointdoc-history'],
    expected: ['phonefine', 'pointdoc'],
    facts: {
      mobileCar: 'car',
      mobileKind: 'compare',
      creditRecord: 'history',
    },
  },
  {
    id: 'mobile-reversed',
    title: '違反のあとに給与',
    question: '大型車で携帯電話使用等（交通の危険）の基礎点数は？それと年収5000万の各税金を教えて',
    cases: ['phonefine-danger-large', 'salary-50m'],
    expected: ['phonefine', 'salary'],
    facts: {
      mobileCar: 'large',
      mobileKind: 'danger',
      gross: 50000000,
    },
  },
  {
    id: 'mobile-taxbike',
    title: '給与と一般原付の保持',
    question: '年収５０００万円のそれぞれの税金と、一般原付で携帯電話使用等（保持）違反の反則金を知りたい',
    cases: ['salary-50m', 'phonefine-holding-moped'],
    expected: ['salary', 'phonefine'],
    facts: {
      gross: 50000000,
      mobileCar: 'moped',
      mobileKind: 'holding',
    },
  },
  {
    id: 'mobile-sales',
    title: '点数の確認と罰金',
    question: '運転免許の今の累積点数の確認方法は？ながらスマホ運転の罰金はいくら？',
    cases: ['pointdoc-current', 'phonefine-compare-car'],
    expected: ['pointdoc', 'phonefine'],
    facts: {
      creditRecord: 'current',
    },
  },
  {
    id: 'mobile-period',
    title: '加算条件とスマホ',
    question: 'ながらスマホ運転の反則金と点数。免許の点数はいつ消える？',
    cases: ['phonefine-compare-moto', 'pointcarry-guide'],
    expected: ['phonefine', 'pointcarry'],
    facts: {
      creditGoal: 'guide',
    },
  },
  {
    id: 'mobile-older',
    title: '原付の点数と通知',
    question:
      '一般原付の携帯電話使用等（保持）の反則金は？前歴なしで累積4点になったら点数通知のはがきは来ますか？',
    cases: ['phonefine-holding-moped', 'pointnotice-none-4'],
    expected: ['phonefine', 'pointnotice'],
    facts: {
      mobileCar: 'moped',
      mobileKind: 'holding',
      creditNotice: 'case',
      creditHistory: 'none',
      noticeTotal: 4,
    },
  },
  {
    id: 'mobile-notice',
    title: '警告のはがきとスマホ',
    question: '累積点数通知書が届いたらどうすればいい？普通車でスマホ運転の罰則と点数は？',
    cases: ['pointnotice-letter', 'phonefine-compare-car'],
    expected: ['pointnotice', 'phonefine'],
    facts: {
      creditNotice: 'letter',
      mobileCar: 'car',
    },
  },
  {
    id: 'mobile-credit',
    title: '二輪の保持と1年',
    question: '自動二輪車で携帯電話使用等（保持）で何点？免許の点数はいつリセットされますか？',
    cases: ['phonefine-holding-moto', 'pointcarry-guide'],
    expected: ['phonefine', 'pointcarry'],
    facts: {
      mobileCar: 'moto',
      mobileKind: 'holding',
      creditGoal: 'guide',
    },
  },
  {
    id: 'mobile-payment',
    title: '普通車の携帯電話使用等と納付期限',
    question: '普通車で携帯電話使用等（保持）の反則金の支払期限と額を教えて',
    cases: ['phonefine-holding-car', 'ticketdays-blue'],
    expected: ['phonefine', 'ticketdays'],
    facts: {
      mobileCar: 'car',
      mobileKind: 'holding',
    },
  },
  {
    id: 'mobile-date',
    title: '自転車と期限',
    question: '自転車のながらスマホの反則金はいくら？青切符の納付期限はいつまでですか？',
    cases: ['phonefine-holding-bike', 'ticketdays-blue'],
    expected: ['phonefine', 'ticketdays'],
    facts: {
      mobileCar: 'bike',
    },
  },
  {
    id: 'mobile-split',
    title: '普通車の保持と分割',
    question: '普通車の携帯電話使用等（保持）の反則金はいくら？青切符の反則金は分割払いできますか？',
    cases: ['phonefine-holding-car', 'ticketpay-all'],
    expected: ['phonefine', 'ticketpay'],
    facts: {
      mobileCar: 'car',
      mobileKind: 'holding',
      plan: 'parts',
    },
  },
  {
    id: 'mobile-parts',
    title: '青切符と大型車',
    question: '反則金を分割払いできますか？それと大型車のながらスマホの罰金と基礎点数が知りたい',
    cases: ['ticketpay-all', 'phonefine-compare-large'],
    expected: ['ticketpay', 'phonefine'],
    facts: {
      plan: 'parts',
      mobileCar: 'large',
    },
  },
  {
    id: 'mobile-vans',
    title: '信号は普通車',
    question: '自転車でながらスマホの反則金。信号無視の点数は普通車で知りたい',
    cases: ['phonefine-compare-bike', 'sigrate-red-car'],
    expected: ['phonefine', 'sigrate'],
    facts: {
      mobileCar: 'bike',
      rateCar: 'car',
    },
  },
  {
    id: 'mobile-red',
    title: '信号は自転車',
    question: '自転車で赤信号無視は何点？普通車で携帯電話使用等（保持）の反則金は？',
    cases: ['sigrate-red-bike', 'phonefine-holding-car'],
    expected: ['sigrate', 'phonefine'],
    facts: {
      mobileCar: 'car',
      mobileKind: 'holding',
      rateCar: 'bike',
      rateScene: 'red',
    },
  },
  {
    id: 'mobile-twofees',
    title: '同じ車種で違う行為',
    question: '普通車でながらスマホの反則金と一般道20キロオーバーの反則金は？',
    cases: ['phonefine-compare-car', 'speedfine-road20'],
    expected: ['phonefine', 'speedfine'],
    facts: {
      mobileCar: 'car',
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'street',
    },
  },
  {
    id: 'mobile-roads',
    title: '速度と端末は車種も別',
    question: '普通車で一般道を20キロ超過した場合は何点？自転車でながらスマホの反則金はいくら？',
    cases: ['speedfine-road20', 'phonefine-holding-bike'],
    expected: ['speedfine', 'phonefine'],
    facts: {
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'street',
      mobileCar: 'bike',
    },
  },
  {
    id: 'mobile-mix',
    title: '速度と自転車の処分',
    question: '自転車で携帯電話使用等（交通の危険）の罰則は？普通車で一般道を20キロオーバーしたら何点？',
    cases: ['phonefine-danger-bike', 'speedfine-road20'],
    expected: ['phonefine', 'speedfine'],
    facts: {
      mobileCar: 'bike',
      mobileKind: 'danger',
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'street',
    },
  },
  {
    id: 'mobile-stop',
    title: '指定場所での一時停止と携帯電話',
    question: '普通車で一時停止違反の反則金と、一般原付で携帯電話使用等（保持）の反則金は？',
    cases: ['stoprate-sign-car', 'phonefine-holding-moped'],
    expected: ['stoprate', 'phonefine'],
    facts: {
      rateCar: 'car',
      mobileCar: 'moped',
      mobileKind: 'holding',
    },
  },
  {
    id: 'mobile-special',
    title: '小型特殊と普通車',
    question: '小型特殊車で携帯電話使用等（保持）は何点？普通車で横断歩行者妨害は何円？',
    cases: ['phonefine-holding-special', 'walkrate-car'],
    expected: ['phonefine', 'walkrate'],
    facts: {
      mobileCar: 'special',
      mobileKind: 'holding',
      rateCar: 'car',
    },
  },
  {
    id: 'mobile-cross',
    title: '小型特殊と大型車',
    question: '大型車で歩行者妨害の反則金はいくら？小型特殊車で携帯電話使用等（交通の危険）の点数は？',
    cases: ['walkrate-large', 'phonefine-danger-special'],
    expected: ['walkrate', 'phonefine'],
    facts: {
      rateCar: 'large',
      mobileCar: 'special',
      mobileKind: 'danger',
    },
  },
  {
    id: 'mobile-joint',
    title: '同時の違反で単純合算しない',
    question: '普通車で信号無視とながらスマホ運転を同時にしたら合計何点？',
    cases: ['sigrate-hold-combined', 'phonefine-combined'],
    expected: ['sigrate', 'phonefine'],
    facts: {
      rateUse: 'combined',
      mobileUse: 'combined',
    },
  },
  {
    id: 'mobile-speed',
    title: '同時の速度違反',
    question: '普通車でながらスマホと速度超過なら合計何点？',
    cases: ['phonefine-combined', 'speedfine-combined'],
    expected: ['phonefine', 'speedfine'],
    facts: {
      mobileUse: 'combined',
      paceUse: 'combined',
    },
  },
  {
    id: 'mobile-minor',
    title: '15歳と青切符',
    question: '15歳の自転車のながらスマホの反則金はいくら？自転車の青切符は何歳からですか？',
    cases: ['phonefine-minor', 'blueticket-fifteen'],
    expected: ['phonefine', 'blueticket'],
    facts: {
      mobileUse: 'minor',
      age: 15,
    },
  },
  {
    id: 'mobile-cycle',
    title: '禁止と金額',
    question: '自転車のながらスマホって違反ですか？反則金と点数は？',
    cases: ['drivephone-gaze', 'phonefine-compare-bike'],
    expected: ['drivephone', 'phonefine'],
    facts: {
      mobileCar: 'bike',
    },
  },
  {
    id: 'mobile-duty',
    title: '画面を見たときの義務と罰則',
    question: '自転車でスマホの画面を見たら違反ですか？反則金と点数も教えて',
    cases: ['phonefine-compare-bike', 'drivephone-short'],
    expected: ['phonefine', 'drivephone'],
    facts: {
      mobileCar: 'bike',
    },
  },
  {
    id: 'mobile-fixed',
    title: '固定画面の注視',
    question: '自転車で固定したスマホの画面を注視したら違反ですか？反則金は？',
    cases: ['drivephone-gaze', 'phonefine-fixed'],
    expected: ['drivephone', 'phonefine'],
    facts: {
      phoneUse: 'screen',
      mobileCar: 'bike',
    },
  },
  {
    id: 'mobile-still',
    title: '信号待ちの条件',
    question: '信号待ちでスマホを見たら反則金はいくら？',
    cases: ['phonefine-unknown', 'drivephone-full-stop'],
    expected: ['phonefine', 'drivephone'],
    facts: {},
  },
  {
    id: 'mobile-carry',
    title: '所持だけと違反名',
    question: 'ながらスマホで罰金は？スマホを手に持っただけです',
    cases: ['phonefine-unknown', 'drivephone-carry'],
    expected: ['phonefine', 'drivephone'],
    facts: {},
  },
  {
    id: 'mobile-safety',
    title: '一般原付と年収',
    question: '年収5000万の税金と、一般原付のながらスマホの罰則、点数が加算されなくなる条件が知りたい',
    cases: ['salary-50m', 'phonefine-compare-moped', 'pointcarry-guide'],
    expected: ['salary', 'phonefine', 'pointcarry'],
    facts: {
      gross: 50000000,
      mobileCar: 'moped',
      creditGoal: 'guide',
    },
  },
  {
    id: 'mobile-call',
    title: '通話の禁止と別件の基礎点数',
    question: '自動車を運転中にスマホで手持ち通話は違反ですか？携帯電話使用等（保持）の反則金と点数は？',
    cases: ['drivephone-call', 'phonefine-holding-car'],
    expected: ['drivephone', 'phonefine'],
    facts: {
      phoneUse: 'call',
      mobileKind: 'holding',
    },
  },
  {
    id: 'mobile-exception',
    title: '事故時の個別確認と証明',
    question:
      '大型車で携帯電話使用等（交通の危険）で事故を起こした、反則金はいくら？今の累積点数の確認方法も教えて',
    cases: ['phonefine-injury', 'pointdoc-current'],
    expected: ['phonefine', 'pointdoc'],
    facts: {
      mobileUse: 'injury',
      creditRecord: 'current',
    },
  },
  {
    id: 'mobile-taxdue',
    title: '年収と反則金と分割払い',
    question: '年収5000万円の税金と、普通車の携帯電話使用等（保持）の反則金はいくら？分割払いできますか？',
    cases: ['salary-50m', 'phonefine-holding-car', 'ticketpay-all'],
    expected: ['salary', 'phonefine', 'ticketpay'],
    facts: {
      gross: 50000000,
      mobileCar: 'car',
      mobileKind: 'holding',
      plan: 'parts',
    },
  },
  {
    id: 'mobile-driver',
    title: '車種がまだ分からない',
    question: '携帯電話使用等（保持）違反の罰金の上限は？運転免許の違反歴を調べたい',
    cases: ['phonefine-holding-moto', 'pointdoc-history'],
    expected: ['phonefine', 'pointdoc'],
    facts: {
      mobileKind: 'holding',
      creditRecord: 'history',
    },
  },
]
export const mobileExamples: ConsultExample[] = rows.map(({ question, expected, facts }) => ({
  question,
  expected,
  ...(expected.includes('salary') ? { gross: typeof facts.gross === 'number' ? facts.gross : null } : {}),
  fields: Object.fromEntries(
    expected
      .filter((k) => Object.hasOwn(blank, k))
      .map((k) => [
        k,
        Object.fromEntries(blank[k].map((field) => [field, facts[k + '.' + field] ?? facts[field] ?? null])),
      ]),
  ),
}))
export const mobileJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const mobileTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
