import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  break: ['work', 'rest', 'applicability'],
  ticketpay: ['kind', 'plan'],
  licreissue: ['form', 'reason'],
  sigrate: ['rateUse', 'rateScene', 'rateCar'],
  stoprate: ['rateUse', 'rateScene', 'rateCar'],
  pointcarry: ['creditGoal', 'creditScope', 'creditAfter', 'creditOld', 'creditBefore', 'creditNew'],
  pointdoc: ['creditRecord'],
  pointnotice: ['creditNotice', 'creditHistory', 'noticeTotal'],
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
    id: 'pts-four',
    title: '年収5,000万円・信号無視の額・加算期間・照会',
    question:
      '年収5000万の税金と、普通車の信号無視の反則金と点数、いつ消えるか知りたい。今の累積点数も確認したい',
    cases: ['salary-50m', 'sigrate-red-car', 'pointcarry-guide', 'pointdoc-current'],
    expected: ['salary', 'sigrate', 'pointcarry', 'pointdoc'],
    facts: {
      gross: 50000000,
      rateCar: 'car',
      creditGoal: 'guide',
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-office',
    title: '年収と確定申告と点数のはがき',
    question: '年収5000万の会社員の税金と確定申告は？それと累積点数通知書が届きました。何をすればいい？',
    cases: ['salary-50m', 'payfile-fifty', 'pointnotice-letter'],
    expected: ['salary', 'payfile', 'pointnotice'],
    facts: {
      gross: 50000000,
      filingPay: 50000000,
      creditNotice: 'letter',
    },
  },
  {
    id: 'pts-current',
    title: '累積の条件と今の点数',
    question: '免許の違反点数の計算方法と自分の点数を調べる方法',
    cases: ['pointcarry-guide', 'pointdoc-current'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'guide',
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-both',
    title: '証明の使い分けと加算されない条件',
    question: '現在の累積点数と違反歴を調べたい。免許の減点は何年でなくなるの？',
    cases: ['pointdoc-both', 'pointcarry-guide'],
    expected: ['pointdoc', 'pointcarry'],
    facts: {
      creditRecord: 'both',
      creditGoal: 'guide',
    },
  },
  {
    id: 'pts-doc',
    title: '累積の期間と違反履歴',
    question: '違反点数の累積はいつ消える？免許の違反歴を確認したい',
    cases: ['pointcarry-guide', 'pointdoc-history'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'guide',
      creditRecord: 'history',
    },
  },
  {
    id: 'pts-history',
    title: '過去の記録と通知の意味',
    question: '運転記録証明書は何年分？累積点数通知書が届いたら何か必要？',
    cases: ['pointdoc-history', 'pointnotice-letter'],
    expected: ['pointdoc', 'pointnotice'],
    facts: {
      creditRecord: 'history',
      creditNotice: 'letter',
    },
  },
  {
    id: 'pts-both-notice',
    title: '点数・履歴と通知の有無',
    question: '累積点数等証明書と運転記録証明書の違いを教えて。前歴なしで累積4点、通知書は来る？',
    cases: ['pointdoc-both', 'pointnotice-none-4'],
    expected: ['pointdoc', 'pointnotice'],
    facts: {
      creditRecord: 'both',
      creditNotice: 'case',
      creditHistory: 'none',
      noticeTotal: 4,
    },
  },
  {
    id: 'pts-notice',
    title: 'はがきへの対応と今の記録',
    question: '累積点数通知書が来た。どうすれば？今の点数の調べ方も知りたい',
    cases: ['pointnotice-letter', 'pointdoc-current'],
    expected: ['pointnotice', 'pointdoc'],
    facts: {
      creditNotice: 'letter',
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-three',
    title: 'はがき、点数の計算、履歴確認',
    question: '累積点数通知書とは？交通違反の点数は何年でリセット？過去の違反歴を調べたい',
    cases: ['pointnotice-letter', 'pointcarry-guide', 'pointdoc-history'],
    expected: ['pointnotice', 'pointcarry', 'pointdoc'],
    facts: {
      creditNotice: 'letter',
      creditGoal: 'guide',
      creditRecord: 'history',
    },
  },
  {
    id: 'pts-year',
    title: '1年経過と点数照会',
    question: '前回の違反から1年無事故無違反なら違反点数は消える？現在の点数も確認したい',
    cases: ['pointcarry-year', 'pointdoc-current'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'prior',
      creditAfter: 'year',
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-months',
    title: '前回2点から3か月と無事故の証明',
    question:
      '交通違反が前回2点でした。その後3か月間無事故無違反です。点数はリセット？無事故無違反証明書とは何？',
    cases: ['pointcarry-quarter', 'pointdoc-clear'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'prior',
      creditOld: 2,
      creditAfter: 'middle',
      creditRecord: 'clear',
    },
  },
  {
    id: 'pts-short',
    title: '3か月未満と別の納付',
    question: '前回の違反から2か月が経過。免許の点数は加算される？反則金は分割払いできますか？',
    cases: ['pointcarry-short', 'ticketpay-all'],
    expected: ['pointcarry', 'ticketpay'],
    facts: {
      creditGoal: 'prior',
      creditAfter: 'early',
      plan: 'parts',
    },
  },
  {
    id: 'pts-prior',
    title: '過去2年の状況が欠けた場合',
    question: '前回2点の交通違反です。免許の点数はいつ消えるの？過去の違反を調べたい',
    cases: ['pointcarry-before', 'pointdoc-history'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'prior',
      creditOld: 2,
      creditRecord: 'history',
    },
  },
  {
    id: 'pts-light',
    title: '3点の前回分と点数通知',
    question:
      '交通違反が前回3点です。その後3ヶ月経過すると加算されない？前歴1回で累積3点なら点数通知書の対象？',
    cases: ['pointcarry-three', 'pointnotice-once-3'],
    expected: ['pointcarry', 'pointnotice'],
    facts: {
      creditGoal: 'prior',
      creditOld: 3,
      creditAfter: 'middle',
      creditNotice: 'case',
      creditHistory: 'once',
      noticeTotal: 3,
    },
  },
  {
    id: 'pts-over',
    title: '4点の前回分と前歴なしの通知',
    question:
      '前回の違反は4点。その後11か月間無事故無違反。点数が消える？累積点数通知書は前歴なしで累積5点なら対象ですか？',
    cases: ['pointcarry-four', 'pointnotice-none-5'],
    expected: ['pointcarry', 'pointnotice'],
    facts: {
      creditGoal: 'prior',
      creditOld: 4,
      creditAfter: 'middle',
      creditNotice: 'case',
      creditHistory: 'none',
      noticeTotal: 5,
    },
  },
  {
    id: 'pts-two',
    title: '別の日の2件と現在の照会',
    question: '免許の交通違反で前回2点、今回3点。合計何点？ 自分の累積点数を調べたい',
    cases: ['pointcarry-pair-clear', 'pointdoc-current'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'pair',
      creditOld: 2,
      creditNew: 3,
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-prior-step',
    title: '2件の合計と違反記録を照会',
    question: '前回の違反が2点、その後4か月経過。今回の違反は3点。累積何点？運転記録証明書で何が分かる？',
    cases: ['pointcarry-pair-short', 'pointdoc-history'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'pair',
      creditOld: 2,
      creditNew: 3,
      creditAfter: 'middle',
      creditRecord: 'history',
    },
  },
  {
    id: 'pts-pair-year',
    title: '1年後の違反と税金',
    question: '運転免許で前回3点。その後1年無事故無違反で今回2点。合計何点？それと年収5,000万円の税金の内訳',
    cases: ['pointcarry-pair-year', 'salary-50m'],
    expected: ['pointcarry', 'salary'],
    facts: {
      creditGoal: 'pair',
      creditOld: 3,
      creditAfter: 'year',
      creditNew: 2,
      gross: 50000000,
    },
  },
  {
    id: 'pts-no-sum',
    title: '前回と今回、別の通知は別計算',
    question: '交通違反で前回2点、今回3点。合計何点？前歴なしなら累積点数通知書の対象か？',
    cases: ['pointcarry-pair-close', 'pointnotice-none-5'],
    expected: ['pointcarry', 'pointnotice'],
    facts: {
      creditGoal: 'pair',
      creditOld: 2,
      creditNew: 3,
      creditNotice: 'case',
      creditHistory: 'none',
    },
  },
  {
    id: 'pts-heavy',
    title: '点数が4点・1点の2件と照会',
    question: '免許の点数は前回4点で今回1点です。合計何点になる？今の点数を調べたい',
    cases: ['pointcarry-pair-heavy', 'pointdoc-current'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'pair',
      creditOld: 4,
      creditNew: 1,
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-two-blank',
    title: '2件の入力を聞き返す',
    question: '運転免許の違反2件の点数を合計して試算。点数通知書の対象も確認したい',
    cases: ['pointcarry-pair-clear', 'pointnotice-once-3'],
    expected: ['pointcarry', 'pointnotice'],
    facts: {
      creditGoal: 'pair',
      creditNotice: 'case',
    },
  },
  {
    id: 'pts-fight',
    title: '免許が途中で失効した例',
    question: '免許が失効していました。点数は累積される？自分の違反歴を照会したい',
    cases: ['pointcarry-suspension', 'pointdoc-history'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'prior',
      creditScope: 'break',
      creditRecord: 'history',
    },
  },
  {
    id: 'pts-break',
    title: '前回の後に免停がある場合',
    question: '前回の交通違反で免停になった。違反点数はいつ消える？現在の点数を調べたい',
    cases: ['pointcarry-suspension', 'pointdoc-current'],
    expected: ['pointcarry', 'pointdoc'],
    facts: {
      creditGoal: 'prior',
      creditScope: 'break',
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-course',
    title: '違反者講習後の扱いと点数通知',
    question: '違反者講習を受けました。違反点数はリセット？累積点数通知書とは？',
    cases: ['pointcarry-suspension', 'pointnotice-letter'],
    expected: ['pointcarry', 'pointnotice'],
    facts: {
      creditGoal: 'prior',
      creditScope: 'break',
      creditNotice: 'letter',
    },
  },
  {
    id: 'pts-doc-quit',
    title: '返納後の記録と給与の税金',
    question: '免許は返納した。違反歴を証明したい。あと年収5000万円の税金は？',
    cases: ['pointdoc-returned', 'salary-50m'],
    expected: ['pointdoc', 'salary'],
    facts: {
      creditRecord: 'returned',
      gross: 50000000,
    },
  },
  {
    id: 'pts-reissue',
    title: '紛失した書類と違反点数',
    question: '免許証をなくしたので再交付したい。違反点数は何年でなくなる？',
    cases: ['licreissue-lost', 'pointcarry-guide'],
    expected: ['licreissue', 'pointcarry'],
    facts: {
      creditGoal: 'guide',
    },
  },
  {
    id: 'pts-money',
    title: '一時停止の点数と累積期間',
    question: '一時不停止で何点？あと違反点数が消える時期は？',
    cases: ['stoprate-sign-car', 'pointcarry-guide'],
    expected: ['stoprate', 'pointcarry'],
    facts: {
      creditGoal: 'guide',
    },
  },
  {
    id: 'pts-signal',
    title: '信号無視の反則金と加算の条件',
    question: '普通車で赤信号無視、反則金はいくら？違反点数の計算方法は？',
    cases: ['sigrate-red-car', 'pointcarry-guide'],
    expected: ['sigrate', 'pointcarry'],
    facts: {
      rateCar: 'car',
      rateScene: 'red',
      creditGoal: 'guide',
    },
  },
  {
    id: 'pts-local',
    title: '一般道の超過と現在の点数',
    question: '普通車で一般道を20キロオーバー、反則金と基礎点数は？それと自分の免許の点数を調べたい',
    cases: ['speedfine-road20', 'pointdoc-current'],
    expected: ['speedfine', 'pointdoc'],
    facts: {
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'street',
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-speed',
    title: '速度超過と免許の累積点数',
    question: '普通車で一般道を30キロ超過すると反則金と点数は？何年で点数が消える？',
    cases: ['speedfine-road30', 'pointcarry-guide'],
    expected: ['speedfine', 'pointcarry'],
    facts: {
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 30,
      paceRoad: 'street',
      creditGoal: 'guide',
    },
  },
  {
    id: 'pts-pay',
    title: '分割払いと点数通知',
    question: '青切符の反則金を分割払いできる？累積点数通知書とは何ですか？',
    cases: ['ticketpay-all', 'pointnotice-letter'],
    expected: ['ticketpay', 'pointnotice'],
    facts: {
      plan: 'parts',
      creditNotice: 'letter',
    },
  },
  {
    id: 'pts-work',
    title: '労働時間と累積の原則',
    question: '実働8時間のときの休憩時間と、交通違反の点数がいつ消えるかを教えて',
    cases: ['break-eight', 'pointcarry-guide'],
    expected: ['break', 'pointcarry'],
    facts: {
      work: 480,
      creditGoal: 'guide',
    },
  },
  {
    id: 'pts-income',
    title: '税の内訳と2証明書',
    question: '年収5000万のそれぞれの税金と自分の免許の今の点数と過去の違反歴を調べる方法を知りたい',
    cases: ['salary-50m', 'pointdoc-both'],
    expected: ['salary', 'pointdoc'],
    facts: {
      gross: 50000000,
      creditRecord: 'both',
    },
  },
  {
    id: 'pts-auto',
    title: '前歴1回の対象点数と所得税',
    question: '前歴一回で累積二点なら点数通知書の対象ですか？年収5000万円の税金は？',
    cases: ['pointnotice-once-2', 'salary-50m'],
    expected: ['pointnotice', 'salary'],
    facts: {
      creditNotice: 'case',
      creditHistory: 'once',
      noticeTotal: 2,
      gross: 50000000,
    },
  },
  {
    id: 'pts-list',
    title: '前歴ごとの点数と証明書',
    question: '累積点数通知書の基準を教えて。運転記録証明書は何年分？',
    cases: ['pointnotice-list', 'pointdoc-history'],
    expected: ['pointnotice', 'pointdoc'],
    facts: {
      creditNotice: 'list',
      creditRecord: 'history',
    },
  },
  {
    id: 'pts-once',
    title: '前歴1回で4点は一覧にない',
    question:
      '累積点数通知書の対象ですか？行政処分の前歴は1回で累積4点です。運転記録証明書で確認できることは？',
    cases: ['pointnotice-once-4', 'pointdoc-history'],
    expected: ['pointnotice', 'pointdoc'],
    facts: {
      creditNotice: 'case',
      creditHistory: 'once',
      noticeTotal: 4,
      creditRecord: 'history',
    },
  },
  {
    id: 'pts-outside',
    title: '前歴2回は通知表外',
    question: '前歴2回で点数通知書の対象になりますか？今の違反点数の調べ方も知りたい',
    cases: ['pointnotice-more', 'pointdoc-current'],
    expected: ['pointnotice', 'pointdoc'],
    facts: {
      creditNotice: 'case',
      creditHistory: 'more',
      creditRecord: 'current',
    },
  },
  {
    id: 'pts-empty',
    title: '違反回数だけでは前歴にしない',
    question: '違反が1回で累積点数は4点。点数通知書は来る？現在の点数を調べたい',
    cases: ['pointnotice-none-4', 'pointdoc-current'],
    expected: ['pointnotice', 'pointdoc'],
    facts: {
      creditNotice: 'case',
      noticeTotal: 4,
      creditRecord: 'current',
    },
  },
]
export const creditsExamples: ConsultExample[] = rows.map(({ question, expected, facts }) => ({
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
export const creditsJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const creditsTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
