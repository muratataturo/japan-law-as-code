import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  ticketdays: ['paper', 'correction', 'hardship', 'toldOn', 'stated', 'received', 'ended'],
  ticketpay: ['kind', 'plan'],
  liccarry: ['vehicle', 'carried'],
  licreissue: ['form', 'reason'],
  sigrate: ['rateUse', 'rateScene', 'rateCar'],
  stoprate: ['rateUse', 'rateScene', 'rateCar'],
  pointcarry: ['creditGoal', 'creditScope', 'creditAfter', 'creditOld', 'creditBefore', 'creditNew'],
  pointdoc: ['creditRecord'],
  pointnotice: ['creditNotice', 'creditHistory', 'noticeTotal'],
  phonefine: ['mobileUse', 'mobileKind', 'mobileCar'],
  licfine: ['licenceCase', 'licenceIssue', 'licenceCar'],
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
    id: 'permit-trio',
    title: '年収5,000万円と普通車の不携帯・自転車の信号無視',
    question: '年収5000万の税金と普通車の免許証不携帯の反則金と自転車の信号無視の反則金は？',
    cases: ['salary-50m', 'licfine-forgot-car', 'sigrate-red-bike'],
    expected: ['salary', 'licfine', 'sigrate'],
    facts: {
      gross: 50000000,
      licenceCar: 'car',
      licenceIssue: 'forgot',
      rateCar: 'bike',
    },
  },
  {
    id: 'permit-tax',
    title: '給与と無免許運転の刑',
    question: '年収5000万円の税金と無免許運転の罰則',
    cases: ['salary-50m', 'licfine-absent-car'],
    expected: ['salary', 'licfine'],
    facts: {
      gross: 50000000,
      licenceIssue: 'absent',
    },
  },
  {
    id: 'permit-salary',
    title: '免許の条件と給与',
    question: '大型車の免許条件違反の反則金と年収5000万円の税金も知りたい',
    cases: ['licfine-condition-large', 'salary-50m'],
    expected: ['licfine', 'salary'],
    facts: {
      licenceCar: 'large',
      licenceIssue: 'condition',
      gross: 50000000,
    },
  },
  {
    id: 'permit-full',
    title: '給与・確定申告・免許の罰則・点数の証明',
    question:
      '年収5000万円の会社員の税金と確定申告は？普通車で免許証不携帯と無免許運転の罰則はどう違う？自分の免許の今の累積点数を確認したい。',
    cases: ['salary-50m', 'payfile-fifty', 'licfine-compare-car', 'pointdoc-current'],
    expected: ['salary', 'payfile', 'licfine', 'pointdoc'],
    facts: {
      gross: 50000000,
      filingPay: 50000000,
      licenceCar: 'car',
      licenceIssue: 'compare',
      creditRecord: 'current',
    },
  },
  {
    id: 'permit-carrier',
    title: '現物の携帯と点数',
    question: '免許証の携帯義務と不携帯の違反点数を教えて',
    cases: ['liccarry-home', 'licfine-forgot-car'],
    expected: ['liccarry', 'licfine'],
    facts: {
      licenceIssue: 'forgot',
    },
  },
  {
    id: 'permit-forgot',
    title: '免許証を置き忘れたときと無免許の区別',
    question: '免許証を家に忘れたら無免許になる？運転していい？',
    cases: ['licfine-compare-car', 'liccarry-home'],
    expected: ['licfine', 'liccarry'],
    facts: {
      licenceIssue: 'compare',
      carried: 'none',
    },
  },
  {
    id: 'permit-copy',
    title: '写真だけの携帯と不携帯の罰則',
    question: '普通車の運転で免許証はスマホの写真で代用できる？免許証不携帯の罰金と点数も教えて',
    cases: ['liccarry-copy', 'licfine-forgot-car'],
    expected: ['liccarry', 'licfine'],
    facts: {
      licenceIssue: 'forgot',
      vehicle: 'auto',
    },
  },
  {
    id: 'permit-card',
    title: 'マイナ免許証の携帯と不携帯',
    question:
      'マイナ免許証と従来の免許証の2枚持ちで両方の携帯が必要ですか？普通車の免許証不携帯の反則金はいくら？',
    cases: ['liccarry-card', 'licfine-forgot-car'],
    expected: ['liccarry', 'licfine'],
    facts: {
      licenceIssue: 'forgot',
      licenceCar: 'car',
    },
  },
  {
    id: 'permit-newcard',
    title: '再交付と免許証不携帯',
    question: '免許証をなくした。再交付の条件と不携帯の罰則を知りたい',
    cases: ['licreissue-lost', 'licfine-forgot-car'],
    expected: ['licreissue', 'licfine'],
    facts: {
      licenceIssue: 'forgot',
      reason: 'lost',
    },
  },
  {
    id: 'permit-history',
    title: '条件違反と証明書',
    question: '免許条件違反の反則金は？違反歴を証明する書類は？',
    cases: ['licfine-condition-moto', 'pointdoc-history'],
    expected: ['licfine', 'pointdoc'],
    facts: {
      licenceIssue: 'condition',
      creditRecord: 'history',
    },
  },
  {
    id: 'permit-current',
    title: '照会と無免許運転',
    question: '今の累積点数を調べたい。無免許運転は何点？',
    cases: ['pointdoc-current', 'licfine-absent-car'],
    expected: ['pointdoc', 'licfine'],
    facts: {
      creditRecord: 'current',
      licenceIssue: 'absent',
    },
  },
  {
    id: 'permit-guide',
    title: '免許条件違反と点数の期間',
    question: '自動二輪車の免許条件違反の反則金と点数は？免許の違反点数はいつ消えますか？',
    cases: ['licfine-condition-moto', 'pointcarry-guide'],
    expected: ['licfine', 'pointcarry'],
    facts: {
      licenceIssue: 'condition',
      licenceCar: 'moto',
      creditGoal: 'guide',
    },
  },
  {
    id: 'permit-letter',
    title: '一般原付の不携帯と点数の通知',
    question: '一般原付の免許証不携帯の反則金は？前歴なしで累積4点になったら点数通知のはがきは来ますか？',
    cases: ['licfine-forgot-moped', 'pointnotice-none-4'],
    expected: ['licfine', 'pointnotice'],
    facts: {
      licenceCar: 'moped',
      licenceIssue: 'forgot',
      creditNotice: 'case',
      creditHistory: 'none',
      noticeTotal: 4,
    },
  },
  {
    id: 'permit-notice',
    title: '通知書と条件違反',
    question: '累積点数通知書が届いたらどうすればいい？普通車で免許条件違反の罰則と点数は？',
    cases: ['pointnotice-letter', 'licfine-condition-car'],
    expected: ['pointnotice', 'licfine'],
    facts: {
      creditNotice: 'letter',
      licenceIssue: 'condition',
      licenceCar: 'car',
    },
  },
  {
    id: 'permit-both',
    title: '免許区分の比較と点数',
    question: '小型特殊車の免許条件違反と無免許運転は何点？免許の違反点数はいつ消える？',
    cases: ['licfine-compare-special', 'pointcarry-guide'],
    expected: ['licfine', 'pointcarry'],
    facts: {
      licenceIssue: 'compare',
      licenceCar: 'special',
      creditGoal: 'guide',
    },
  },
  {
    id: 'permit-days',
    title: '免許証不携帯の額・期限',
    question: '普通車の免許証不携帯の反則金の支払期限と額を教えて',
    cases: ['licfine-forgot-car', 'ticketdays-blue'],
    expected: ['licfine', 'ticketdays'],
    facts: {
      licenceCar: 'car',
      licenceIssue: 'forgot',
    },
  },
  {
    id: 'permit-pay',
    title: '不携帯と支払方法',
    question: '普通車の免許証不携帯の反則金はいくら？青切符の反則金は分割払いできますか？',
    cases: ['licfine-forgot-car', 'ticketpay-all'],
    expected: ['licfine', 'ticketpay'],
    facts: {
      licenceCar: 'car',
      licenceIssue: 'forgot',
      plan: 'parts',
    },
  },
  {
    id: 'permit-parts',
    title: '納付と二輪の条件違反',
    question: '青切符の反則金は分割払いできますか？自動二輪の免許条件違反の反則金と点数を教えて',
    cases: ['ticketpay-all', 'licfine-condition-moto'],
    expected: ['ticketpay', 'licfine'],
    facts: {
      plan: 'parts',
      licenceCar: 'moto',
      licenceIssue: 'condition',
    },
  },
  {
    id: 'permit-signal',
    title: '大型車の条件違反と普通車の赤信号',
    question: '大型車の免許条件違反の反則金と普通車の赤信号無視の点数は？',
    cases: ['licfine-condition-large', 'sigrate-red-car'],
    expected: ['licfine', 'sigrate'],
    facts: {
      licenceIssue: 'condition',
      licenceCar: 'large',
      rateCar: 'car',
      rateScene: 'red',
    },
  },
  {
    id: 'permit-joint',
    title: '同じときの違反を加算しない',
    question: '普通車で無免許運転と信号無視を同時にした場合の反則金と点数は？',
    cases: ['licfine-combined', 'sigrate-hold-combined'],
    expected: ['licfine', 'sigrate'],
    facts: {
      licenceCase: 'combined',
      rateUse: 'combined',
    },
  },
  {
    id: 'permit-two',
    title: '無免許運転とスマホを別々に確認',
    question: '大型車の無免許運転と普通車のながらスマホの反則金と点数は？',
    cases: ['licfine-absent-large', 'phonefine-compare-car'],
    expected: ['licfine', 'phonefine'],
    facts: {
      licenceIssue: 'absent',
      licenceCar: 'large',
      mobileCar: 'car',
    },
  },
  {
    id: 'permit-phone',
    title: 'スマホの保持と免許条件違反',
    question: '普通車の携帯電話使用等（保持）の反則金と一般原付の免許条件違反の反則金は？',
    cases: ['phonefine-holding-car', 'licfine-condition-moped'],
    expected: ['phonefine', 'licfine'],
    facts: {
      mobileCar: 'car',
      mobileKind: 'holding',
      licenceIssue: 'condition',
      licenceCar: 'moped',
    },
  },
  {
    id: 'permit-risk',
    title: '交通の危険と不携帯',
    question: '普通車の携帯電話使用等（交通の危険）の点数と小型特殊車の免許証不携帯の罰金は？',
    cases: ['phonefine-danger-car', 'licfine-forgot-special'],
    expected: ['phonefine', 'licfine'],
    facts: {
      mobileCar: 'car',
      mobileKind: 'danger',
      licenceCar: 'special',
      licenceIssue: 'forgot',
    },
  },
  {
    id: 'permit-speed',
    title: '速度超過の区分と免許の条件',
    question: '普通車で一般道20キロオーバーの反則金と自動二輪車の免許条件違反の反則金は？',
    cases: ['speedfine-road20', 'licfine-condition-moto'],
    expected: ['speedfine', 'licfine'],
    facts: {
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'street',
      licenceCar: 'moto',
      licenceIssue: 'condition',
    },
  },
  {
    id: 'permit-speed2',
    title: '不携帯と速度超過',
    question: '免許証不携帯の反則金は？普通車で一般道20キロオーバーの反則金は？',
    cases: ['licfine-forgot-moped', 'speedfine-road20'],
    expected: ['licfine', 'speedfine'],
    facts: {
      licenceIssue: 'forgot',
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'street',
    },
  },
  {
    id: 'permit-salarypay',
    title: '給与、不携帯と分割払い',
    question: '年収5000万円の税金と普通車の免許証不携帯の反則金はいくら？青切符の反則金は分割払いできる？',
    cases: ['salary-50m', 'licfine-forgot-car', 'ticketpay-all'],
    expected: ['salary', 'licfine', 'ticketpay'],
    facts: {
      gross: 50000000,
      licenceCar: 'car',
      licenceIssue: 'forgot',
      plan: 'parts',
    },
  },
  {
    id: 'permit-incident',
    title: '事故があるときと点数確認',
    question: '普通車で免許条件違反をして事故を起こした。反則金は？自分の免許の今の累積点数を確認したい。',
    cases: ['licfine-injury', 'pointdoc-current'],
    expected: ['licfine', 'pointdoc'],
    facts: {
      licenceCase: 'injury',
      creditRecord: 'current',
    },
  },
  {
    id: 'permit-drink',
    title: '飲酒を伴う事例と現時点の証明',
    question: '酒気帯び運転で免許証不携帯の罰則は？現在の累積点数を知りたい',
    cases: ['licfine-drink', 'pointdoc-current'],
    expected: ['licfine', 'pointdoc'],
    facts: {
      licenceCase: 'drink',
      creditRecord: 'current',
    },
  },
  {
    id: 'permit-ambiguous',
    title: '区分を決めずに証明書も調べる',
    question: '免許証を持たずに運転したら罰金いくら？免許の今の点数も確認したい。',
    cases: ['licfine-unknown', 'pointdoc-current'],
    expected: ['licfine', 'pointdoc'],
    facts: {
      creditRecord: 'current',
    },
  },
  {
    id: 'permit-rev',
    title: '免許停止中と確認方法',
    question: '免停中に普通車を運転したら無免許運転になりますか？今の累積点数も確認したい。',
    cases: ['licfine-compare-car', 'pointdoc-current'],
    expected: ['licfine', 'pointdoc'],
    facts: {
      licenceCar: 'car',
      licenceIssue: 'compare',
      creditRecord: 'current',
    },
  },
  {
    id: 'permit-photo',
    title: '画像しか持っていないときの扱い',
    question: '普通車の運転で免許証はスマホの写真しかない。これで代用できる？免許証不携帯の罰則は？',
    cases: ['liccarry-copy', 'licfine-forgot-car'],
    expected: ['liccarry', 'licfine'],
    facts: {
      vehicle: 'auto',
      carried: 'image',
      licenceIssue: 'forgot',
    },
  },
  {
    id: 'permit-each',
    title: '普通車の無免許と一般原付の赤信号',
    question: '普通車の無免許運転は何点？一般原付で赤信号無視の反則金は？',
    cases: ['licfine-absent-car', 'sigrate-red-moped'],
    expected: ['licfine', 'sigrate'],
    facts: {
      licenceIssue: 'absent',
      licenceCar: 'car',
      rateCar: 'moped',
      rateScene: 'red',
    },
  },
  {
    id: 'permit-three',
    title: '普通車で比較して今の点数を確認',
    question:
      '普通車で免許証不携帯、免許条件違反、無免許運転の点数や罰則はどう違う？今の累積点数の確認方法も知りたい',
    cases: ['licfine-compare-car', 'pointdoc-current'],
    expected: ['licfine', 'pointdoc'],
    facts: {
      licenceIssue: 'compare',
      licenceCar: 'car',
      creditRecord: 'current',
    },
  },
  {
    id: 'permit-moped',
    title: '原付の条件違反と普通車の一時停止',
    question: '一般原付の免許条件違反の反則金と普通車の指定場所一時不停止の反則金は？',
    cases: ['licfine-condition-moped', 'stoprate-sign-car'],
    expected: ['licfine', 'stoprate'],
    facts: {
      licenceIssue: 'condition',
      licenceCar: 'moped',
      rateCar: 'car',
      rateScene: 'sign',
    },
  },
]
export const permitExamples: ConsultExample[] = rows.map(({ question, expected, facts }) => ({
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
export const permitJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const permitTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
