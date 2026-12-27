import {
  byPointName,
  byTariffName,
  roadTables,
  scheduleRefs,
  tariffAt,
  tariffLink,
  tariffVersion,
  vehicleTypes,
  type VehicleType,
  type PointEntry,
  type TariffCell,
} from '../traffic-grid.ts'
import { choice, type StepFn } from '../engine.ts'

export const chargeLaw = {
  max: 'traffic.22.1',
  express: 'traffic.75_3.1',
  excluded: 'traffic.125.1',
  person: 'traffic.125.2',
  limit: 'traffic.125.3',
  fee: 'trafficOrder.45.1',
  point: 'trafficOrder.33_2.3',
  court: 'traffic.118.1',
  careless: 'traffic.118.3',
} as const
export const chargeReading = [
  { title: '警視庁「反則行為の種別及び反則金一覧表」', url: scheduleRefs.fines },
  { title: '警視庁「交通違反の点数一覧表」', url: scheduleRefs.points },
  { title: '警視庁「点数計算の原則」', url: scheduleRefs.period },
  { title: '警察庁「自転車ポータルサイト」よくある質問', url: scheduleRefs.bicycle },
  { title: '警察庁「交通の方法に関する教則」71頁　高速道路の通行制限', url: scheduleRefs.express },
]
export const tariffCar = choice(
  '運転していた車種',
  {
    car: '普通車・軽乗用車',
    large: '大型車・中型・準中型など',
    moto: '自動二輪車',
    special: '小型特殊車',
    moped: '一般原付',
    bike: '自転車（16歳以上）',
    other: 'ほかの車種・不明',
  },
  '二輪車は排気量だけで区分しません。特定小型原付などは「ほかの車種」を選んでください。',
)
export const tariffRoad = choice(
  '道路の区分',
  {
    street: '一般道路',
    express: '高速道路',
    compare: '両方を比較',
    other: '分からない',
  },
  '高速道路は高速自動車国道・自動車専用道路です。料金の有無だけでは決まりません。',
)
export const tariffUse = choice(
  '参照する条件',
  {
    plain: '通常の1件として表を見る',
    injury: '事故が起きた',
    drink: '酒気帯びなど',
    licence: '無免許・免許停止中など',
    minor: '16歳未満',
    combined: '複数の違反が同時にある',
    other: 'ほかの事情・不明',
  },
  '表の金額と通常の基礎点数が対象です。実際の処分や裁判の罰金額は分かりません。',
)
export const chargeAdvice: Record<string, string> = {
  injury:
    '違反によって事故を起こした場合は反則者から除かれます。事故による付加点数も関わります。負傷者の救護と通報を優先してください。',
  drink: '酒酔いや一定の酒気帯びなどは反則者から除かれます。通常の基礎点数もそのまま使えません。',
  licence:
    '必要な免許を受けていない場合などは反則者から除かれます。免許証を持ち忘れただけの場合とは区別します。',
  minor: '16歳未満は反則者から除かれます。年齢から違反の成立やほかの手続までは判定できません。',
  combined:
    '施行令別表第二の備考一の1では、同時に複数の種別に当たるときは最も高い点数を使います。付加点数や別の時点の行為もあり得るため、個々の金額や点数を合計しません。',
  other: '反則者にあたるか、事故やほかの違反があるかを先に確認してください。',
}
export const chargeScope =
  '通常の単独の違反について、施行令の表を参照します。事故、無免許、飲酒、16歳未満などを除きます。違反の成立、取締りの当否、実際の請求・罰金額、累積点数、免停の有無を決めるものではありません。'
export function chargeException(use: string | undefined, step: StepFn) {
  if (!use || use === 'plain') return
  const note = chargeAdvice[use]
  step('通常の表を適用しない事情', note, chargeLaw.person, chargeLaw.point)
  return note
}
export function requiredCharge(name: string, v: VehicleType) {
  const entry = byTariffName(name)
  if (!entry) throw Error('反則金表に種別がありません。' + name)
  return tariffAt(entry, v)
}
export function requiredPoints(name: string) {
  const entry = byPointName(name)
  if (!entry) throw Error('点数表に種別がありません。' + name)
  return entry
}
export type ScheduleSelection = {
  interval?: { lower: number; upperExclusive?: number }
  title: string
  vehicle: VehicleType
  fee?: TariffCell
  point?: PointEntry
}
export function rateSelection(title: string, name: string, v: VehicleType): ScheduleSelection {
  const fee = requiredCharge(name, v)
  return { title, vehicle: v, fee, point: fee.points }
}
export function referenceSelection(title: string, name: string, v: VehicleType): ScheduleSelection {
  return { title, vehicle: v, point: v === 'bike' ? undefined : requiredPoints(name) }
}
export const cash = (yen: number) => yen.toLocaleString('ja-JP') + '円'
export function rateStep(step: StepFn, row: ScheduleSelection) {
  const { title, fee: c, point: p, vehicle: v } = row
  if (c && c.yen !== undefined)
    step(
      title + 'の反則金',
      '施行令別表第六の' +
        c.entry.group.ordinal +
        '「' +
        c.entry.name +
        '」。' +
        vehicleTypes[v] +
        'は「' +
        c.type +
        '」の欄で' +
        cash(c.yen) +
        'です。' +
        (c.corroborated ? '警視庁の表と一致します。' : '施行令を参照しました。'),
      chargeLaw.limit,
      chargeLaw.fee,
    )
  if (p)
    step(
      title + 'の基礎点数',
      '施行令別表第二の' +
        (p.part === 1 ? '一' : '二') +
        'の表「' +
        p.name +
        '」で' +
        p.points +
        '点です。事故の付加点数などは含みません。',
      chargeLaw.point,
    )
  else if (v === 'bike')
    step(
      '自転車の扱い',
      '自転車での違反に自動車等の運転免許の点数は付きません。危険な違反に対する停止処分は別に確認してください。',
      chargeLaw.point,
    )
}
// Store the selected cells, with the two tables kept separate. The full
// publication is linked once, not embedded again in every receipt.
export function scheduleEvidence(rows: ScheduleSelection[]) {
  if (!rows.length) return undefined
  const data = roadTables
  return {
    version: tariffVersion.revision,
    statute: data.act.revision,
    sha256: tariffVersion.sha256,
    order: scheduleRefs.order,
    statuteUrl: scheduleRefs.statute,
    limitsSha256: data.act.sha256,
    rows: rows.map(({ title, interval, vehicle, fee: f, point: p }) => ({
      ...(interval ? { interval } : {}),
      title,
      vehicle,
      ...(f?.yen === undefined
        ? {}
        : {
            fine: {
              schedule: '施行令 別表第六',
              ordinal: f.entry.group.ordinal,
              code: f.entry.code,
              name: f.entry.name,
              vehicleGroup: f.type,
              yen: f.yen,
              link: tariffLink(f.entry, vehicle),
              tableSha256: data.law.fines.sha256,
              ...(f.check
                ? {
                    police: {
                      url: data.police[f.check.set].url,
                      sha256: data.police[f.check.set].sha256,
                      row: f.check.ordinal,
                      column: f.check.column + 1,
                      thousandYen: Number(f.check.value),
                    },
                  }
                : {}),
            },
          }),
      ...(p
        ? {
            basePoints: {
              schedule: '施行令 別表第二',
              part: p.part,
              row: p.row,
              code: p.code,
              name: p.name,
              points: p.points,
              link: tariffLink(p),
              tableSha256: data.law.points.sha256,
              ...(p.police.length
                ? {
                    police: {
                      url: data.police.points.url,
                      sha256: data.police.points.sha256,
                      rows: p.police,
                      column: 2,
                    },
                  }
                : {}),
            },
          }
        : {}),
    })),
  }
}
