import schedules from '../../data/garage-tables.json' with { type: 'json' }

// These are jurisdiction identifiers on the statutory date, not a directory
// of current addresses. A failed search is never proof of absence.
export const oldPlaces = schedules.tables.flatMap((t, i) =>
  t.rows.flatMap(({ prefecture, county, places }) =>
    places.map((name) => ({
      name,
      county,
      prefecture,
      label: prefecture + county + name,
      table: t.title,
      kind: i === 0 ? 'village' : 'city',
    })),
  ),
)
export const historical = new Map(oldPlaces.map((r) => [r.label, r]))
export const categories = {
  ward: '特別区（東京23区）',
  town: '町の区域',
  otherCity: '別表第二にない市と確認済み',
  otherVillage: '別表第一にない村と確認済み',
  unknown: '当時の区域が不明',
}
export const districtChoices: Record<string, string> = {
  ...categories,
  ...Object.fromEntries(oldPlaces.map((o) => [o.label, o.label])),
}
export function areaFor(district: string) {
  const p = historical.get(district)
  if (!p && (!Object.hasOwn(categories, district) || district === 'unknown')) return
  const registered = district !== 'otherVillage'
  const light = district === 'ward' || p?.kind === 'city'
  const basis = p ? p.table + 'の' + p.label : categories[district as keyof typeof categories]
  return { registered, light, road: registered, basis }
}
