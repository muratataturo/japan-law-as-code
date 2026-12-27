import { sagaDelivery, sagaTable, sagaSize } from './saga-cache.ts'
import { restorePoliceLinks } from './police-links.ts'
import assert from 'node:assert/strict'
import {
  deliveryDigest,
  nakanoEnrollment,
  reviewedEnrollment,
  accidentApplication,
  reviewedApplication,
  reviewedPension,
  pensionCollection,
  gunmaPermit,
  reviewedPermit,
  publishedPage,
  accidentFaq,
  gunmaFaq,
  unpaidWageFaq,
  reportingRules,
  supportPage,
  workFontPages,
  restoreContactCache,
  exitFaq,
  restoreCityToken,
  deliveryOnly,
  injuryPortal,
  strikePortal,
  slidePortal,
  seniorPage,
  suspensionPage,
  childcarePage,
  nhiPage,
  injuryDeniedGuide,
  injuryInsuranceGuide,
  injuryWaitGuide,
  injuryPayGuide,
  injuryClaimPage,
  reportGuide,
  workplaceGuide,
  benefitPeriodPage,
  careBenefitPage,
  restoreBreakTemplate,
  compareDownload,
  withoutTrailingScript,
  hoursPage,
  employmentProcedurePage,
  restoreWageTemplate,
} from './download-diff.ts'
import type { Fingerprint } from './download-diff.ts'
import { createHash } from 'node:crypto'
import { readFileSync, writeFileSync } from 'node:fs'
import { setTimeout as delay } from 'node:timers/promises'
import { examples } from '../src/examples/index.ts'
import { rules } from '../src/registry.ts'
import { sources as salarySources } from '../src/consult/salary/sources.ts'
import review from '../data/consult-reference-review.json' with { type: 'json' }
import { verifiedFaqOrder } from './taito-faq.ts'
import { reviewStatus, sectionFingerprint, validateReview } from './reviewed.ts'

const reviewOnly = process.argv.includes('--review')
const salary = process.argv.includes('--salary')
const file = salary ? 'data/salary-sources.lock.json' : 'data/references.lock.json'
const extend = process.argv.includes('--extend')
const update = extend || process.argv.includes('--update')
const online = update || process.argv.includes('--online')
const strict = process.argv.includes('--strict')
const content = process.argv.includes('--content')
if (reviewOnly)
  assert.ok(!salary && !update, '--review は照合専用です。--salary や --update と併用できません。')
if (reviewOnly || (salary && !update)) validateReview()
const sections = new Map<string, Fingerprint>()
const reviewed: string[] = []
const verifiedOrders = new Map<string, string[]>()
const reordered: string[] = []
const policeLinks = new Map<string, Fingerprint>()
const recommendationDiff: string[] = []
const cityTokens = new Map<string, Fingerprint>()
const variants = new Map<string, Fingerprint>()
const breakTemplates = new Map<string, Fingerprint>()
const lunchChanges: string[] = []
const deliveries: string[] = []
const comparisonSizes = new Map<string, number>()
function sameDelivery(base: Row, other: Row) {
  if (base.url === sagaTable && other.url === base.url)
    return (
      sagaSize(base.bytes, base.sha256) &&
      sagaSize(other.bytes, other.sha256) &&
      base.type === 'text/html' &&
      base.type === other.type &&
      !!base.deliverySha256 &&
      base.deliverySha256 === other.deliverySha256
    )
  if (base.url === pensionCollection)
    return base.type === 'text/html' && other.type === base.type && reviewedPension(base, other)
  if (base.url === accidentApplication)
    return base.type === 'text/html' && other.type === base.type && reviewedApplication(base, other)
  if (base.url === gunmaPermit) return reviewedPermit(base, other, variants.get(other.url))
  if (base.url === nakanoEnrollment) return reviewedEnrollment(base, other)
  if (base.url === other.url && [accidentFaq, supportPage, gunmaFaq].includes(base.url))
    return !!base.deliverySha256 && base.deliverySha256 === other.deliverySha256
  const bytes = comparisonSizes.get(other.url) ?? other.bytes
  return deliveryOnly(base, { ...other, bytes })
}
const wageTemplates = new Map<string, Fingerprint>()
const formatting: string[] = []
const explained: string[] = []
const different: string[] = []
const links = new Map<string, { examples: Set<string>; rules: Set<string>; fragments: Set<string> }>()
function add(href: string, kind: 'rules' | 'examples', id: string) {
  const url = new URL(href)
  assert.equal(url.protocol, 'https:')
  const fragment = url.hash
  url.hash = ''
  const key = url.href
  const item = links.get(key) ?? {
    examples: new Set<string>(),
    rules: new Set<string>(),
    fragments: new Set<string>(),
  }
  if (fragment) item.fragments.add(fragment)
  item[kind].add(id)
  links.set(key, item)
}
if (reviewOnly) {
  for (const source of review.documents) add(source.url, 'rules', source.original ? 'salary' : 'gift')
} else if (salary) {
  for (const source of Object.values(salarySources)) add(source.url, 'rules', 'salary')
} else {
  for (const e of examples) if (e.source) add(e.source.url, 'examples', e.id)
  for (const rule of rules) for (const reading of rule.reading ?? []) add(reading.url, 'rules', rule.id)
}
const refs = [...links.keys()].sort().map((url) => {
  const r = links.get(url)!
  return {
    url,
    examples: [...r.examples].sort(),
    rules: [...r.rules].sort(),
    fragments: [...r.fragments].sort(),
  }
})
type Ref = (typeof refs)[number]
type Snapshot = { type: 'text/html' | 'application/pdf'; bytes: number; sha256: string; htmlTitle?: string }
type Row = Ref & Snapshot & { deliverySha256?: string }
function checkLock(value: unknown): asserts value is { checkedOn: string; documents: Row[] } {
  assert.ok(
    value &&
      typeof value === 'object' &&
      'checkedOn' in value &&
      typeof value.checkedOn === 'string' &&
      /^\d{4}-\d\d-\d\d$/.test(value.checkedOn),
  )
  assert.ok('documents' in value && Array.isArray(value.documents) && value.documents.length === refs.length)
  value.documents.forEach((row, index) => {
    const { type, bytes, sha256, htmlTitle, deliverySha256, ...rest } = row
    if (
      [sagaTable, exitFaq, accidentFaq, supportPage, gunmaFaq].includes(refs[index].url) ||
      workFontPages.has(refs[index].url)
    )
      assert.ok(deliverySha256)
    if (deliverySha256 !== undefined) {
      assert.ok(
        [sagaTable, exitFaq, accidentFaq, supportPage, gunmaFaq].includes(refs[index].url) ||
          workFontPages.has(refs[index].url) ||
          new URL(refs[index].url).origin === 'https://www.kyoukaikenpo.or.jp',
      )
      assert.equal(type, 'text/html')
      assert.match(deliverySha256, /^[a-f0-9]{64}$/)
    }
    assert.deepEqual(rest, refs[index], '参照 URL と設例の対応を確認してください。')
    assert.ok(Number.isSafeInteger(bytes) && bytes > 0)
    assert.match(sha256, /^[a-f0-9]{64}$/)
    assert.equal(type, refs[index].url.split('?')[0].endsWith('.pdf') ? 'application/pdf' : 'text/html')
    if (type === 'text/html') assert.ok(typeof htmlTitle === 'string' && htmlTitle.length)
  })
}
async function inspect(ref: Ref): Promise<Row> {
  const response = await fetch(ref.url, { signal: AbortSignal.timeout(45_000), redirect: 'manual' })
  if (response.status !== 200 || !response.body) throw Error('HTTP ' + response.status + ' ' + ref.url)
  const type = response.headers.get('content-type')?.split(';')[0]
  if (type !== 'application/pdf' && type !== 'text/html') throw Error('形式を確認してください ' + ref.url)
  const hash = createHash('sha256')
  let bytes = 0
  const head: Buffer[] = []
  for await (const chunk of response.body) {
    if (bytes < 512 * 1024) head.push(Buffer.from(chunk))
    bytes += chunk.byteLength
    if (bytes > 50_000_000) throw Error('50 MB を超える資料です ' + ref.url)
    hash.update(chunk)
  }
  const sample = Buffer.concat(head)
  const sha256 = hash.digest('hex')
  if (type === 'application/pdf') {
    assert.equal(sample.subarray(0, 5).toString(), '%PDF-', ref.url)
    return { ...ref, type, bytes, sha256 }
  }
  const header =
    (response.headers.get('content-type') ?? '') + ' ' + sample.subarray(0, 4096).toString('latin1')
  const encoding = /charset\s*=\s*["']?(?:shift[-_]?jis|sjis|windows-31j)/i.test(header)
    ? 'shift_jis'
    : /charset\s*=\s*["']?euc-jp/i.test(header)
      ? 'euc-jp'
      : 'utf8'
  const html = new TextDecoder(encoding).decode(sample)
  const htmlTitle = html
    .match(/<title\b[^>]*>([\s\S]*?)<\/title>/i)?.[1]
    .replace(/\s+/g, ' ')
    .trim()
  assert.ok(
    htmlTitle && !htmlTitle.includes('�') && !/not found|ページが見つかりません/i.test(htmlTitle),
    ref.url,
  )
  if (sample.length === bytes) {
    const section = sectionFingerprint(ref.url, sample)
    if (section) sections.set(ref.url, section)
    if ((salary || reviewOnly) && !update) {
      const order = verifiedFaqOrder(ref.url, sample, section)
      if (order) verifiedOrders.set(ref.url, order)
    }
    const police = restorePoliceLinks(ref.url, sample)
    if (police) policeLinks.set(ref.url, police)
    const city = restoreCityToken(ref.url, sample)
    if (city) cityTokens.set(ref.url, city)
    const candidate = withoutTrailingScript(sample, ref.url)
    if (candidate) variants.set(ref.url, candidate)
    const faq = restoreBreakTemplate(ref.url, sample)
    if (faq) breakTemplates.set(ref.url, faq)
    const original = restoreWageTemplate(ref.url, sample)
    if (original) wageTemplates.set(ref.url, original)
  }
  const comparison = ref.url === exitFaq ? restoreContactCache(ref.url, sample) : sample
  if (ref.url === exitFaq && sample.length === bytes) comparisonSizes.set(ref.url, comparison.length)
  const deliverySha256 =
    sample.length === bytes
      ? (sagaDelivery(ref.url, comparison) ??
        publishedPage(ref.url, comparison) ??
        deliveryDigest(ref.url, comparison))
      : undefined
  return { ...ref, type, bytes, sha256, htmlTitle, ...(deliverySha256 ? { deliverySha256 } : {}) }
}
async function scan() {
  const output: Row[] = []
  let next = 0
  const errors: string[] = []
  async function worker() {
    while (next < refs.length) {
      const index = next++
      const ref = refs[index]
      for (let attempt = 0; attempt < 3; attempt++) {
        try {
          output[index] = await inspect(ref)
          break
        } catch (e) {
          if (attempt === 2) {
            errors.push(ref.url + ' ' + String(e))
            break
          }
          await delay((attempt + 1) * 1200)
        }
      }
    }
  }
  await Promise.all([worker(), worker(), worker()])
  assert.deepEqual(errors, [], '取得できない出典があります。')
  return output
}
const matches = online ? await scan() : []
if (update) {
  const checkedOn = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Tokyo' }).format(new Date())
  let documents = matches
  if (extend) {
    const prior: Row[] = JSON.parse(readFileSync(file, 'utf8')).documents
    const retained = new Map(prior.map((row) => [row.url, row]))
    for (const r of prior) assert.ok(links.has(r.url), '削除された出典 ' + r.url)
    documents = matches.map((row) => {
      const base = retained.get(row.url)
      if (!base) return row
      assert.equal(row.type, base.type, row.url)
      assert.equal(row.htmlTitle, base.htmlTitle, row.url)
      const result = compareDownload(
        base,
        row,
        variants.get(row.url),
        wageTemplates.get(row.url),
        breakTemplates.get(row.url),
        cityTokens.get(row.url),
        policeLinks.get(row.url),
      )
      assert.ok(
        result === 'identical' ||
          (!strict &&
            (result === 'trailing-script' ||
              result === 'wage-template' ||
              result === 'break-template' ||
              result === 'city-token' ||
              result === 'police-links' ||
              sameDelivery(base, row))),
        '既存の出典の変更は個別に確認してください ' + row.url,
      )
      return { ...row, bytes: base.bytes, sha256: base.sha256 }
    })
  }
  const fresh = { checkedOn, documents }
  checkLock(fresh)
  writeFileSync(file, JSON.stringify(fresh, null, 2) + '\n')
}
const stored: unknown = reviewOnly
  ? {
      checkedOn: review.reviewedOn,
      documents: refs.map((ref) => {
        const row = review.documents.find((x) => x.url === ref.url)!
        return { ...ref, ...row.full, htmlTitle: row.htmlTitle, type: 'text/html' }
      }),
    }
  : JSON.parse(readFileSync(file, 'utf8'))
checkLock(stored)
if (online) {
  const changed: string[] = []
  for (const [i, ref] of stored.documents.entries()) {
    const other = matches[i]
    assert.equal(other.type, ref.type, ref.url)
    assert.equal(other.htmlTitle, ref.htmlTitle, ref.url)
    const result = compareDownload(
      ref,
      other,
      variants.get(ref.url),
      wageTemplates.get(ref.url),
      breakTemplates.get(ref.url),
      cityTokens.get(ref.url),
      policeLinks.get(ref.url),
    )
    if (result !== 'identical' && sameDelivery(ref, other)) {
      deliveries.push(ref.url)
      console.warn(
        ref.url === sagaTable
          ? ref.bytes === other.bytes
            ? '佐賀県警の追突防止の表は末尾の配信時刻だけが異なります。HTML全体には差分'
            : '佐賀県警の表は末尾の配信時刻コメントの有無だけが異なります。HTML全体には差分'
          : ref.url === pensionCollection
            ? '西東京市の年金からの特別徴収の案内で、関連FAQ3リンクだけが異なる確認済みの別版です。HTML全体には差分'
            : ref.url === accidentApplication
              ? 'センターの交通事故証明書の申請方法は非表示フォーム値だけが異なる確認済みの別版です。HTML全体には差分'
              : ref.url === gunmaPermit
                ? '群馬県警の国外運転免許証の案内は確認済みの別のHTMLです。本文・リンクを照合済み、配信の書式等に差分。'
                : ref.url === nakanoEnrollment
                  ? '中野区国保の案内で、類似ページ欄だけが異なる確認済みの別版です。HTML全体には差分'
                  : ref.url === gunmaFaq
                    ? '群馬県警のQ&Aは末尾の指定配信タグだけが異なります。HTML全体には差分'
                    : ref.url === accidentFaq
                      ? 'センターFAQの非表示フォーム値だけが異なります。HTML全体には差分'
                      : ref.url === supportPage
                        ? '静岡市の末尾の配信タグだけが異なります。HTML全体には差分'
                        : ref.url === exitFaq
                          ? '広島市FAQの連絡先リンク2属性・末尾配信値以外は一致。リンク先は未照合で、HTML全体には差分'
                          : workFontPages.has(ref.url)
                            ? '厚生労働省のフォント定義484件の順序以外は一致。HTML全体には差分'
                            : '協会けんぽの配信ID・時刻以外は一致。HTML全体には差分',
        ref.url,
        other.sha256,
      )
      if (strict) changed.push(ref.url)
      continue
    }
    const status = reviewStatus(ref.url, other, sections.get(ref.url), salary ? ref : undefined)
    const order = verifiedOrders.get(ref.url)
    if ((salary || reviewOnly) && status === 'different-wrapper' && result !== 'identical' && order) {
      reordered.push(ref.url)
      console.warn(
        '台東区の「よくある質問」3行のみ順序が異なります。本文と、各版の順序で復元したHTML全体のSHA-256が3版すべて一致',
        ref.url,
        other.sha256,
        order,
      )
      if (strict) changed.push(ref.url)
      continue
    }
    if (reviewOnly && status !== 'reviewed') {
      different.push(ref.url)
      changed.push(ref.url)
      console.warn('再確認版との不一致', status, ref.url, other.sha256, sections.get(ref.url))
      continue
    }
    if (result === 'identical') continue
    const accepted = salary && status === 'reviewed'
    if (accepted) {
      reviewed.push(ref.url)
      console.warn(
        '保存版とは異なります。再確認版のHTML全体と本文の両方が一致',
        review.reviewedOn,
        ref.url,
        other.sha256,
      )
    } else if (result === 'police-links') {
      recommendationDiff.push(ref.url)
      console.warn('警視庁の関連リンク3件を保存版に戻すと全バイトが一致', ref.url, other.sha256)
    } else if (result === 'city-token') {
      deliveries.push(ref.url)
      console.warn('広島市FAQの末尾配信タグのcb値だけを復元すると全バイトが一致', ref.url, other.sha256)
    } else if (result === 'trailing-script') {
      explained.push(ref.url)
      console.warn(
        'HTML全体に差分。末尾に追加された外部スクリプト要素1個を除いたバイト列は保存版と一致',
        ref.url,
        other.sha256,
      )
    } else if (result === 'break-template') {
      lunchChanges.push(ref.url)
      console.warn(
        ref.url === reportGuide || ref.url === workplaceGuide
          ? '厚生労働省の手続案内のHTMLに差分。既知のコメント11か所と空白文字参照' +
              (ref.url === reportGuide ? 5 : 1) +
              'か所を戻すと全バイトが一致'
          : [
                injuryPortal,
                strikePortal,
                slidePortal,
                injuryDeniedGuide,
                injuryInsuranceGuide,
                injuryWaitGuide,
                injuryPayGuide,
                injuryClaimPage,
              ].includes(ref.url)
            ? '厚生労働省のHTMLに差分。指定したページの端末向けコメントと空白の表記を復元すると全バイトが一致'
            : ref.url === seniorPage
              ? '後期高齢者医療の案内のHTMLに差分。既知のコメント9か所と空白文字参照11か所を戻すと全バイトが一致'
              : ref.url === careBenefitPage
                ? '介護休業給付のFAQのHTMLに差分。既知のコメント11か所と空白文字参照38か所を戻すと全バイトが一致'
                : ref.url === benefitPeriodPage
                  ? '雇用保険給付の時効案内のHTMLに差分。既知のコメント11か所と空白文字参照1か所を戻すと全バイトが一致'
                  : ref.url === nhiPage
                    ? '国民健康保険の加入資格のHTMLに差分。既知のコメント11か所と空白文字参照1か所を戻すと全バイトが一致'
                    : (ref.url === suspensionPage
                        ? '休業手当'
                        : ref.url === reportingRules
                          ? '健康診断結果報告'
                          : ref.url === unpaidWageFaq
                            ? '未払賃金'
                            : '昼当番') +
                      'のFAQのHTMLに差分。既知のコメント11か所を保存時の表記に戻すと全バイトが一致',
        ref.url,
        other.sha256,
      )
    } else if (result === 'wage-template') {
      formatting.push(ref.url)
      console.warn(
        ref.url === childcarePage
          ? '育児休業等給付の案内のHTMLに差分。コメント11か所と空白文字参照240か所の表記を戻すと全バイトが保存版と一致'
          : ref.url === employmentProcedurePage
            ? '雇用保険手続一覧のHTMLに差分。コメント11か所と空白文字参照1か所の表記を戻すと全バイトが保存版と一致'
            : ref.url === hoursPage
              ? '労働時間の案内のHTMLに差分。既知のコメント11か所を保存時の表記に戻すと全バイトが一致'
              : '賃金換算例のHTMLに差分。コメント11か所と空白文字参照1か所の表記を戻すと全バイトが保存版と一致',
        ref.url,
        other.sha256,
      )
    } else {
      different.push(ref.url)
      console.warn('保存時から内容が変わりました。要確認', ref.url, other.sha256)
    }
    if (strict || ref.type === 'application/pdf' || (content && result === 'changed' && !accepted))
      changed.push(ref.url)
  }
  assert.deepEqual(changed, [], '出典の内容が保存時から変わりました。')
}
const pdf = stored.documents.filter((d) => d.type === 'application/pdf').length
console.log({
  checkedOn: stored.checkedOn,
  online,
  ...(online
    ? {
        mode: strict ? 'strict' : content ? 'content' : 'default',
        identical:
          refs.length -
          explained.length -
          formatting.length -
          lunchChanges.length -
          deliveries.length -
          recommendationDiff.length -
          different.length -
          reviewed.length -
          reordered.length,
        ...(salary || reviewOnly ? { faqOrder: reordered } : {}),
        ...(salary ? { reviewed } : {}),
        ...(reviewOnly ? { sections: sections.size } : {}),
        wageTemplate: formatting,
        breakTemplate: lunchChanges,
        deliveryParameters: deliveries,
        policeRecommendations: recommendationDiff,
        trailingScript: explained,
        changed: different,
      }
    : {}),
  documents: refs.length,
  pdf,
  html: refs.length - pdf,
  withSource: salary || reviewOnly ? 0 : examples.filter((e) => e.source).length,
})
