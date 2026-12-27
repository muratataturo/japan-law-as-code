import { digest } from './receipt.ts'
import { asOf, cite } from './source.ts'
import { chargeAdvice } from './rules/traffic-basis.ts'
import {
  findTrafficEntry,
  isVehicle,
  roadTables,
  tariffAt,
  tariffLink,
  tariffVersion,
  trafficMeaning,
  scheduleRefs,
  type VehicleType,
  type PointEntry,
  type TrafficEntry,
} from './traffic-grid.ts'
import {
  belts,
  isBelt,
  maxLookups,
  type Seat,
  type Restriction,
  type TrafficLookup,
} from './consult/traffic-lookup.ts'

export const trafficFormat = 'jp-law-traffic/v1'
const restrictions: Record<Restriction, string> = {
  minor: '16歳未満の可能性',
  licence: '無免許・免許停止など',
  drink: '飲酒等の事情',
  injury: '事故の可能性',
  combined: '同時の違反・合計',
  other: '車種や事情を確認',
}
export type LookupItem = { codes: string[]; code?: string; vehicle?: VehicleType; seat?: Seat }
export type LookupRequest = {
  items: LookupItem[]
  restriction?: Restriction
  criminal: TrafficLookup['criminal']
  readTariff: boolean
  truncated: boolean
}
export const trafficLabels = {
  match: '選んだ項目から表を引き直し、金額・点数・保留理由と出典が一致しました。',
  version: '原表の版が異なります。保存時の版で照合してください。',
  modified: '参照記録と保存したハッシュが一致しません。',
  invalid: 'このファイルは交通違反の原表の参照記録として読み取れません。',
  mismatch: '選択した行・根拠・参照結果のいずれかが記録と一致しません。',
}
export function initialLookup(lookup: TrafficLookup): LookupRequest {
  return {
    items: lookup.slots.map((s) => ({
      codes: s.codes,
      ...(s.exact && s.codes.length === 1 ? { code: s.codes[0] } : {}),
      ...(s.vehicle ? { vehicle: s.vehicle } : {}),
      ...(s.seat ? { seat: s.seat } : {}),
    })),
    ...(lookup.restriction ? { restriction: lookup.restriction } : {}),
    criminal: lookup.criminal,
    readTariff: lookup.criminal !== 'only',
    truncated: lookup.truncated,
  }
}
export function restrictionNote(request: LookupRequest) {
  const kind = request.restriction
  if (kind) return { title: restrictions[kind], reason: chargeAdvice[kind] }
  if (!request.readTariff)
    return {
      title: '反則金と罰金は別の制度です',
      reason:
        '刑事罰の有無や罰金額はこの表から分かりません。反則金や基礎点数を調べたいときに限り、表を開いてください。',
    }
}
const invalid = (): never => {
  throw Error('原表の参照条件を確認してください。')
}
function fields(value: unknown, allowed: string[]) {
  if (
    !value ||
    typeof value !== 'object' ||
    Array.isArray(value) ||
    Object.keys(value).some((k) => !allowed.includes(k))
  )
    invalid()
}
function check(request: LookupRequest) {
  fields(request, ['items', 'restriction', 'criminal', 'readTariff', 'truncated'])
  const { items, restriction, criminal, readTariff, truncated } = request
  if (
    !Array.isArray(items) ||
    !items.length ||
    items.length > maxLookups ||
    (restriction !== undefined &&
      (typeof restriction !== 'string' || !Object.hasOwn(restrictions, restriction))) ||
    !['only', 'also', 'none'].includes(criminal) ||
    typeof readTariff !== 'boolean' ||
    (criminal !== 'only' && !readTariff) ||
    typeof truncated !== 'boolean' ||
    (truncated && items.length !== maxLookups)
  )
    invalid()
  for (const item of items) {
    fields(item, ['codes', 'code', 'vehicle', 'seat'])
    const { codes, code, vehicle, seat } = item
    if (
      !Array.isArray(codes) ||
      !codes.length ||
      codes.length > 16 ||
      new Set(codes).size !== codes.length ||
      codes.some((c) => typeof c !== 'string' || !findTrafficEntry(c)) ||
      (code !== undefined && !codes.includes(code)) ||
      (vehicle !== undefined && (typeof vehicle !== 'string' || !isVehicle(vehicle))) ||
      (seat !== undefined &&
        (typeof seat !== 'string' ||
          !Object.hasOwn(belts, seat) ||
          !codes.some((c) => isBelt(findTrafficEntry(c)!))))
    )
      invalid()
  }
}
function pointBasis(p: PointEntry) {
  const table = roadTables.police.points
  return {
    name: p.name,
    code: p.code,
    schedule: '別表第二',
    part: p.part,
    row: p.row,
    points: p.points,
    link: tariffLink(p),
    tableSha256: roadTables.law.points.sha256,
    police: p.police.map((i) => ({
      url: table.url,
      sha256: table.sha256,
      row: i,
      column: 2,
      title: table.rows[i - 1][0],
      points: Number(table.rows[i - 1][1]),
    })),
  }
}
function rowLink(e: TrafficEntry, vehicle?: VehicleType) {
  return { name: e.name, code: e.code, link: tariffLink(e, 'group' in e ? vehicle : undefined) }
}
export function trafficRow(item: LookupItem, hold: boolean) {
  const { code, vehicle, seat } = item
  const e = code ? findTrafficEntry(code) : undefined
  const options = item.codes.map((x) => rowLink(findTrafficEntry(x)!, vehicle))
  const meaning = e && trafficMeaning(e)
  const base = {
    options,
    ...(e ? { entry: rowLink(e, vehicle) } : {}),
    ...(meaning ? { meaning } : {}),
    ...(vehicle ? { vehicle } : {}),
  }
  if (hold) return { ...base, status: 'held' } as const
  if (!e) return { ...base, status: 'choice' } as const
  if (!('group' in e)) {
    if (vehicle === 'bike') return { ...base, status: 'bicycle' } as const
    if (isBelt(e)) {
      if (vehicle && vehicle !== 'car' && vehicle !== 'large')
        return { ...base, status: 'check-vehicle' } as const
      if (!seat) return { ...base, status: 'seat' } as const
      if (seat === 'street') return { ...base, status: 'rear-local', seat } as const
    }
    return { ...base, status: 'points', ...(seat ? { seat } : {}), points: pointBasis(e) } as const
  }
  if (!vehicle) return { ...base, status: 'vehicle' } as const
  const c = tariffAt(e, vehicle)
  const origin = c.check ? roadTables.police[c.check.set] : undefined
  const source = {
    name: e.name,
    code: e.code,
    schedule: '別表第六',
    ordinal: e.group.ordinal,
    vehicleGroup: c.type,
    link: tariffLink(e, vehicle),
    tableSha256: roadTables.law.fines.sha256,
    ...(c.check && origin
      ? {
          police: {
            url: origin.url,
            sha256: origin.sha256,
            row: c.check.ordinal,
            column: c.check.column + 1,
            kind: c.check.set,
            ...(c.check.value === '＊'
              ? { mark: c.check.value }
              : c.yen !== undefined
                ? { thousandYen: Number(c.check.value) }
                : {}),
          },
        }
      : {}),
  }
  if (c.restricted) return { ...base, status: 'motorway', source } as const
  if (c.excluded || c.yen === undefined) return { ...base, status: 'excluded', source } as const
  return {
    ...base,
    status: 'tariff',
    source,
    yen: c.yen,
    ...(c.points ? { points: pointBasis(c.points) } : {}),
  } as const
}
export type TrafficRow = ReturnType<typeof trafficRow>
// No user text, timestamps, storage identifiers or arbitrary URLs. A verified
// record attests only to a repeatable lookup of the saved selection.
export function trafficProvisions() {
  return ['traffic.125.1', 'traffic.125.2', 'traffic.125.3', 'trafficOrder.45.1', 'trafficOrder.33_2.3'].map(
    (key) => {
      const { label, revision, sha256, text, url } = cite(key)
      return { key, label, revision, sha256, text, url }
    },
  )
}
function reference(request: LookupRequest) {
  check(request)
  const note = restrictionNote(request)
  return {
    asOf,
    revision: tariffVersion.revision,
    statute: roadTables.act.revision,
    sha256: tariffVersion.sha256,
    statuteSha256: roadTables.act.sha256,
    provisions: trafficProvisions(),
    sources: {
      order: scheduleRefs.order,
      statute: scheduleRefs.statute,
      period: scheduleRefs.period,
      bicycle: scheduleRefs.bicycle,
    },
    request: structuredClone(request),
    ...(note ? { note } : {}),
    rows: request.items.map((item) => trafficRow(item, !!note)),
  }
}
export async function issueTraffic(request: LookupRequest) {
  const record = reference(request)
  return { format: trafficFormat, record, sha256: await digest(record) }
}
export type TrafficRecord = Awaited<ReturnType<typeof issueTraffic>>
export async function verifyTraffic(raw: unknown): Promise<keyof typeof trafficLabels> {
  try {
    fields(raw, ['format', 'record', 'sha256'])
    const { format, record, sha256 } = raw as TrafficRecord
    if (format !== trafficFormat || !record || typeof sha256 !== 'string' || !/^[\da-f]{64}$/.test(sha256))
      return 'invalid'
    if ((await digest(record)) !== sha256) return 'modified'
    if (
      record.revision !== tariffVersion.revision ||
      record.statute !== roadTables.act.revision ||
      record.asOf !== asOf ||
      record.sha256 !== tariffVersion.sha256 ||
      record.statuteSha256 !== roadTables.act.sha256
    )
      return 'version'
    const expected = await issueTraffic(record.request)
    return expected.sha256 === sha256 ? 'match' : 'mismatch'
  } catch {
    return 'invalid'
  }
}
