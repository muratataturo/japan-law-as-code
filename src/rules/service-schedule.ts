// Article 24, 25, 30 and 31 of the Cabinet Order all point to schedule IV.
// scripts/articles.ts separately checks the published columns, including
// text outside MainProvision. The zero below denotes a monthly comparison.
export const serviceSchedule = {
  esthetic: { label: 'エステ', item: '一', months: 1, before: 20000, limit: 20000, percent: 10 },
  medical: {
    label: '美容医療（指定の方法）',
    item: '二',
    months: 1,
    before: 20000,
    limit: 50000,
    percent: 20,
  },
  language: { label: '語学教室', item: '三', months: 2, before: 15000, limit: 50000, percent: 20 },
  tutor: { label: '家庭教師等', item: '四', months: 2, before: 20000, limit: 50000, percent: 0 },
  cram: { label: '学習塾', item: '五', months: 2, before: 11000, limit: 20000, percent: 0 },
  computer: { label: 'パソコン教室', item: '六', months: 2, before: 15000, limit: 50000, percent: 20 },
  match: { label: '結婚相手紹介サービス', item: '七', months: 2, before: 30000, limit: 20000, percent: 20 },
} as const
export type Service = keyof typeof serviceSchedule
export const serviceNames = {
  esthetic: serviceSchedule.esthetic.label,
  medical: serviceSchedule.medical.label,
  language: serviceSchedule.language.label,
  tutor: serviceSchedule.tutor.label,
  cram: serviceSchedule.cram.label,
  computer: serviceSchedule.computer.label,
  match: serviceSchedule.match.label,
  other: 'その他・対象の種類か不明',
}
export const standardServices = Object.keys(serviceSchedule) as Service[]
export const monthlyTest = (service?: keyof typeof serviceNames) =>
  !!service && service !== 'other' && serviceSchedule[service].percent === 0
