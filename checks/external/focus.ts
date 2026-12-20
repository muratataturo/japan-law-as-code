import { digest, grams, nearDuplicate, norm, pageKey, skeleton, type sampleCorpus } from './sampling.ts'

// Question-only sampling. The words were chosen to increase the density of closely
// related requests. Matching a word does not imply the question is answerable.
const areas = {
  work: /休憩|有(給|休)(?:休暇|日数|は|って)|年休|時季指定|無期転換|解雇(?:予告|制限)|残業(?:時間|の上限|の限度)|割増賃金|法定労働時間|法定休日|時間外労働|36協定|就業規則|休業手当|退職後の賃金|定年(?:年齢|の下限)|産前休業|産後休業|産後パパ育休|出生時育児休業|育児時間|介護休[暇業]|看護等?休暇|最低賃金/,
  family:
    /相続分|相続人|相続税|贈与税|相続放棄|遺留分|相続登記|死亡届|出生届|婚姻(?:適齢|年齢)|成年年齢|未成年者?の契約|転入届|転居届|転出届/,
  tax: /所得税.*(?:いくら|計算|金額|何%|税率)|(?:いくら|税率|何パーセント).{0,10}所得税|年収.*(?:税|手取り)|給与収入|課税所得|準確定申告|確定申告の期限|基礎控除/,
  road: /チャイルドシート|自転車.*(?:歩道|ヘルメット|反則金|青切符)|駐車禁止|駐停車|運転免許.*(?:何歳|年齢)|交通反則|飲酒.*(?:年齢|何歳)|喫煙.*(?:年齢|何歳)|刑事責任/,
  contract:
    /クーリング|未成年.{0,10}(?:契約|同意)|通信販売|返品|キャンセル料|遅延損害金|利息制限|借家|借地|審査請求|取消訴訟|選挙権|選挙年齢|議決権|法定利率/,
  social:
    /国民年金.*(?:加入|保険料|納付|届出|納め|何歳)|老齢基礎年金|老齢年金.*(?:期間|年齢|何歳)|厚生年金.*(?:加入|何歳)|雇用保険|傷病手当金|出産手当金|児童手当|任意継続|窓口負担|自己負担割合|国民健康保険の?加入|介護保険の?加入/,
}

const pageOf = (row: { url: string }) => pageKey(new URL(row.url))
export function focusCorpus({ pool, groups, protocol }: ReturnType<typeof sampleCorpus>) {
  const previous = Object.values(groups).flat()
  const pages = new Set(previous.map(pageOf))
  const prior = previous.map((row) => grams(skeleton(row.question)))
  const remaining = pool.filter((row) => !pages.has(pageOf(row)))
  const bank = remaining.map((row) => ({
    row,
    area: Object.entries(areas).find(([, re]) => re.test(norm(row.question)))?.[0],
  }))
  const rows: typeof pool = []
  const manifest = []
  for (const area of Object.keys(areas)) {
    const matches = bank.filter((item) => item.area === area)
    const selected: typeof pool = []
    for (const { row } of matches) {
      const features = grams(skeleton(row.question))
      if (prior.some((s) => nearDuplicate(features, s))) continue
      selected.push(row)
      prior.push(features)
    }
    manifest.push({
      area,
      matches: matches.length,
      selected: selected.length,
      sha256: digest(JSON.stringify(selected.map((x) => [x.line, x.sha256]))),
    })
    rows.push(...selected)
  }
  return {
    rows,
    plan: {
      base: digest(JSON.stringify(protocol)),
      remaining: remaining.length,
      pages: new Set(rows.map(pageOf)).size,
      selected: rows.length,
      manifest,
    },
  }
}
