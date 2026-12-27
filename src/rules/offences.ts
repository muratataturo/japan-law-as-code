import {
  choice,
  conditionalRule,
  invalid,
  review,
  result,
  type Facts,
  type Decision,
  type Rule,
} from '../engine.ts'
import { isVehicle, vehicleTypes, type VehicleType } from '../traffic-grid.ts'
import {
  chargeLaw as law,
  chargeReading,
  chargeScope,
  chargeException,
  tariffCar,
  tariffUse,
  rateSelection,
  rateStep,
  scheduleEvidence,
  cash,
  type ScheduleSelection,
} from './traffic-basis.ts'

// The legal category must be identified before looking up an amount.
// Keep distinct categories even where the schedule gives identical values.
export type OffenceVariant = {
  key: string
  title: string
  name: string
  applicable?: VehicleType[]
  refs: [string, ...string[]]
}
export type Offence = {
  id: string
  short: string
  description: string
  question: string
  label: string
  rows: OffenceVariant[]
}
export const offences: Offence[] = [
  {
    id: 'sigrate',
    short: '信号無視',
    description:
      '赤色等と点滅は金額が異なります。黄色の灯火でも、安全に停止できない場合などの違反の成否はここでは判断しません。',
    question: '普通車で赤信号を無視。反則金と点数は？',
    label: '信号の区分',
    rows: [
      {
        key: 'red',
        title: '赤色・黄色の灯火など',
        name: '信号無視（赤色等）',
        refs: ['traffic.7.1'],
      },
      {
        key: 'flash',
        title: '点滅信号',
        name: '信号無視（点滅）',
        refs: ['traffic.7.1'],
      },
    ],
  },
  {
    id: 'stoprate',
    short: '一時不停止と踏切',
    description:
      '「止まれ」の指定場所、踏切での停止・確認、遮断・警報時の立入りを区別します。赤の点滅信号に従わなかった場合は信号無視の区分を確認してください。',
    question: '一時停止違反だと何点でいくら？',
    label: '標識と踏切の区別',
    rows: [
      {
        key: 'sign',
        title: '「止まれ」の指定場所',
        name: '指定場所一時不停止等',
        refs: ['traffic.43.1'],
      },
      {
        key: 'rail',
        title: '踏切での不停止・確認不足',
        name: '踏切不停止等',
        refs: ['traffic.33.1'],
      },
      {
        key: 'gate',
        title: '遮断・警報時の踏切立入り',
        name: '遮断踏切立入り',
        refs: ['traffic.33.2'],
      },
    ],
  },
  {
    id: 'gaprate',
    short: '車間距離不保持',
    description:
      '前車の直後で必要な車間を保たなかった違反について、一般道路と高速自動車国道等を分けます。自動車専用道路も高速道路に含みます。',
    question: '車間距離不保持の違反点数と反則金は？',
    label: '道路の区分',
    rows: [
      {
        key: 'street',
        title: '一般道路',
        name: '車間距離不保持',
        refs: ['traffic.26.1'],
      },
      {
        key: 'express',
        title: '高速道路',
        name: '高速自動車国道等車間距離不保持',
        refs: ['traffic.26.1', 'traffic.75_3.1'],
      },
    ],
  },
  {
    id: 'winkrate',
    short: '合図不履行・合図制限違反',
    description:
      '必要な合図をしなかった場合と、動作をしないのに合図した場合などを区別します。合図の時期は別に確認します。',
    question: '普通車でウインカーを出し忘れた。違反点数は？',
    label: '合図の内容',
    rows: [
      {
        key: 'omitted',
        title: '必要な合図をしない',
        name: '合図不履行',
        refs: ['traffic.53.1', 'traffic.53.2'],
      },
      {
        key: 'misused',
        title: '不要な合図・消し忘れなど',
        name: '合図制限違反',
        refs: ['traffic.53.4'],
      },
    ],
  },
  {
    id: 'walkrate',
    short: '横断歩行者等妨害等',
    description:
      '横断歩道等での歩行者等の優先や、横断歩道のない交差点等で横断中の歩行者に関する違反を扱います。',
    question: '横断歩道で歩行者妨害。何点でいくら？',
    label: '',
    rows: [
      {
        key: 'ped',
        title: '横断歩行者等妨害等',
        name: '横断歩行者等妨害等',
        refs: ['traffic.38.1', 'traffic.38.2', 'traffic.38.3', 'traffic.38_2.1'],
      },
    ],
  },
  {
    id: 'passrate',
    short: '追越し違反',
    description:
      '追越しの方法、二重追越しや追越し禁止場所の違反が対象です。追い抜きや中央線の規制は個別に確認します。',
    question: '追越し禁止の場所で追い越し違反。何点？',
    label: '',
    rows: [
      {
        key: 'pass',
        title: '追越し違反',
        name: '追越し違反',
        refs: [
          'traffic.28.1',
          'traffic.28.2',
          'traffic.28.3',
          'traffic.28.4',
          'traffic.29.1',
          'traffic.30.1',
        ],
      },
    ],
  },
  {
    id: 'cutrate',
    short: '割込み等',
    description:
      '法令や警察官の命令に従って停止・徐行している列などへの割込みが対象です。単なる合流を一律に扱いません。',
    question: '割込み等の反則金はいくら？',
    label: '',
    rows: [
      {
        key: 'cut',
        title: '割込み等',
        name: '割込み等',
        refs: ['traffic.32.1'],
      },
    ],
  },
  {
    id: 'busrate',
    short: '乗合自動車発進妨害',
    description: '停留所で発進の合図をした乗合自動車の発進を妨げた違反について確認します。',
    question: '路線バスの発進妨害は何点？',
    label: '',
    rows: [
      {
        key: 'bus',
        title: '乗合自動車発進妨害',
        name: '乗合自動車発進妨害',
        refs: ['traffic.31_2.1'],
      },
    ],
  },
  {
    id: 'tramrate',
    short: '路面電車後方不停止',
    description: '乗降のため停車中の路面電車に追い付いた際の通行方法に関する違反が対象です。',
    question: '路面電車後方不停止の反則金はいくら？',
    label: '',
    rows: [
      {
        key: 'tram',
        title: '路面電車後方不停止',
        name: '路面電車後方不停止',
        refs: ['traffic.31.1'],
      },
    ],
  },
  {
    id: 'giverate',
    short: '追い付かれた車両の義務違反',
    description: '追い付かれた側の加速禁止や進路を譲る義務に関する違反です。追い越す側の違反とは区別します。',
    question: '追い付かれた車両の義務違反は何点？',
    label: '',
    rows: [
      {
        key: 'give',
        title: '追い付かれた車両の義務違反',
        name: '追い付かれた車両の義務違反',
        refs: ['traffic.27.1', 'traffic.27.2'],
      },
    ],
  },
  {
    id: 'lanerate',
    short: '進路変更禁止違反',
    description:
      '後続車の急な速度・方向変更を招くおそれがある進路変更や、進路変更禁止の標示に関する違反が対象です。',
    question: '進路変更禁止違反の反則金と点数は？',
    label: '',
    rows: [
      {
        key: 'change',
        title: '進路変更禁止違反',
        name: '進路変更禁止違反',
        refs: ['traffic.26_2.2', 'traffic.26_2.3'],
      },
    ],
  },
  {
    id: 'saferate',
    short: '安全運転義務違反',
    description: '操作や安全な速度・方法に関する安全運転義務違反の表です。他の違反と足し合わせません。',
    question: '安全運転義務違反の点数と金額は？',
    label: '',
    rows: [
      {
        key: 'safety',
        title: '安全運転義務違反',
        name: '安全運転義務違反',
        refs: ['traffic.70.1'],
      },
    ],
  },
  {
    id: 'sectionrate',
    short: '通行区分違反',
    description:
      '道路交通法17条1項から4項、6項の通行区分に関する違反を扱います。指定通行区分違反や通行帯違反とは違う種別です。',
    question: '通行区分違反の反則金を教えて',
    label: '',
    rows: [
      {
        key: 'section',
        title: '通行区分違反',
        name: '通行区分違反',
        refs: ['traffic.17.1', 'traffic.17.2', 'traffic.17.3', 'traffic.17.4', 'traffic.17.6'],
      },
    ],
  },
  {
    id: 'bandrate',
    short: '通行帯違反',
    description:
      '車両通行帯の通行方法を定める道路交通法20条に関する違反です。指定通行区分違反などは別に扱います。',
    question: '通行帯違反の反則金は何円ですか？',
    label: '',
    rows: [
      {
        key: 'lane',
        title: '通行帯違反',
        name: '通行帯違反',
        refs: ['traffic.20.1', 'traffic.20.2', 'traffic.20.3'],
      },
    ],
  },
  {
    id: 'arrowrate',
    short: '指定通行区分違反',
    description:
      '交差点の進行方向別の通行区分です。一般原付の二段階右折の対象交差点での左右折などは別に確認します。',
    question: '普通車で交差点の指定通行区分違反。反則金と点数は？',
    label: '',
    rows: [
      {
        key: 'arrow',
        name: '指定通行区分違反',
        title: '指定通行区分違反',
        applicable: ['car', 'large', 'moto', 'special', 'moped'],
        refs: ['traffic.35.1', 'traffic.34.5'],
      },
    ],
  },
  {
    id: 'priorityrate',
    short: '路線バス等優先通行帯違反',
    description:
      '路線バス等の優先通行帯に関する違反です。バス専用通行帯や停留所からの発進妨害とは区別します。',
    question: 'バス優先レーンの違反で何点、反則金は？',
    label: '',
    rows: [
      {
        key: 'priority',
        name: '路線バス等優先通行帯違反',
        title: '路線バス等優先通行帯違反',
        applicable: ['car', 'large', 'moto', 'special'],
        refs: ['traffic.20_2.1', 'trafficOrder.10.1'],
      },
    ],
  },
  {
    id: 'towrate',
    short: '牽引自動車本線車道通行帯違反',
    description:
      '重被牽引車をけん引する自動車の本線車道での特則です。通常の通行帯違反やけん引免許の問題は別です。',
    question: '牽引自動車本線車道通行帯違反の反則金と点数は？',
    label: '',
    rows: [
      {
        key: 'tow',
        name: '牽引自動車本線車道通行帯違反',
        title: '牽引自動車本線車道通行帯違反',
        applicable: ['car', 'large'],
        refs: [
          'traffic.75_8_2.2',
          'traffic.75_8_2.3',
          'traffic.75_8_2.4',
          'traffic.75_8_2.1',
          'traffic.51_4.1',
        ],
      },
    ],
  },
]
export const offenceById = new Map(offences.map((o) => [o.id, o]))
export const offenceIds = new Set(offenceById.keys())
const general = [law.excluded, law.person, law.limit, law.fee, law.point] as const
export function lanePenalty(id: string) {
  if (['arrowrate', 'priorityrate', 'towrate', 'bandrate'].includes(id))
    return '反則金と別に、道路交通法第120条第1項第3号は罰金の上限を5万円と定めています。過失の場合は同条第3項に規定があります。両方を足す計算はしません。'
}
const solo = '通常の単独の違反として、表の金額と基礎点数を示します。'
const pending = '違反が成立するか、実際の処分や免停、刑事罰の罰金額は判断しません。'
const inapplicable =
  '自動車専用道路を含む高速道路は、自転車と一般原付の通行が認められていません。高速道路が含まれる照合は保留します。'
export function listedVariants(o: Offence, scene: unknown) {
  if (o.rows.length === 1 || scene === 'compare') return o.rows
  return o.rows.filter((row) => row.key === scene)
}
function selections(o: Offence, scene: unknown, v: VehicleType) {
  return listedVariants(o, scene).map((r) => rateSelection(r.title, r.name, v))
}
export function offenceSelections(d: Decision, f: Facts): ScheduleSelection[] {
  const o = offenceById.get(d.rule),
    v = f.rateCar
  if (!o || d.status !== 'calculated' || typeof v !== 'string' || !isVehicle(v)) return []
  return selections(o, f.rateScene, v)
}
export function offenceEvidence(d: Decision, input: unknown) {
  if (!offenceIds.has(d.rule) || d.status !== 'calculated') return
  return scheduleEvidence(offenceSelections(d, input as Facts))
}
function ruleFor(o: Offence): Rule {
  const multiple = o.rows.length > 1
  const scene = choice(
    o.label,
    Object.fromEntries([
      ...o.rows.map((r) => [r.key, r.title]),
      ['compare', '表の区分を比較する'],
      ['other', '区分が分からない'],
    ]),
    o.description,
  )
  const fields = { rateUse: tariffUse, ...(multiple ? { rateScene: scene } : {}), rateCar: tariffCar }
  function inactive(f: { rateUse?: string; rateScene?: string }): ('rateScene' | 'rateCar')[] {
    if (f.rateUse && f.rateUse !== 'plain') return multiple ? ['rateScene', 'rateCar'] : ['rateCar']
    if (multiple && f.rateScene === 'other') return ['rateCar']
    return []
  }
  return conditionalRule({
    id: o.id,
    area: '道路交通',
    name: o.short + 'の反則金と基礎点数',
    question: o.question,
    primary: o.rows[0].refs[0],
    fields,
    reading: o.id === 'gaprate' ? chargeReading : chargeReading.slice(0, -1),
    scope: o.description + chargeScope + '違反名を確認済みとして参照します。特定小型原付は扱いません。',
    inactive,
    inputRefs: () => [o.rows[0].refs[0], ...new Set(o.rows.flatMap((r) => r.refs).slice(1)), ...general],
    run(f, step) {
      const stale = inactive(f).find((k) => f[k] !== undefined)
      if (stale) return invalid('選び直して不要になった条件を入力から外してください。', stale)
      const hold = chargeException(f.rateUse, step)
      if (hold) return review(hold)
      const variants = listedVariants(o, f.rateScene)
      if (!variants.length) {
        step(
          '表の区分が未確定',
          o.description,
          o.rows[0].refs[0],
          ...o.rows.slice(1).flatMap((r) => r.refs),
          law.fee,
        )
        return review('切符などで違反の種別を確認してください。' + o.description)
      }
      const v = f.rateCar
      if (!v || !isVehicle(v)) {
        step(
          '車種を確認',
          '反則金の表は車種別です。車両の区分が未確定のため、金額を選べません。',
          law.limit,
          law.fee,
        )
        return review('違反した車両の区分を確認してください。特定小型原付や車種不明の場合は保留します。')
      }
      if (
        o.id === 'gaprate' &&
        variants.some((r) => r.key === 'express') &&
        (v === 'bike' || v === 'moped')
      ) {
        step('高速道路の通行制限', inapplicable, law.express, 'traffic.26.1')
        return review(inapplicable)
      }
      const omitted = variants.find((r) => r.applicable && !r.applicable.includes(v))
      if (omitted) {
        const note =
          vehicleTypes[v] +
          'は、警視庁の一覧表で「' +
          omitted.name +
          '」の反則金額が示されていません。0円とも、他の違反がないとも判断できません。違反名と車両区分を確認してください。'
        step('車種別の適用範囲', note, omitted.refs[0], ...omitted.refs.slice(1), law.fee)
        return review(note)
      }
      const compare = variants.length > 1
      step(
        '確認する範囲',
        vehicleTypes[v] + 'で、' + (compare ? '各区分を独立の1件として比較します。合計はしません。' : solo),
        law.excluded,
        law.person,
      )
      const rows = selections(o, f.rateScene, v)
      const values: Facts = {}
      const lines: string[] = []
      for (let i = 0; i < variants.length; i++) {
        const entry = variants[i],
          row = rows[i]
        if (
          !row.fee?.yen ||
          row.fee.excluded ||
          row.fee.restricted ||
          !row.fee.corroborated ||
          (!row.point && v !== 'bike')
        )
          throw Error('表の値を確認できません。' + entry.name)
        step('該当する種別', entry.name + '。' + o.description, entry.refs[0], ...entry.refs.slice(1))
        rateStep(step, row)
        const prefix = compare ? entry.key : 'rate'
        values[prefix + 'Yen'] = row.fee.yen
        if (row.point) values[prefix + 'Points'] = row.point.points
        lines.push(
          '反則金' +
            cash(row.fee.yen) +
            '・' +
            (row.point ? '基礎' + row.point.points + '点' : '免許の点数なし'),
        )
      }
      const penalty = lanePenalty(o.id)
      if (penalty) step('刑事罰の法定上限', penalty, 'traffic.120.1', 'traffic.120.3')
      const note =
        v === 'bike'
          ? '16歳以上の自転車です。自動車の運転免許への点数は付きません。危険な違反による停止処分は別です。'
          : ''
      return result(
        'calculated',
        compare ? vehicleTypes[v] + 'の' + o.short + 'を比較' : lines[0],
        (compare
          ? variants.map((r, i) => r.title + 'は' + lines[i] + '。').join('') +
            '各区分は別の例で、足し合わせません。'
          : vehicleTypes[v] + 'の「' + variants[0].name + '」1件を表で確認した結果です。') +
          note +
          (penalty ?? '') +
          pending,
        values,
      )
    },
  })
}
export const offenceRules = offences.map(ruleFor)
