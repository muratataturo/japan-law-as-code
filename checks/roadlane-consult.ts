import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  sigrate: ['rateUse', 'rateScene', 'rateCar'],
  busrate: ['rateUse', 'rateCar'],
  sectionrate: ['rateUse', 'rateCar'],
  bandrate: ['rateUse', 'rateCar'],
  arrowrate: ['rateUse', 'rateCar'],
  priorityrate: ['rateUse', 'rateCar'],
  towrate: ['rateUse', 'rateCar'],
  phonefine: ['mobileUse', 'mobileKind', 'mobileCar'],
  licfine: ['licenceCase', 'licenceIssue', 'licenceCar'],
  buslane: ['busSign', 'busKind', 'busReason', 'busFlow'],
  arrowlane: ['arrowSign', 'arrowVehicle', 'arrowTwo', 'arrowWhy', 'arrowMatch'],
  towlane: ['towUnit', 'trailerGross', 'towRoad', 'towCase'],
  speedfine: ['paceUse', 'paceMode', 'paceOver', 'paceLimit', 'paceActual', 'paceRoad', 'paceCar'],
  siglane: ['signalLane'],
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
    id: 'lane-trio',
    title: '年収5,000万円と交差点の車線・反則金',
    question: '年収5000万円の会社員の税金と、普通車で右折専用レーンから直進したら反則金と点数は？',
    cases: ['salary-50m', 'arrowlane-wrong', 'arrowrate-car'],
    expected: ['salary', 'arrowlane', 'arrowrate'],
    facts: {
      gross: 50000000,
      arrowSign: 'yes',
      arrowVehicle: 'motor',
      arrowMatch: 'different',
      rateCar: 'car',
    },
  },
  {
    id: 'lane-full',
    title: '3種類の通行帯違反と年収5,000万円',
    question:
      '年収5000万のそれぞれの税金と普通車の指定通行区分違反、路線バス等優先通行帯違反、牽引自動車本線車道通行帯違反の反則金と点数',
    cases: ['salary-50m', 'arrowrate-car', 'priorityrate-car', 'towrate-car'],
    expected: ['salary', 'arrowrate', 'priorityrate', 'towrate'],
    facts: {
      gross: 50000000,
      rateCar: 'car',
    },
  },
  {
    id: 'lane-priority',
    title: 'バス優先の混雑と反則金',
    question:
      '普通車でバス優先レーンに入ると渋滞で出られない。通っていい？バス優先レーン違反の反則金と点数は？',
    cases: ['buslane-blocked', 'priorityrate-car'],
    expected: ['buslane', 'priorityrate'],
    facts: {
      busKind: 'regular',
      busSign: 'priority',
      busFlow: 'blocked',
      rateCar: 'car',
    },
  },
  {
    id: 'lane-behind',
    title: '後ろからバスが近づいたら',
    question:
      '普通車でバス優先レーンを走行中、後ろから路線バスが来たらどうする？路線バス等優先通行帯違反で何点？',
    cases: ['buslane-coming', 'priorityrate-car'],
    expected: ['buslane', 'priorityrate'],
    facts: {
      busKind: 'regular',
      busSign: 'priority',
      busFlow: 'coming',
      rateCar: 'car',
    },
  },
  {
    id: 'lane-open',
    title: '優先レーンに入れる条件と信号無視',
    question: 'バス優先通行帯は普通車も使える？それと普通車の赤信号無視の反則金と点数は？',
    cases: ['buslane-clear', 'sigrate-red-car'],
    expected: ['buslane', 'sigrate'],
    facts: {
      busKind: 'regular',
      busSign: 'priority',
      rateCar: 'car',
      rateScene: 'red',
    },
  },
  {
    id: 'lane-only',
    title: 'バス専用の通常走行と違反の行',
    question: '普通車でバス専用レーンを走れる？バス専用レーンの違反で反則金はいくら？',
    cases: ['buslane-only', 'bandrate-car'],
    expected: ['buslane', 'bandrate'],
    facts: {
      busKind: 'regular',
      busSign: 'only',
      rateCar: 'car',
    },
  },
  {
    id: 'lane-sign-left',
    title: '左折に必要な場合と通常の優先違反',
    question: '左折のためにバス専用レーンに入るのはいい？それと路線バス等優先通行帯違反の反則金はいくら？',
    cases: ['buslane-left', 'priorityrate-car'],
    expected: ['buslane', 'priorityrate'],
    facts: {
      busSign: 'only',
    },
  },
  {
    id: 'lane-work',
    title: '工事のときと交差点の指定',
    question:
      '普通車でバス専用レーンを使える？工事で他に通れる場所がない。交差点の進行方向別通行区分の原則も教えて',
    cases: ['buslane-only-work', 'arrowlane-rule'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      busKind: 'regular',
      busSign: 'only',
      arrowMatch: 'rule',
    },
  },
  {
    id: 'lane-small',
    title: '小型特殊と優先通行帯の点数',
    question: '小型特殊自動車でバス優先通行帯を通れる？路線バス等優先通行帯違反は何点？',
    cases: ['buslane-small', 'priorityrate-special'],
    expected: ['buslane', 'priorityrate'],
    facts: {
      busKind: 'small',
      busSign: 'priority',
      rateCar: 'special',
    },
  },
  {
    id: 'lane-smallonly',
    title: '小型特殊と専用レーンの扱い',
    question: '小型特殊でバス専用レーンは通れる？交差点の進行方向別の通行区分にも従う？',
    cases: ['buslane-small-only', 'arrowlane-rule'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      busKind: 'small',
      busSign: 'only',
    },
  },
  {
    id: 'lane-cycle',
    title: '自転車とバス優先・進行方向別指定',
    question: '自転車はバス優先通行帯を走れる？自転車で左折専用車線を直進していい？',
    cases: ['buslane-bike', 'arrowlane-cycle'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      busKind: 'light',
      busSign: 'priority',
      arrowSign: 'yes',
      arrowVehicle: 'cycle',
    },
  },
  {
    id: 'lane-hours',
    title: '時間外の専用レーンと直進',
    question: '規制時間外のバス専用レーンは使える？普通車で直進専用レーンから直進するのはいいの？',
    cases: ['buslane-hours', 'arrowlane-align'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      busSign: 'off',
      arrowSign: 'yes',
      arrowVehicle: 'motor',
      arrowMatch: 'aligned',
    },
  },
  {
    id: 'lane-paint',
    title: '色だけでは区別できない規制',
    question: '赤いバスレーンは走れますか？交差点の車線の矢印はどういう意味？',
    cases: ['buslane-paint', 'arrowlane-unseen'],
    expected: ['buslane', 'arrowlane'],
    facts: {},
  },
  {
    id: 'lane-merge',
    title: '優先レーンの左折と合図の時期',
    question: '普通車でバス優先レーンを通れる？左に車線変更する何秒前に合図する？',
    cases: ['buslane-priority-left', 'siglane-left'],
    expected: ['buslane', 'siglane'],
    facts: {
      busSign: 'priority',
      busKind: 'regular',
      signalLane: 'left',
    },
  },
  {
    id: 'lane-bus',
    title: '停留所の発進妨害と優先通行帯',
    question: '普通車の路線バス発進妨害と路線バス等優先通行帯違反の反則金と点数を比較して',
    cases: ['busrate-car', 'priorityrate-car'],
    expected: ['busrate', 'priorityrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'lane-rate',
    title: '指定通行区分と通行区分',
    question: '普通車で指定通行区分違反と通行区分違反の反則金と点数は？',
    cases: ['arrowrate-car', 'sectionrate-car'],
    expected: ['arrowrate', 'sectionrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'lane-compare',
    title: '名前が似た通行区分・通行帯の3行',
    question: '普通車の指定通行区分違反・通行帯違反・通行区分違反の反則金と点数は？',
    cases: ['arrowrate-car', 'bandrate-car', 'sectionrate-car'],
    expected: ['arrowrate', 'bandrate', 'sectionrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'lane-large',
    title: '大型車の優先通行帯とけん引',
    question: '大型車のバス優先通行帯違反とけん引自動車本線車道通行帯違反、反則金と点数の違いは？',
    cases: ['priorityrate-large', 'towrate-large'],
    expected: ['priorityrate', 'towrate'],
    facts: {
      rateCar: 'large',
    },
  },
  {
    id: 'lane-mixed',
    title: '異なる車種と2つの違反',
    question: '普通車でバス優先レーンの違反、大型車で牽引自動車本線車道通行帯違反、何点？',
    cases: ['priorityrate-car', 'towrate-large'],
    expected: ['priorityrate', 'towrate'],
    facts: {
      'priorityrate.rateCar': 'car',
      'towrate.rateCar': 'large',
    },
  },
  {
    id: 'lane-moped',
    title: '原付の対象の行と対象外の行',
    question: '一般原付の指定通行区分違反と路線バス等優先通行帯違反で反則金は何円？',
    cases: ['arrowrate-moped', 'priorityrate-moped'],
    expected: ['arrowrate', 'priorityrate'],
    facts: {
      rateCar: 'moped',
    },
  },
  {
    id: 'lane-turn',
    title: '一般原付が二段階右折の交差点を左折',
    question:
      '一般原付で二段階右折の交差点を左折、左折専用レーンに従う必要は？一般原付の指定通行区分違反は何点？',
    cases: ['arrowlane-two', 'arrowrate-moped'],
    expected: ['arrowlane', 'arrowrate'],
    facts: {
      arrowSign: 'yes',
      arrowVehicle: 'turn',
      arrowTwo: 'yes',
      rateCar: 'moped',
    },
  },
  {
    id: 'lane-short',
    title: '一般原付が小回りの場所で曲がる',
    question: '一般原付で小回り右折の交差点の直進専用レーンから右折したら何点？',
    cases: ['arrowlane-direct', 'arrowrate-moped'],
    expected: ['arrowlane', 'arrowrate'],
    facts: {
      arrowSign: 'yes',
      arrowVehicle: 'turn',
      arrowTwo: 'no',
      arrowMatch: 'different',
      rateCar: 'moped',
    },
  },
  {
    id: 'lane-straight',
    title: '一般原付が直進するとき',
    question: '一般原付で直進専用レーンから直進していい？バス専用レーンは原付も禁止なの？',
    cases: ['arrowlane-straight', 'buslane-moped'],
    expected: ['arrowlane', 'buslane'],
    facts: {
      arrowSign: 'yes',
      arrowVehicle: 'straight',
      arrowMatch: 'aligned',
      busSign: 'only',
      busKind: 'light',
    },
  },
  {
    id: 'lane-sign-works',
    title: '避けられない工事と手に持つスマホ',
    question: '普通車で工事でやむを得ず右折専用レーンを直進していい？それと普通車のながらスマホの反則金は？',
    cases: ['arrowlane-works', 'phonefine-holding-car'],
    expected: ['arrowlane', 'phonefine'],
    facts: {
      arrowSign: 'yes',
      arrowVehicle: 'motor',
      arrowWhy: 'works',
      mobileCar: 'car',
    },
  },
  {
    id: 'lane-emergency',
    title: '緊急自動車への対応と不携帯',
    question:
      '普通車で緊急自動車に道を譲るために右折専用レーンを直進していい？免許証不携帯の反則金も知りたい',
    cases: ['arrowlane-emergency', 'licfine-forgot-car'],
    expected: ['arrowlane', 'licfine'],
    facts: {
      arrowSign: 'yes',
      arrowVehicle: 'motor',
      arrowWhy: 'emergency',
      licenceIssue: 'forgot',
    },
  },
  {
    id: 'lane-equal',
    title: '750kgちょうどの走行と免許証',
    question: '車両総重量750kgのトレーラーで高速のどの車線を走る？それと免許証不携帯の反則金はいくら？',
    cases: ['towlane-equal', 'licfine-forgot-car'],
    expected: ['towlane', 'licfine'],
    facts: {
      trailerGross: 750,
      licenceIssue: 'forgot',
    },
  },
  {
    id: 'lane-threshold',
    title: '751kgの走行と反則金',
    question:
      '車両総重量751kgのトレーラーを牽引。高速道路では左端だけ？普通車の牽引自動車本線車道通行帯違反は何点、反則金は？',
    cases: ['towlane-express', 'towrate-car'],
    expected: ['towlane', 'towrate'],
    facts: {
      trailerGross: 751,
      rateCar: 'car',
    },
  },
  {
    id: 'lane-marked',
    title: '指定のある高速自動車国道と速度超過',
    question:
      'トレーラーの車両総重量は751kg。高速自動車国道の本線車道で通行区分の指定あり、どこを走る？普通車で高速道路の20キロオーバーは何点？',
    cases: ['towlane-marked', 'speedfine-express20'],
    expected: ['towlane', 'speedfine'],
    facts: {
      trailerGross: 751,
      towRoad: 'marked',
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'express',
    },
  },
  {
    id: 'lane-road',
    title: '自動車専用道路の指定区間と優先レーン',
    question:
      'トレーラーの車両総重量は751kgで自動車専用道路の指定区間の本線車道、どの車線を走る？バス優先レーンで後ろから路線バスが来たら？',
    cases: ['towlane-dedicated', 'buslane-coming'],
    expected: ['towlane', 'buslane'],
    facts: {
      trailerGross: 751,
      towRoad: 'dedicated',
      busSign: 'priority',
      busFlow: 'coming',
    },
  },
  {
    id: 'lane-out',
    title: '指定された区間の外と信号無視',
    question:
      '車両総重量751kgのトレーラーで自動車専用道路の指定区間外、通行帯の指定は？普通車の赤信号無視はいくら？',
    cases: ['towlane-outside', 'sigrate-red-car'],
    expected: ['towlane', 'sigrate'],
    facts: {
      trailerGross: 751,
      towRoad: 'outside',
      rateCar: 'car',
      rateScene: 'red',
    },
  },
  {
    id: 'lane-slow',
    title: '最低速度に届かない車の追越しと通行帯',
    question:
      '車両総重量751kgのトレーラーをけん引中、高速で法定最低速度未満の自動車を追い越せる？牽引自動車本線車道通行帯違反の反則金は？',
    cases: ['towlane-slow', 'towrate-car'],
    expected: ['towlane', 'towrate'],
    facts: {
      trailerGross: 751,
      towCase: 'slow',
    },
  },
  {
    id: 'lane-behindcar',
    title: '遅いというだけでは決まらない',
    question: 'けん引車が高速道路で遅い車を追い越すには？普通車でバス専用レーンを走れる条件も教えて',
    cases: ['towlane-why', 'buslane-only'],
    expected: ['towlane', 'buslane'],
    facts: {
      busKind: 'regular',
      busSign: 'only',
    },
  },
  {
    id: 'lane-roadname',
    title: '高速という言葉だけで決めない',
    question: '高速でトレーラーはどこを走る？交差点で普通車は左折専用レーンから直進できる？',
    cases: ['towlane-place', 'arrowlane-wrong'],
    expected: ['towlane', 'arrowlane'],
    facts: {
      arrowSign: 'yes',
      arrowVehicle: 'motor',
      arrowMatch: 'different',
    },
  },
  {
    id: 'lane-rope',
    title: 'ロープと連結装置の違い',
    question:
      '高速道路で故障車をロープでけん引する場合はどの車線？大型車のけん引自動車本線車道通行帯違反は何点？',
    cases: ['towlane-rope', 'towrate-large'],
    expected: ['towlane', 'towrate'],
    facts: {
      towUnit: 'different',
      rateCar: 'large',
    },
  },
  {
    id: 'lane-ton',
    title: 'トン表示をkgにそろえる',
    question: '車両総重量0.75トンのトレーラーは高速のどのレーンを走る？普通車でバス専用レーンも走れる？',
    cases: ['towlane-equal', 'buslane-only'],
    expected: ['towlane', 'buslane'],
    facts: {
      trailerGross: 750,
      busKind: 'regular',
      busSign: 'only',
    },
  },
  {
    id: 'lane-blank',
    title: '空車重量と車両総重量を区別',
    question: '空車重量750kgのトレーラーは本線車道のどこを走る？指定通行区分違反で反則金は何円？',
    cases: ['towlane-express', 'arrowrate-car'],
    expected: ['towlane', 'arrowrate'],
    facts: {},
  },
  {
    id: 'lane-lead',
    title: '引く側の車の重さは使わない',
    question:
      '牽引する車の車両総重量は2000kg。トレーラーは高速道路でどの車線を走る？普通車のバス優先レーン違反は何点？',
    cases: ['towlane-express', 'priorityrate-car'],
    expected: ['towlane', 'priorityrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'lane-sign-two',
    title: '自転車と大型車で異なる通行帯',
    question: '自転車の指定通行区分違反と大型車のけん引自動車本線車道通行帯違反は何点？',
    cases: ['arrowrate-bike', 'towrate-large'],
    expected: ['arrowrate', 'towrate'],
    facts: {
      'arrowrate.rateCar': 'bike',
      'towrate.rateCar': 'large',
    },
  },
  {
    id: 'lane-joint',
    title: '同一の行為で複数の違反',
    question: '普通車で同時に指定通行区分違反とバス優先レーン違反をした。反則金と点数の合計は？',
    cases: ['arrowrate-hold-combined', 'priorityrate-hold-combined'],
    expected: ['arrowrate', 'priorityrate'],
    facts: {
      rateUse: 'combined',
    },
  },
  {
    id: 'lane-salary',
    title: '年収5,000万円とバスレーン・けん引',
    question:
      '年収5000万の税金と、普通車でバス優先レーンを走れる条件、車両総重量751kgのトレーラーで高速のどの車線を走るか教えて',
    cases: ['salary-50m', 'buslane-blocked', 'towlane-express'],
    expected: ['salary', 'buslane', 'towlane'],
    facts: {
      gross: 50000000,
      busKind: 'regular',
      busSign: 'priority',
      trailerGross: 751,
    },
  },
  {
    id: 'lane-both',
    title: 'バス優先と専用の見分け方',
    question: 'バス専用とバス優先の違いって？交差点の進行方向別通行区分の原則も教えて',
    cases: ['buslane-paint', 'arrowlane-rule'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      arrowMatch: 'rule',
    },
  },
  {
    id: 'lane-special',
    title: '指定対象のバスと指定車線の扱い',
    question:
      '指定されたバスで走行、バス優先レーンを走れる？普通車で交差点の進行方向別通行区分の原則を教えて',
    cases: ['buslane-route', 'arrowlane-rule'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      busSign: 'priority',
      busKind: 'eligible',
      arrowVehicle: 'motor',
      arrowMatch: 'rule',
    },
  },
  {
    id: 'lane-situation',
    title: '優先レーンを出られるか分からないとき',
    question: '普通車でバス優先レーンは走れる？直進専用レーンの指定がある、普通車はどう進む？',
    cases: ['buslane-traffic', 'arrowlane-doubt'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      busSign: 'priority',
      busKind: 'regular',
      arrowSign: 'yes',
      arrowVehicle: 'motor',
    },
  },
  {
    id: 'lane-sign-unknown',
    title: 'ラベルが分からない車と路面の指定',
    question: 'バス優先レーンの対象車両は？交差点の車線ごとの進行方向を守る必要がある？',
    cases: ['buslane-vehicle', 'arrowlane-unseen'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      busSign: 'priority',
    },
  },
  {
    id: 'lane-order',
    title: '表示を見落としたとき',
    question: '普通車でバス専用レーンに入れる？交差点の進行方向別通行区分を守る必要はありますか？',
    cases: ['buslane-why', 'arrowlane-doubt'],
    expected: ['buslane', 'arrowlane'],
    facts: {
      busSign: 'only',
      busKind: 'regular',
    },
  },
  {
    id: 'lane-review',
    title: '重量を聞く前に構造を確認',
    question:
      '高速道路でトレーラーは何車線を走る？一般原付で左折。進行方向別通行区分の指定あり、従う必要は？',
    cases: ['towlane-type', 'arrowlane-unclear'],
    expected: ['towlane', 'arrowlane'],
    facts: {
      arrowSign: 'yes',
      arrowVehicle: 'turn',
    },
  },
  {
    id: 'lane-no',
    title: '指定のない交差点と指定時間外',
    question: '交差点の進行方向別通行区分の指定なし、どこを走る？バス優先通行帯の指定時間外は通れる？',
    cases: ['arrowlane-none', 'buslane-hours'],
    expected: ['arrowlane', 'buslane'],
    facts: {
      arrowSign: 'no',
      busSign: 'off',
    },
  },
  {
    id: 'lane-all',
    title: 'バスレーン・交差点の車線・高速の走行位置',
    question:
      'バス優先レーンで後ろからバスが来た。どうする？交差点で普通車は右折専用レーンから直進していい？高速では車両総重量750kgのトレーラーでどの車線を走る？',
    cases: ['buslane-coming', 'arrowlane-wrong', 'towlane-equal'],
    expected: ['buslane', 'arrowlane', 'towlane'],
    facts: {
      busSign: 'priority',
      busFlow: 'coming',
      arrowVehicle: 'motor',
      arrowSign: 'yes',
      arrowMatch: 'different',
      trailerGross: 750,
    },
  },
]
export const roadlaneExamples: ConsultExample[] = rows.map(({ question, expected, facts }) => ({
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
export const roadlaneJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const roadlaneTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
