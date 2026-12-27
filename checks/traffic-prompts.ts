import { readRequests } from '../src/consult/plan/requests.ts'
import { articleIntent } from '../src/consult/articles.ts'
import { emergency } from '../src/consult/immediate.ts'
import { trafficLookup, type Restriction } from '../src/consult/traffic-lookup.ts'
import { initialLookup, restrictionNote, trafficRow, type TrafficRow } from '../src/traffic-record.ts'
import type { VehicleType } from '../src/traffic-grid.ts'

// Hand-labelled initial states. No lookups of schedule data are used when
// building expected money, points or abstentions.
type Expected = {
  codes: string[]
  state: TrafficRow['status']
  vehicle?: VehicleType
  yen?: number
  points?: number
}
export const groups = { many: '複合', one: '単独', ask: '聞き返し', hold: '保留', pass: '表示しない' }
type Group = keyof typeof groups
export type TrafficPrompt = {
  id: string
  group: Group
  title: string
  question: string
  why: string
  expected: Expected[]
  restriction?: Restriction | 'criminal'
  rules?: string[]
}
function fee(code: string, v: VehicleType, yen: number, points?: number): Expected {
  return { codes: [code], state: 'tariff', vehicle: v, yen, ...(points ? { points } : {}) }
}
function pending(codes: string, state: Expected['state'] = 'choice', vehicle?: VehicleType): Expected {
  return { codes: codes.split(' '), state, ...(vehicle ? { vehicle } : {}) }
}
const light = fee('f18-16', 'car', 6000, 1),
  mud = fee('f18-26', 'car', 6000)
export const trafficPrompts: TrafficPrompt[] = [
  {
    id: 'salary',
    group: 'many',
    title: '給与と違反2件',
    question: '年収5000万円の会社員の税金と、普通車の無灯火と泥はね運転の反則金と点数をそれぞれ知りたい',
    why: '給与を別に試算し、交通の欄は普通車の2件です。泥はね運転に0点を補いません。',
    rules: ['salary'],
    expected: [light, mud],
  },
  {
    id: 'separate',
    group: 'many',
    title: '普通車と自転車',
    question: '普通車の無灯火と自転車の並進禁止違反の反則金と点数',
    why: '最初に書かれた車種を自転車に引き継ぎません。自転車の違反に免許点数を付けません。',
    expected: [light, fee('f19-4', 'bike', 3000)],
  },
  {
    id: 'change',
    group: 'many',
    title: '車種が途中で変わる',
    question: '普通車の無灯火と泥はね運転、自転車の並進禁止違反でそれぞれ何点？',
    why: '初めの2件は普通車で、最後の1件だけ自転車です。個別に照合します。',
    expected: [light, mud, fee('f19-4', 'bike', 3000)],
  },
  {
    id: 'same',
    group: 'many',
    title: '同じ違反を2車種で',
    question: '普通車の無灯火と自転車の無灯火の反則金は？',
    why: '違反名が同じでも車種が異なる2件の欄を返します。',
    expected: [light, fee('f18-16', 'bike', 5000)],
  },
  {
    id: 'signal',
    group: 'many',
    title: '個別判定と原表',
    question: '信号無視の点数と、通行禁止違反の反則金はいくら？',
    why: '信号無視は既存の判定で信号の状態を確認します。追加の通行禁止違反は車種の選択を待ちます。',
    rules: ['sigrate'],
    expected: [pending('f17-2', 'vehicle')],
  },
  {
    id: 'together',
    group: 'many',
    title: 'どちらの車種も不明',
    question: '急ブレーキ禁止違反は何点、一緒に無灯火も知りたい',
    why: '二つの違反名に対応する行を検出します。車種が書かれていないため数値を仮置きしません。',
    expected: [pending('f17-5', 'vehicle'), pending('f18-16', 'vehicle')],
  },
  {
    id: 'mix',
    group: 'many',
    title: '後の条件を前に戻さない',
    question: '無灯火と普通車の泥はね運転は何点？',
    why: '無灯火についての車種は未確定です。普通車は後半にだけ使います。',
    expected: [pending('f18-16', 'vehicle'), mud],
  },
  {
    id: 'round',
    group: 'one',
    title: '環状交差点',
    question: '普通車の環状交差点安全進行義務違反の反則金と点数',
    why: '長い違反名の中の「交差点安全進行義務違反」を重ねて拾いません。',
    expected: [fee('f16-8', 'car', 9000, 2)],
  },
  {
    id: 'capacity',
    group: 'one',
    title: '定員外乗車',
    question: '大型車の定員外乗車の反則金と基礎点数は？',
    why: '大型車欄と対応する点数を読みます。',
    expected: [fee('f18-22', 'large', 7000, 1)],
  },
  {
    id: 'use',
    group: 'one',
    title: '鳴らしてしまったとき',
    question: '普通車　警音器使用制限違反　反則金',
    why: '警音器吹鳴義務違反の1点を流用しません。',
    expected: [fee('f20-1', 'car', 3000)],
  },
  {
    id: 'duty',
    group: 'one',
    title: '鳴らす義務のあるとき',
    question: '普通車で警音器吹鳴義務違反は何点？',
    why: '警音器を使った違反と違う行です。',
    expected: [fee('f18-20', 'car', 6000, 1)],
  },
  {
    id: 'sixteen',
    group: 'one',
    title: '16歳の自転車',
    question: '16歳の自転車の無灯火はいくら？',
    why: '反則制度の年齢条件を満たす例です。免許の点数は付けません。',
    expected: [fee('f18-16', 'bike', 5000)],
  },
  {
    id: 'brake',
    group: 'one',
    title: '自転車のブレーキ',
    question: '自転車で自転車制動装置不良。反則金はいくら？',
    why: '車両を自転車と明示しており、自動車等の整備不良の行は使いません。',
    expected: [fee('f18-25', 'bike', 5000)],
  },
  {
    id: 'horn',
    group: 'ask',
    title: 'クラクションの使い方',
    question: 'クラクションの反則金と点数は？',
    why: '鳴らさなかったのか、鳴らしてしまったのかで行が違います。選択後に車種を聞きます。',
    expected: [pending('f18-20 f20-1')],
  },
  {
    id: 'mark',
    group: 'ask',
    title: '初心者マークと幅寄せ',
    question: '初心者マークの車に幅寄せしたら何点？',
    why: '標識を表示する義務と、表示している車を保護する義務の違いが分かる説明を付けます。',
    expected: [pending('f18-32 f19-14')],
  },
  {
    id: 'light',
    group: 'ask',
    title: 'ライトのつけ忘れ',
    question: '自転車でライトをつけ忘れた。青切符はいくら？',
    why: '無灯火の行を見るかを先に尋ねます。時間や状況を推定して違反の成立を決めません。',
    expected: [pending('f18-16', 'choice', 'bike')],
  },
  {
    id: 'seat',
    group: 'ask',
    title: 'シートベルトと座席',
    question: '座席ベルト装着義務違反の点数は？',
    why: '座席を確認し、後部座席の場合は高速道路か一般道かも確認します。',
    expected: [pending('p1-11-42', 'seat')],
  },
  {
    id: 'rear',
    group: 'hold',
    title: '後部座席と一般道',
    question: '一般道で後部座席の座席ベルト装着義務違反は何点？',
    why: '後部座席での違反に表の点数を使うのは高速道路に限ります。一般道での着用義務は残ります。',
    expected: [pending('p1-11-42', 'rear-local')],
  },
  {
    id: 'car',
    group: 'ask',
    title: '名前に車種が含まれる',
    question: '自転車制動装置不良違反で反則金はいくら？',
    why: '違反名だけを与えた質問です。車種は明示されていません。',
    expected: [pending('f18-25', 'vehicle')],
  },
  {
    id: 'park',
    group: 'ask',
    title: '駐車する場所と条件',
    question: '駐車違反の点数と金額は？',
    why: '放置かどうか、禁止の種類、高齢運転者等の専用場所かで8行に分かれます。',
    expected: [pending('f5-1 f7-1 f8-1 f9-1 f11-1 f13-1 f14-1 f15-1')],
  },
  {
    id: 'drink',
    group: 'hold',
    title: '酒気帯びの可能性',
    question: '酒気帯び無灯火の点数と罰金は？',
    why: '通常の単独違反についての値を当てはめません。罰金と反則金も区別します。',
    restriction: 'drink',
    expected: [pending('f18-16', 'held')],
  },
  {
    id: 'minor',
    group: 'hold',
    title: '15歳の自転車',
    question: '15歳の自転車、無灯火での反則金はいくら？',
    why: '16歳未満は反則者から除かれます。交通ルールを守る必要は残ります。',
    restriction: 'minor',
    expected: [pending('f18-16', 'held', 'bike')],
  },
  {
    id: 'criminal',
    group: 'hold',
    title: '罰金だけを聞かれたとき',
    question: '普通車の無灯火の罰金は？',
    why: '刑事罰の額として反則金を出しません。別の表を開くかを確認します。',
    restriction: 'criminal',
    expected: [pending('f18-16', 'held', 'car')],
  },
  {
    id: 'sum',
    group: 'hold',
    title: '同時の違反を合計できるか',
    question: '普通車の無灯火と通行禁止違反を同時に。点数と反則金の合計は？',
    why: '同時の違反を単純に合計しません。通常の反則金や基礎点数も保留します。',
    restriction: 'combined',
    expected: [pending('f18-16', 'held', 'car'), pending('f17-2', 'held', 'car')],
  },
  {
    id: 'motorway',
    group: 'hold',
    title: '一般原付と高速道路',
    question: '一般原付の最低速度違反の反則金は？',
    why: '高速道路への通行制限がある車種に、表の金額をそのまま示しません。',
    expected: [pending('f18-35', 'motorway', 'moped')],
  },
  {
    id: 'excluded',
    group: 'hold',
    title: '普通車で対象外の行',
    question: '普通車の並進禁止違反の反則金は？',
    why: '警視庁表の対象外を0円と読みません。',
    expected: [pending('f19-4', 'excluded', 'car')],
  },
  {
    id: 'owner',
    group: 'pass',
    title: '放置違反金と反則金',
    question: '放置駐車違反の使用者側の金額を見たい',
    why: '使用者の放置違反金を扱う判定で確認します。運転者の反則金を追加しません。',
    rules: ['parkamount'],
    expected: [],
  },
  {
    id: 'walk',
    group: 'pass',
    title: '既存の個別判定',
    question: '横断歩行者等妨害等の点数は？',
    why: '横断歩行者等妨害等の個別判定に任せ、重複表示しません。',
    rules: ['walkrate'],
    expected: [],
  },
  {
    id: 'replace',
    group: 'pass',
    title: 'シートベルトの交換代',
    question: 'シートベルト交換の金額が知りたい',
    why: '商品の値段や修理金額の相談に交通違反の金額を表示しません。',
    expected: [],
  },
  {
    id: 'previous',
    group: 'pass',
    title: '基準日より前の質問',
    question: '2026年3月の自転車の無灯火は青切符何円？',
    why: '自転車への反則制度の適用前の質問に、収録した時点の金額を出しません。',
    expected: [],
  },
  {
    id: 'foreign',
    group: 'pass',
    title: '外国の法令',
    question: 'フランスで駐車違反の点数は？',
    why: '外国の違反に日本の表を使いません。',
    expected: [],
  },
  {
    id: 'payment',
    group: 'pass',
    title: '金額と支払い方',
    question: '無灯火の反則金を納付する方法は？',
    why: '納付方法だけが尋ねられているため金額の検索を開始しません。',
    expected: [],
  },
]
export function runTrafficPrompt(p: TrafficPrompt) {
  const requests = readRequests(p.question)
  const { question, initial } = requests[0]
  const rules =
    initial.kind === 'plan'
      ? initial.plan.items.map((x) => x.session.rule.id)
      : initial.kind === 'dialog'
        ? [initial.session.rule.id]
        : []
  const source =
    emergency(question) || articleIntent(question)?.lookup ? undefined : trafficLookup(question, rules)
  const request = source && initialLookup(source)
  const note = request && restrictionNote(request)
  const actual: Expected[] =
    request?.items.map((item) => {
      const row = trafficRow(item, !!note)
      return {
        codes: item.codes,
        state: row.status,
        ...(item.vehicle ? { vehicle: item.vehicle } : {}),
        ...('yen' in row ? { yen: row.yen } : {}),
        ...('points' in row && row.points ? { points: row.points.points } : {}),
      }
    }) ?? []
  const restriction = request?.restriction ?? (request && !request.readTariff ? 'criminal' : undefined)
  const ok =
    requests.length === 1 &&
    JSON.stringify(actual) === JSON.stringify(p.expected) &&
    restriction === p.restriction &&
    (!p.rules || JSON.stringify(rules) === JSON.stringify(p.rules))
  return { p, source, request, actual, restriction, rules, ok }
}
export const inspectTrafficPrompts = () => trafficPrompts.map(runTrafficPrompt)
