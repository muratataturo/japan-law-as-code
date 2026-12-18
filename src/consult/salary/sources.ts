import { incomeReading } from '../../rules/tax.ts'

const nta = (code: string, name: string) => ({
  title: '国税庁 No.' + code + '｜' + name,
  url: 'https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/' + code + '.htm',
})
const taito = (file: string, name: string) => ({
  title: '台東区｜' + name,
  url: 'https://www.city.taito.lg.jp/kurashi/zeikin/zeikin/shurui/' + file + '.html',
})

export const sources = {
  pay: nta('1410', '給与所得控除'),
  exception: nta('1411', '所得金額調整控除'),
  basic: nta('1199', '基礎控除'),
  insurance: nta('1130', '社会保険料控除'),
  income: incomeReading,
  surtax: {
    title: '国税庁｜復興特別所得税の端数処理（令和7年分手引き p.47）',
    url: 'https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2025/pdf/060.pdf#page=47',
  },
  filing: nta('1900', '給与所得者で確定申告が必要な人'),
  table: {
    title: '大田区｜令和9年度の給与所得金額の表',
    url: 'https://www.city.ota.tokyo.jp/seikatsu/zeikin/kaisei/R09_kaisei.html',
  },
  local: taito('140829784', '住民税・森林環境税の税率と計算'),
  credits: taito('093722836', '住民税の所得控除・調整控除'),
} as const
export type SourceKey = keyof typeof sources
