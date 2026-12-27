import type { ConsultExample } from './compound.ts'
import type { Journey } from './compound-journeys.ts'
import type { Scalar } from '../src/engine.ts'

// Record both explicitly supplied fields and the fields that must stay blank.
// The labelled follow-up answers are illustrative scenarios, not assumptions.
const blank: Record<string, string[]> = {
  break: ['work', 'rest', 'applicability'],
  ticketdays: ['paper', 'correction', 'hardship', 'toldOn', 'stated', 'received', 'ended'],
  ticketpay: ['kind', 'plan'],
  blueticket: ['age'],
  railstop: ['condition', 'signal'],
  sigrate: ['rateUse', 'rateScene', 'rateCar'],
  stoprate: ['rateUse', 'rateScene', 'rateCar'],
  gaprate: ['rateUse', 'rateScene', 'rateCar'],
  winkrate: ['rateUse', 'rateScene', 'rateCar'],
  walkrate: ['rateUse', 'rateCar'],
  passrate: ['rateUse', 'rateCar'],
  cutrate: ['rateUse', 'rateCar'],
  busrate: ['rateUse', 'rateCar'],
  tramrate: ['rateUse', 'rateCar'],
  giverate: ['rateUse', 'rateCar'],
  lanerate: ['rateUse', 'rateCar'],
  saferate: ['rateUse', 'rateCar'],
  sectionrate: ['rateUse', 'rateCar'],
  bandrate: ['rateUse', 'rateCar'],
  speedfine: ['paceUse', 'paceMode', 'paceOver', 'paceLimit', 'paceActual', 'paceRoad', 'paceCar'],
  highgap: ['gapSpeed', 'gapSurface', 'gapTyres'],
  siglane: ['signalLane'],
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
    id: 'fine-tax',
    title: '年収5000万円の税金と信号無視',
    question:
      '年収5000万円の場合のそれぞれの税金を知りたい。あと普通車で赤信号を無視した場合の反則金と違反点数は？',
    cases: ['salary-50m', 'sigrate-red-car'],
    expected: ['salary', 'sigrate'],
    facts: {
      gross: 50000000,
      rateCar: 'car',
      rateScene: 'red',
    },
  },
  {
    id: 'fine-together',
    title: '信号と停止を同時に違反した場合',
    question: '普通車で赤信号を無視して一時停止違反もしました。合わせて何点ですか？',
    cases: ['sigrate-hold-combined', 'stoprate-hold-combined'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      rateUse: 'combined',
    },
  },
  {
    id: 'fine-stop',
    title: '同じ普通車で二つの違反を比較',
    question: '信号無視と一時停止違反はそれぞれ普通車でいくら？別々に教えて',
    cases: ['sigrate-red-car', 'stoprate-sign-car'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-flash',
    title: '点灯・点滅と指定場所の違い',
    question: '赤信号無視と赤の点滅信号無視は何点？一時停止違反との反則金の差を比較したい',
    cases: ['sigrate-compare-car', 'stoprate-sign-car'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      'sigrate.rateScene': 'compare',
    },
  },
  {
    id: 'fine-sign',
    title: '「も調べたい」の対象',
    question: '普通車で止まれの標識を無視したら何点何円？信号無視も調べたい',
    cases: ['stoprate-sign-car', 'sigrate-flash-car'],
    expected: ['stoprate', 'sigrate'],
    facts: {
      'stoprate.rateCar': 'car',
      'stoprate.rateScene': 'sign',
    },
  },
  {
    id: 'fine-lane',
    title: '車間と進路変更',
    question: '車間距離不保持と進路変更禁止違反、普通車だと反則金はいくら？',
    cases: ['gaprate-express-car', 'lanerate-car'],
    expected: ['gaprate', 'lanerate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-speed',
    title: '超過幅と信号の色',
    question: '普通車で一般道の20キロオーバーと赤信号無視の反則金はそれぞれ？',
    cases: ['speedfine-road20', 'sigrate-red-car'],
    expected: ['speedfine', 'sigrate'],
    facts: {
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'street',
      rateCar: 'car',
      rateScene: 'red',
    },
  },
  {
    id: 'fine-bike',
    title: '自転車の信号と止まれ',
    question: '自転車で赤信号無視、止まれの標識を無視した場合の青切符はいくら？',
    cases: ['sigrate-red-bike', 'stoprate-sign-bike'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      rateCar: 'bike',
      'sigrate.rateScene': 'red',
      'stoprate.rateScene': 'sign',
    },
  },
  {
    id: 'fine-ped',
    title: '歩行者と二重追越し',
    question: '横断歩道で歩行者妨害と二重追い越しの点数は？',
    cases: ['walkrate-car', 'passrate-car'],
    expected: ['walkrate', 'passrate'],
    facts: {},
  },
  {
    id: 'fine-due',
    title: '違反と青切符の納付期限',
    question: '普通車の信号無視で払う反則金はいくら？青切符の納付期限は？',
    cases: ['sigrate-flash-car', 'ticketdays-blue'],
    expected: ['sigrate', 'ticketdays'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-time',
    title: '合図しなかった場合と合図の時期',
    question: 'ウインカーを出し忘れた違反は何点？車線変更は何秒前に出せばいいの？',
    cases: ['winkrate-omitted-moto', 'siglane-either'],
    expected: ['winkrate', 'siglane'],
    facts: {
      rateScene: 'omitted',
      signalLane: 'either',
    },
  },
  {
    id: 'fine-rail',
    title: '踏切の金額と止まる場所',
    question: '踏切で一時停止しなかったとき何点？踏切ではどこで止まる？',
    cases: ['stoprate-rail-car', 'railstop-clear'],
    expected: ['stoprate', 'railstop'],
    facts: {
      rateScene: 'rail',
    },
  },
  {
    id: 'fine-gap',
    title: '反則金は一般道路、目安は高速道路',
    question: '一般道での車間距離不保持で払う反則金は？高速道路で時速80キロの車間距離の目安も知りたい',
    cases: ['gaprate-street-car', 'highgap-dry80'],
    expected: ['gaprate', 'highgap'],
    facts: {
      rateScene: 'street',
      gapSpeed: 80,
    },
  },
  {
    id: 'fine-motor',
    title: '普通車とバイクは別の事例',
    question: '普通車の赤信号無視、バイクの一時停止違反、それぞれの点数は？',
    cases: ['sigrate-red-car', 'stoprate-sign-moto'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      'sigrate.rateScene': 'red',
      'sigrate.rateCar': 'car',
    },
  },
  {
    id: 'fine-twocars',
    title: '信号は自転車、踏切は普通車',
    question: '自転車で信号無視は何点？普通車で遮断機が下りた踏切に進入した反則金は？',
    cases: ['sigrate-red-bike', 'stoprate-gate-car'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      'sigrate.rateCar': 'bike',
      'stoprate.rateScene': 'gate',
      'stoprate.rateCar': 'car',
    },
  },
  {
    id: 'fine-reverse',
    title: '罰金の意味と税金の内訳',
    question: '信号無視だと罰金はいくら？それと年収5,000万円の税金も',
    cases: ['sigrate-flash-car', 'salary-50m'],
    expected: ['sigrate', 'salary'],
    facts: {
      gross: 50000000,
    },
  },
  {
    id: 'fine-file',
    title: '信号無視、給与と確定申告',
    question:
      '信号無視で普通車なら罰金はいくらですか？年収5000万の場合のそれぞれの税金と会社員の確定申告は？',
    cases: ['sigrate-red-car', 'salary-50m', 'payfile-fifty'],
    expected: ['sigrate', 'salary', 'payfile'],
    facts: {
      gross: 50000000,
      rateCar: 'car',
      filingPay: 50000000,
    },
  },
  {
    id: 'fine-bus',
    title: '路面電車の後方と路線バスの発進',
    question: '路面電車の後ろで一時停止しなかった場合の反則金は？路線バスの発車妨害も何点？',
    cases: ['tramrate-moto', 'busrate-moto'],
    expected: ['tramrate', 'busrate'],
    facts: {},
  },
  {
    id: 'fine-band',
    title: '通行帯と通行区分は別の行',
    question: '通行帯違反と通行区分違反の違い。普通車の反則金と違反点数をそれぞれ知りたい',
    cases: ['bandrate-car', 'sectionrate-car'],
    expected: ['bandrate', 'sectionrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-lanes',
    title: '普通車の通行と進路変更',
    question: '単独の違反1件の表で普通車の通行帯違反、通行区分違反、進路変更禁止違反の反則金は？',
    cases: ['bandrate-car', 'sectionrate-car', 'lanerate-car'],
    expected: ['bandrate', 'sectionrate', 'lanerate'],
    facts: {
      rateCar: 'car',
      rateUse: 'plain',
    },
  },
  {
    id: 'fine-four',
    title: '同時に起きた4件は合算を留保',
    question: '信号無視と一時不停止と車間距離不保持と合図不履行を同時にしたら合計何点？',
    cases: [
      'sigrate-hold-combined',
      'stoprate-hold-combined',
      'gaprate-hold-combined',
      'winkrate-hold-combined',
    ],
    expected: ['sigrate', 'stoprate', 'gaprate', 'winkrate'],
    facts: {
      rateUse: 'combined',
    },
  },
  {
    id: 'fine-part',
    title: '歩行者妨害と分割納付',
    question:
      '普通車の交通違反で青切符。横断歩行者妨害の反則金がいくらかと反則金は分割払いできるかを教えて。',
    cases: ['walkrate-car', 'ticketpay-all'],
    expected: ['walkrate', 'ticketpay'],
    facts: {
      rateCar: 'car',
      plan: 'parts',
    },
  },
  {
    id: 'fine-order',
    title: '普通車が先で自転車が後',
    question: '普通車の赤信号無視と自転車の一時停止違反はそれぞれ何円？',
    cases: ['sigrate-red-car', 'stoprate-sign-bike'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      'sigrate.rateScene': 'red',
      'sigrate.rateCar': 'car',
      'stoprate.rateCar': 'bike',
    },
  },
  {
    id: 'fine-flip',
    title: '自転車が先で普通車が後',
    question: '自転車の赤信号無視と普通車の一時停止違反は何点？',
    cases: ['sigrate-red-bike', 'stoprate-rail-car'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      'sigrate.rateScene': 'red',
      'sigrate.rateCar': 'bike',
      'stoprate.rateCar': 'car',
    },
  },
  {
    id: 'fine-mix',
    title: '速度は普通車だけの条件',
    question: '自転車で信号無視は何点？それと普通車で一般道を20キロオーバーの反則金は？',
    cases: ['sigrate-red-bike', 'speedfine-road20'],
    expected: ['sigrate', 'speedfine'],
    facts: {
      'sigrate.rateCar': 'bike',
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 20,
      paceRoad: 'street',
    },
  },
  {
    id: 'fine-sum',
    title: '速度と信号を合計しない',
    question: '普通車で信号無視と速度超過なら合計何点？',
    cases: ['sigrate-hold-combined', 'speedfine-combined'],
    expected: ['sigrate', 'speedfine'],
    facts: {
      rateUse: 'combined',
      paceUse: 'combined',
    },
  },
  {
    id: 'fine-risk',
    title: '免許停止中のケースは両方留保',
    question: '免停中に安全運転義務違反と追越し違反。反則金はそれぞれいくら？',
    cases: ['saferate-hold-licence', 'passrate-hold-licence'],
    expected: ['saferate', 'passrate'],
    facts: {
      rateUse: 'licence',
    },
  },
  {
    id: 'fine-young',
    title: '15歳の自転車に金額を提示しない',
    question: '15歳で自転車で信号無視と一時停止違反をしたら青切符はいくら？',
    cases: ['sigrate-hold-minor', 'stoprate-hold-minor'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      rateUse: 'minor',
    },
  },
  {
    id: 'fine-elder',
    title: '同乗者の年齢は引き継がない',
    question: '15歳の子どもを乗せた普通車。車線変更禁止違反と通行帯違反の違反点数は？',
    cases: ['lanerate-car', 'bandrate-car'],
    expected: ['lanerate', 'bandrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-large',
    title: '大型車と自動二輪',
    question: '大型車の歩行者妨害と自動二輪車の車間距離不保持、反則金をそれぞれ教えて',
    cases: ['walkrate-large', 'gaprate-street-moto'],
    expected: ['walkrate', 'gaprate'],
    facts: {
      'walkrate.rateCar': 'large',
      'gaprate.rateCar': 'moto',
    },
  },
  {
    id: 'fine-moped',
    title: '原付で走る道路を区別',
    question: '一般原付の高速道路での車間距離不保持と、合図不履行の点数を知りたい。',
    cases: ['gaprate-express-moped', 'winkrate-omitted-moped'],
    expected: ['gaprate', 'winkrate'],
    facts: {
      rateCar: 'moped',
      'gaprate.rateScene': 'express',
      'winkrate.rateScene': 'omitted',
    },
  },
  {
    id: 'fine-rain',
    title: '距離の目安と金額の比較',
    question:
      '高速で時速80キロの車間距離の目安は？また、一般道と高速の車間距離不保持の違反点数を比較したい。',
    cases: ['highgap-dry80', 'gaprate-compare-car'],
    expected: ['highgap', 'gaprate'],
    facts: {
      gapSpeed: 80,
      rateScene: 'compare',
    },
  },
  {
    id: 'fine-safe',
    title: '安全運転と車間',
    question: '自動二輪車で一般道の車間距離不保持と安全運転義務違反は何点ずつ？',
    cases: ['gaprate-street-moto', 'saferate-moto'],
    expected: ['gaprate', 'saferate'],
    facts: {
      rateCar: 'moto',
      rateScene: 'street',
    },
  },
  {
    id: 'fine-hand',
    title: '合図の2区分と進路変更',
    question: '普通車で合図不履行と合図制限違反の金額を比較したい。左に車線変更するとき合図は何秒前？',
    cases: ['winkrate-compare-car', 'siglane-left'],
    expected: ['winkrate', 'siglane'],
    facts: {
      rateScene: 'compare',
      rateCar: 'car',
      signalLane: 'left',
    },
  },
  {
    id: 'fine-omit',
    title: '必要な合図をしない',
    question: 'ウインカーを出さなかった場合と進路変更禁止違反、普通車の反則金をそれぞれ知りたい',
    cases: ['winkrate-omitted-car', 'lanerate-car'],
    expected: ['winkrate', 'lanerate'],
    facts: {
      rateScene: 'omitted',
      rateCar: 'car',
    },
  },
  {
    id: 'fine-wrong',
    title: '消し忘れと通行帯',
    question: '普通車でウィンカーを消し忘れたらいくらの反則金？通行帯違反の違反点数も知りたい',
    cases: ['winkrate-misused-car', 'bandrate-car'],
    expected: ['winkrate', 'bandrate'],
    facts: {
      rateScene: 'misused',
      'winkrate.rateCar': 'car',
    },
  },
  {
    id: 'fine-across',
    title: '安全運転と歩行者',
    question: '通常の1件として横断歩行者等妨害と安全運転義務違反の反則金を比較。大型車です。',
    cases: ['walkrate-large', 'saferate-large'],
    expected: ['walkrate', 'saferate'],
    facts: {
      rateCar: 'large',
      rateUse: 'plain',
    },
  },
  {
    id: 'fine-squeeze',
    title: '割込みと追越しの区別',
    question: '停止列に割り込んだときと二重追い越しでは何点？反則金を比べたい。',
    cases: ['cutrate-moto', 'passrate-moto'],
    expected: ['cutrate', 'passrate'],
    facts: {},
  },
  {
    id: 'fine-yield',
    title: '追い越す側と追いつかれた側',
    question: '追い越し違反と追い付かれた車両の義務違反では反則金と違反点数がどう違う？',
    cases: ['passrate-car', 'giverate-car'],
    expected: ['passrate', 'giverate'],
    facts: {},
  },
  {
    id: 'fine-queue',
    title: '発進妨害と割込み',
    question: '普通車でバスの発進妨害と渋滞の列に割り込んだ時の反則金を比較したい',
    cases: ['busrate-car', 'cutrate-car'],
    expected: ['busrate', 'cutrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-trolley',
    title: '市電と踏切',
    question: '路面電車後方不停止と踏切不停止の反則金をそれぞれ知りたい。',
    cases: ['tramrate-special', 'stoprate-rail-special'],
    expected: ['tramrate', 'stoprate'],
    facts: {
      rateScene: 'rail',
    },
  },
  {
    id: 'fine-gate',
    title: '遮断踏切と点滅',
    question: '自動二輪車だと遮断踏切立入りと点滅信号無視で何点ずつ？',
    cases: ['stoprate-gate-moto', 'sigrate-flash-moto'],
    expected: ['stoprate', 'sigrate'],
    facts: {
      rateCar: 'moto',
      'stoprate.rateScene': 'gate',
      'sigrate.rateScene': 'flash',
    },
  },
  {
    id: 'fine-three',
    title: '停止場所を比較。信号は点灯',
    question: '指定場所一時不停止、踏切不停止、遮断踏切立入りを比較して。赤信号無視も含めて反則金はいくら？',
    cases: ['stoprate-compare-car', 'sigrate-red-car'],
    expected: ['stoprate', 'sigrate'],
    facts: {
      'stoprate.rateScene': 'compare',
      'sigrate.rateScene': 'red',
    },
  },
  {
    id: 'fine-twoTables',
    title: '信号と踏切で別の比較',
    question:
      '普通車の信号無視の反則金を点灯信号と点滅信号で比較したい。それと指定場所一時不停止、踏切不停止、遮断踏切立入りの反則金も比較して。',
    cases: ['sigrate-compare-car', 'stoprate-compare-car'],
    expected: ['sigrate', 'stoprate'],
    facts: {
      'sigrate.rateCar': 'car',
      'sigrate.rateScene': 'compare',
      'stoprate.rateScene': 'compare',
    },
  },
  {
    id: 'fine-salary',
    title: '所得税と二輪の違反額',
    question: '年収5000万の税金の内訳は？自動二輪車の追い越し違反で反則金はいくら？',
    cases: ['salary-50m', 'passrate-moto'],
    expected: ['salary', 'passrate'],
    facts: {
      gross: 50000000,
      rateCar: 'moto',
    },
  },
  {
    id: 'fine-lost',
    title: '年収と支払いについて',
    question: '年収５０００万円の税金は？踏切で止まらなかったときの反則金はいくら？分割で納付できる？',
    cases: ['salary-50m', 'stoprate-rail-car', 'ticketpay-all'],
    expected: ['salary', 'stoprate', 'ticketpay'],
    facts: {
      gross: 50000000,
      rateScene: 'rail',
      plan: 'parts',
    },
  },
  {
    id: 'fine-worker',
    title: '休憩と一時停止の混同を避ける',
    question: '8時間1分働いて休憩45分で足りますか？止まれの標識を無視したら何点？',
    cases: ['break-overtime', 'stoprate-sign-car'],
    expected: ['break', 'stoprate'],
    facts: {
      work: 481,
      rest: 45,
      rateScene: 'sign',
    },
  },
  {
    id: 'fine-points',
    title: '年収と点数と申告',
    question:
      '普通車の交通違反で通行区分違反は何点？会社員で年収5000万の所得税と住民税、確定申告も知りたい。',
    cases: ['sectionrate-car', 'salary-50m', 'payfile-fifty'],
    expected: ['sectionrate', 'salary', 'payfile'],
    facts: {
      rateCar: 'car',
      gross: 50000000,
      filingPay: 50000000,
    },
  },
  {
    id: 'fine-divide',
    title: '違反は別。税と納付も別',
    question: '年収5000万円の税金と普通車で赤の点滅信号無視の反則金を知りたい。反則金は分割払いできますか？',
    cases: ['salary-50m', 'sigrate-flash-car', 'ticketpay-all'],
    expected: ['salary', 'sigrate', 'ticketpay'],
    facts: {
      gross: 50000000,
      rateCar: 'car',
      rateScene: 'flash',
      plan: 'parts',
    },
  },
  {
    id: 'fine-distance',
    title: '一般と高速でどちらも比較',
    question: '普通車で一般道と高速の車間距離不保持と30キロオーバーの反則金と点数をそれぞれ比較して',
    cases: ['gaprate-compare-car', 'speedfine-both30'],
    expected: ['gaprate', 'speedfine'],
    facts: {
      rateCar: 'car',
      rateScene: 'compare',
      paceCar: 'car',
      paceMode: 'over',
      paceOver: 30,
      paceRoad: 'compare',
    },
  },
  {
    id: 'fine-motorway',
    title: '知らない道路は保留',
    question: '自動車専用道路の車間距離不保持と追い越し禁止違反、普通車で払う反則金はいくらですか？',
    cases: ['gaprate-express-car', 'passrate-car'],
    expected: ['gaprate', 'passrate'],
    facts: {
      rateScene: 'express',
      rateCar: 'car',
    },
  },
  {
    id: 'fine-laneNoCar',
    title: '方向は左、車種は入力待ち',
    question: '進路変更禁止違反は何点ですか？左へ車線変更の合図は何秒前ですか？',
    cases: ['lanerate-car', 'siglane-left'],
    expected: ['lanerate', 'siglane'],
    facts: {
      signalLane: 'left',
    },
  },
  {
    id: 'fine-ticket',
    title: '分割と期限を同時に確認',
    question: '青切符を切られた。普通車の通行帯違反で何点？反則金の納付期限と分割払いは？',
    cases: ['bandrate-car', 'ticketdays-blue', 'ticketpay-all'],
    expected: ['bandrate', 'ticketdays', 'ticketpay'],
    facts: {
      rateCar: 'car',
      plan: 'parts',
    },
  },
  {
    id: 'fine-unknown',
    title: '車種と合図の区分を質問',
    question: '合図制限違反と合図不履行の反則金を比較すると、歩行者妨害は何点？',
    cases: ['winkrate-compare-moped', 'walkrate-moped'],
    expected: ['winkrate', 'walkrate'],
    facts: {
      rateScene: 'compare',
    },
  },
  {
    id: 'fine-age',
    title: '自転車の年齢と信号',
    question: '自転車で赤信号無視の反則金は？青切符は何歳から対象ですか？',
    cases: ['sigrate-red-bike', 'blueticket-sixteen'],
    expected: ['sigrate', 'blueticket'],
    facts: {
      rateCar: 'bike',
      rateScene: 'red',
    },
  },
  {
    id: 'fine-other',
    title: '特定小型は普通の原付にしない',
    question: '特定小型原付の信号無視と通行区分違反で何点？',
    cases: ['sigrate-class', 'sectionrate-class'],
    expected: ['sigrate', 'sectionrate'],
    facts: {},
  },
  {
    id: 'fine-wrongway',
    title: '車種区分を誤って追加しない',
    question: '軽自動車の通行区分違反と一時不停止の金額は？',
    cases: ['sectionrate-car', 'stoprate-gate-car'],
    expected: ['sectionrate', 'stoprate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-duty',
    title: '追い付かれたときと停留所',
    question: '追いつかれた側の義務違反と路線バスの発進妨害を比べると反則金はいくら？',
    cases: ['giverate-moped', 'busrate-moped'],
    expected: ['giverate', 'busrate'],
    facts: {},
  },
  {
    id: 'fine-both',
    title: '自動二輪と原付を分ける',
    question: '大型自動二輪車で信号無視、一般原付でウィンカーを出し忘れたら、反則金と点数は？',
    cases: ['sigrate-red-moto', 'winkrate-omitted-moped'],
    expected: ['sigrate', 'winkrate'],
    facts: {
      'sigrate.rateCar': 'moto',
      'winkrate.rateCar': 'moped',
      'winkrate.rateScene': 'omitted',
    },
  },
  {
    id: 'fine-different',
    title: '時速は別の質問の条件',
    question: '普通車のスピード違反で制限速度50キロのところ68キロで走ったら何点？路線バスの発車妨害は何円？',
    cases: ['speedfine-pair18', 'busrate-car'],
    expected: ['speedfine', 'busrate'],
    facts: {
      paceCar: 'car',
      paceMode: 'pair',
      paceLimit: 50,
      paceActual: 68,
    },
  },
  {
    id: 'fine-third',
    title: '同じ質問に年収、信号、踏切',
    question: '年収5000万の税金をそれぞれ知りたい。自転車の赤信号無視と大型車での踏切不停止の反則金は？',
    cases: ['salary-50m', 'sigrate-red-bike', 'stoprate-rail-large'],
    expected: ['salary', 'sigrate', 'stoprate'],
    facts: {
      gross: 50000000,
      'sigrate.rateCar': 'bike',
      'sigrate.rateScene': 'red',
      'stoprate.rateCar': 'large',
      'stoprate.rateScene': 'rail',
    },
  },
  {
    id: 'fine-taxfive',
    title: '税、申告、通行帯、通行区分、納付',
    question:
      '年収5,000万円の会社員です。所得税と住民税、確定申告も教えて。普通車で通行帯違反と通行区分違反はいくらの反則金ですか？反則金は分割払いできますか？',
    cases: ['salary-50m', 'payfile-fifty', 'bandrate-car', 'sectionrate-car', 'ticketpay-all'],
    expected: ['salary', 'payfile', 'bandrate', 'sectionrate', 'ticketpay'],
    facts: {
      gross: 50000000,
      filingPay: 50000000,
      rateCar: 'car',
      plan: 'parts',
    },
  },
  {
    id: 'fine-money',
    title: '2通りの年収と点滅',
    question: '年収500万か5000万円の場合のそれぞれの税金は？普通車で赤の点滅信号を無視したら反則金は何円？',
    cases: ['salary-50m', 'sigrate-flash-car'],
    expected: ['salary', 'sigrate'],
    facts: {
      rateCar: 'car',
      rateScene: 'flash',
    },
  },
  {
    id: 'fine-skip',
    title: '一時停止の指定場所を推定しない',
    question: '「一時不停止」の反則金が知りたい。安全運転義務違反も調べたい',
    cases: ['stoprate-which', 'saferate-car'],
    expected: ['stoprate', 'saferate'],
    facts: {},
  },
  {
    id: 'fine-clarify',
    title: '事故を伴う場合は留保',
    question: '人身事故を起こしたとき信号無視と歩行者妨害でそれぞれの違反点数を教えてください',
    cases: ['sigrate-hold-injury', 'walkrate-hold-injury'],
    expected: ['sigrate', 'walkrate'],
    facts: {
      rateUse: 'injury',
    },
  },
  {
    id: 'fine-no',
    title: '交差点の交通とバス',
    question: '普通車で信号無視とバスの発進妨害ならそれぞれ何点？反則金の額だけも知りたい',
    cases: ['sigrate-red-car', 'busrate-car'],
    expected: ['sigrate', 'busrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-threeRoads',
    title: '違反名が近い3つ',
    question: '通行帯違反と通行区分違反と追越し違反の点数と反則金を普通車で比較して',
    cases: ['bandrate-car', 'sectionrate-car', 'passrate-car'],
    expected: ['bandrate', 'sectionrate', 'passrate'],
    facts: {
      rateCar: 'car',
    },
  },
  {
    id: 'fine-queueCash',
    title: '割込みと一時停止で車種が異なる',
    question: '自転車で一時停止違反、普通車で割込み違反。反則金はそれぞれ何円ですか？',
    cases: ['stoprate-sign-bike', 'cutrate-car'],
    expected: ['stoprate', 'cutrate'],
    facts: {
      'stoprate.rateCar': 'bike',
      'cutrate.rateCar': 'car',
    },
  },
  {
    id: 'fine-ticketflash',
    title: '点滅の色と納付の方法',
    question: '赤い点滅信号を無視したら何点？反則金の分割払いはできるの？',
    cases: ['sigrate-flash-car', 'ticketpay-all'],
    expected: ['sigrate', 'ticketpay'],
    facts: {
      rateScene: 'flash',
      plan: 'parts',
    },
  },
  {
    id: 'fine-triple',
    title: '自転車が先頭にある3件',
    question: '自転車で信号無視と一時停止違反と横断歩行者等妨害等の反則金はそれぞれいくら？',
    cases: ['sigrate-flash-bike', 'stoprate-sign-bike', 'walkrate-bike'],
    expected: ['sigrate', 'stoprate', 'walkrate'],
    facts: {
      rateCar: 'bike',
    },
  },
]
export const offencesExamples: ConsultExample[] = rows.map(({ question, expected, facts }) => ({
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
export const offencesJourneys: Journey[] = rows.map(({ id, question, cases }) => ({ id, question, cases }))
export const offencesTitles = Object.fromEntries(rows.map(({ id, title }) => [id, title]))
