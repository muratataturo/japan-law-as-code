import {
  taxGuidePages,
  taxGuideDigest,
  localTaxDigest,
  localTaxFaq,
  beforeMaintenance,
  restoreMovingAsset,
} from '../scripts/city-guides.ts'
import { gunmaPermit, reviewedPermit } from '../scripts/download-diff.ts'
import { test } from 'node:test'
import { restorePoliceLinks } from '../scripts/police-links.ts'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import {
  accidentFaq,
  accidentApplication,
  reviewedApplication,
  reviewedPension,
  pensionCollection,
  reviewedCommuting,
  commutingGuide,
  supportPage,
  gunmaFaq,
  gunmaUntagged,
  guideFooters,
  guideContactBytes,
  payrollContact,
  insurerDelivery,
  dispatchedWork,
  recordProcedure,
  paidExam,
  reportingRules,
  unpaidWageFaq,
  publishedPage,
  bellPage,
  bellPageDigest,
  deliveryDigest,
  workFontPages,
  exitFaq,
  contactPages,
  contactDigest,
  pensionGuide,
  workerGuide,
  dismissGuide,
  laborGuide,
  transitionGuide,
  restoreCityToken,
  restoreContactCache,
  fiscalText,
  deliveryOnly,
  nakanoEnrollment,
  reviewedEnrollment,
  compareDownload,
  seniorPage,
  tempTreatPage,
  jobFaq,
  medicalCeilingPage,
  hiringChangePage,
  minimumGuide,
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
  injuryPortal,
  strikePortal,
  slidePortal,
  breakPage,
  suspensionPage,
  restoreBreakTemplate,
  withoutTrailingScript,
  conversionPage,
  trainingGuide,
  hoursPage,
  employmentProcedurePage,
  childcarePage,
  restoreWageTemplate,
} from '../scripts/download-diff.ts'

const fingerprint = (v: Buffer) => ({ bytes: v.length, sha256: createHash('sha256').update(v).digest('hex') })
const tail = '</body>\r\n</html>\r\n'
const content = '<html><body><p>平均賃金</p>'
const extra = '<script type="text/javascript" src="/footer.js?v=1" async></script>'
const original = Buffer.from(content + tail)
const stored = fingerprint(original)
function compare(text: string) {
  const raw = Buffer.from(text)
  return compareDownload(stored, fingerprint(raw), withoutTrailingScript(raw))
}
test('本文の1文字・改行・末尾以外の変更を、末尾スクリプトの追加と区別する', () => {
  assert.equal(compare(content + tail), 'identical')
  assert.equal(compare(content + extra + tail), 'trailing-script')
  assert.equal(compare(content.replace('平均', '変更') + extra + tail), 'changed')
  assert.equal(compare(content + '\n' + extra + tail), 'changed')
  assert.equal(compare(content + extra + extra + tail), 'changed')
  assert.equal(compare(content + extra + '余分な文字' + tail), 'changed')
  assert.equal(compare(content + extra + tail.replaceAll('\r', '')), 'changed')
  assert.equal(compare(content + extra.replace('</script>', 'text</script>') + tail), 'changed')
  assert.equal(compareDownload(stored, { ...stored, bytes: 1 }), 'changed')
})

test('賃金換算の2つのHTMLで既知のコメントと空白の表記だけを識別する', () => {
  const ref =
    '<!--\r\n<?xml version="1.0" encoding="UTF-8"?>\r\n<?ra-page viewport="auto" image-convert="no" g="SP" ?>\r\n-->' +
    '<!--\r\n<?ra g="!MB" line="*"?>\r\n-->'.repeat(5) +
    '<!--\r\n<?ra break?>\r\n-->'.repeat(5) +
    '<p>1,080円&nbsp;</p>'
  const alt = '<!--\r\n\r\n-->'.repeat(6) + '<!---->'.repeat(5) + '<p>1,080円&#160;</p>'
  const stored = fingerprint(Buffer.from(ref))
  const check = (text: string, url = conversionPage) => {
    const data = Buffer.from(text)
    return compareDownload(
      stored,
      fingerprint(data),
      withoutTrailingScript(data),
      restoreWageTemplate(url, data),
    )
  }
  assert.equal(check(ref), 'identical')
  assert.equal(check(alt), 'wage-template')
  assert.equal(check(alt, employmentProcedurePage), 'wage-template')
  assert.equal(check(alt.replace('1,080', '1,081'), employmentProcedurePage), 'changed')
  assert.equal(check(alt + '&#160;', employmentProcedurePage), 'changed')
  assert.equal(check(alt, employmentProcedurePage + '?extra'), 'changed')
  assert.equal(check(alt, 'https://example.com/'), 'changed')
  assert.equal(check(alt.replace('1,080', '1,081')), 'changed')
  assert.equal(check(alt.replace('円', '円 ')), 'changed')
  assert.equal(check(alt.replace('\r\n', '\n')), 'changed')
  assert.equal(check(alt + '<!---->'), 'changed')
  assert.equal(check(alt.replace('&#160;', ' ')), 'changed')
  assert.equal(check(alt + extra), 'changed')
  const training = alt.replace('1,080円', '離職日から1年') + '&#160;'.repeat(3)
  const savedTraining = fingerprint(Buffer.from(ref.replace('1,080円', '離職日から1年') + '&nbsp;'.repeat(3)))
  assert.deepEqual(restoreWageTemplate(trainingGuide, Buffer.from(training)), savedTraining)
  for (const changed of [
    training + '&#160;',
    training.replace('1年', '2年'),
    training + ' ',
    training.replace('<!---->', ''),
    training.replace('&#160;', ' '),
  ])
    assert.notDeepEqual(restoreWageTemplate(trainingGuide, Buffer.from(changed)), savedTraining)
  assert.equal(restoreWageTemplate(trainingGuide + '?x', Buffer.from(training)), undefined)
  const hoursAlt = alt.replace('&#160;', '')
  assert.deepEqual(
    restoreWageTemplate(hoursPage, Buffer.from(hoursAlt)),
    fingerprint(Buffer.from(ref.replace('&nbsp;', ''))),
  )
  const benefit = '\r\n\r\n' + hoursAlt + '&#160;'.repeat(240)
  const expected = '\r\n\r\n' + ref.replace('&nbsp;', '') + '&nbsp;'.repeat(240)
  assert.deepEqual(
    restoreWageTemplate(childcarePage, Buffer.from(benefit)),
    fingerprint(Buffer.from(expected)),
  )
  assert.equal(restoreWageTemplate(childcarePage, Buffer.from(benefit.slice(2))), undefined)
  assert.equal(restoreWageTemplate(childcarePage, Buffer.from(benefit + '&#160;')), undefined)
  assert.notDeepEqual(
    restoreWageTemplate(childcarePage, Buffer.from(benefit.replace('1,080', '1,081'))),
    fingerprint(Buffer.from(expected)),
  )
  for (const [url, amount] of [
    [transitionGuide, 2],
    [careBenefitPage, 38],
  ] as const) {
    const source = '\r\n\r\n' + alt.replace('&#160;', '&#160;'.repeat(amount))
    const expected = fingerprint(Buffer.from('\r\n\r\n' + ref.replace('&nbsp;', '&nbsp;'.repeat(amount))))
    assert.deepEqual(restoreWageTemplate(url, Buffer.from(source)), expected)
    assert.equal(restoreWageTemplate(url, Buffer.from(source + '&#160;')), undefined)
    assert.notDeepEqual(restoreWageTemplate(url, Buffer.from(source.replace('1,080', '1,180'))), expected)
    assert.equal(restoreWageTemplate(url + '?test', Buffer.from(source)), undefined)
  }
  assert.equal(restoreWageTemplate(hoursPage, Buffer.from(alt)), undefined)
  assert.equal(restoreWageTemplate(conversionPage, Buffer.from(hoursAlt)), undefined)
})

test('昼当番のFAQは既知の11か所のコメント以外に違いがない場合だけ識別する', () => {
  const base = '<!--\r\n\r\n-->'.repeat(6) + '<!---->'.repeat(5) + '<p>休憩時間</p>'
  const alt =
    '<!--\r\n<?xml version="1.0" encoding="UTF-8"?>\r\n<?ra-page viewport="auto" image-convert="no" g="SP" ?>\r\n-->' +
    '<!--\r\n<?ra g="!MB" line="*"?>\r\n-->'.repeat(5) +
    '<!--\r\n<?ra break?>\r\n-->'.repeat(5) +
    '<p>休憩時間</p>'
  const check = (html: string, url = breakPage) => {
    const b = Buffer.from(html)
    return compareDownload(
      fingerprint(Buffer.from(base)),
      fingerprint(b),
      withoutTrailingScript(b),
      restoreWageTemplate(url, b),
      restoreBreakTemplate(url, b),
    )
  }
  assert.equal(check(base), 'identical')
  assert.equal(check(alt), 'break-template')
  for (const changed of [
    alt.replace('休憩', '勤務'),
    alt.replace('時間', '時間 '),
    alt.replace('break', 'other'),
    alt.replace('\r\n', '\n'),
    alt + extra,
  ])
    assert.equal(check(changed), 'changed')
  assert.equal(check(alt, suspensionPage), 'break-template')
  assert.equal(check(alt.replace('休憩', '休業'), suspensionPage), 'changed')
  assert.equal(check(alt, suspensionPage + '?other'), 'changed')
  assert.equal(check(alt, conversionPage), 'changed')
  for (const [url, count, prefix] of [
    [injuryPortal, 122, ''],
    [strikePortal, 1, ''],
    [slidePortal, 61, ''],
    [dismissGuide, 0, ''],
    [workerGuide, 8, ''],
    [laborGuide, 120, '\r\n\r\n'],
  ] as const) {
    const sample = Buffer.from(prefix + alt + '&nbsp;'.repeat(count))
    const expected = fingerprint(Buffer.from(prefix + base + '&#160;'.repeat(count)))
    assert.deepEqual(restoreBreakTemplate(url, sample), expected)
    assert.equal(restoreBreakTemplate(url + '?test', sample), undefined)
    assert.notDeepEqual(
      restoreBreakTemplate(url, Buffer.from(prefix + alt.replace('休憩', '退職') + '&nbsp;'.repeat(count))),
      expected,
    )
  }
  const seniorInfo = fingerprint(Buffer.from(base + '&#160;'.repeat(29)))
  const guide = (n: number, msg = alt) =>
    restoreBreakTemplate(pensionGuide, Buffer.from(msg + '&nbsp;'.repeat(n)))
  assert.deepEqual(guide(29), seniorInfo)
  assert.equal(guide(28), undefined)
  assert.equal(guide(30), undefined)
  assert.notDeepEqual(guide(29, alt.replace('休憩', '退職')), seniorInfo)
  for (const [url, prefix, count] of [
    [injuryDeniedGuide, '', 0],
    [unpaidWageFaq, '', 0],
    [reportingRules, '', 0],
    [dispatchedWork, '\r\n\r\n', 2],
    [recordProcedure, '', 2],
    [injuryInsuranceGuide, '', 1],
    [medicalCeilingPage, '', 1],
    [hiringChangePage, '', 0],
    [minimumGuide, '', 0],
    [injuryWaitGuide, '', 0],
    [injuryPayGuide, '', 1],
    [injuryClaimPage, '', 5],
    [reportGuide, '', 5],
    [workplaceGuide, '\r\n\r\n', 1],
  ] as const) {
    const bytes = Buffer.from(prefix + alt + '&nbsp;'.repeat(count))
    const expected = fingerprint(Buffer.from(prefix + base + '&#160;'.repeat(count)))
    assert.deepEqual(restoreBreakTemplate(url, bytes), expected)
    assert.equal(restoreBreakTemplate(url + '?different', bytes), undefined)
    assert.equal(restoreBreakTemplate(url, Buffer.concat([bytes, Buffer.from('&nbsp;')])), undefined)
    assert.equal(
      restoreBreakTemplate(url, Buffer.from((prefix ? '' : '\r\n\r\n') + alt + '&nbsp;'.repeat(count))),
      undefined,
    )
    const changed = Buffer.from(prefix + alt.replace('時間', '時間外') + '&nbsp;'.repeat(count))
    assert.equal(
      compareDownload(
        expected,
        fingerprint(changed),
        undefined,
        undefined,
        restoreBreakTemplate(url, changed),
      ),
      'changed',
    )
  }
  const nhi = Buffer.from(alt + '&nbsp;')
  const nhiBase = fingerprint(Buffer.from(base + '&#160;'))
  assert.deepEqual(restoreBreakTemplate(nhiPage, nhi), nhiBase)
  assert.equal(restoreBreakTemplate(nhiPage, Buffer.from(alt)), undefined)
  assert.equal(restoreBreakTemplate(nhiPage, Buffer.from(alt + '&nbsp;&nbsp;')), undefined)
  assert.notDeepEqual(
    restoreBreakTemplate(nhiPage, Buffer.from(alt.replace('時間', '時間外') + '&nbsp;')),
    nhiBase,
  )
  assert.equal(restoreBreakTemplate(nhiPage + '?other', nhi), undefined)
  const period = (text = alt, prefix = '\r\n\r\n', key = benefitPeriodPage) =>
    restoreBreakTemplate(key, Buffer.from(prefix + text + '&nbsp;'))
  const periodBase = fingerprint(Buffer.from('\r\n\r\n' + base + '&#160;'))
  assert.deepEqual(period(), periodBase)
  assert.notDeepEqual(period(alt.replace('時間', '時効')), periodBase)
  assert.equal(period(alt, ''), undefined)
  assert.equal(period(alt + '&nbsp;'), undefined)
  assert.equal(period(alt, '\r\n\r\n', benefitPeriodPage + '?query'), undefined)
  const care = (n = 38, text = alt, url = careBenefitPage) =>
    restoreBreakTemplate(url, Buffer.from('\r\n\r\n' + text + '&nbsp;'.repeat(n)))
  const careBase = fingerprint(Buffer.from('\r\n\r\n' + base + '&#160;'.repeat(38)))
  assert.deepEqual(care(), careBase)
  assert.equal(care(37), undefined)
  assert.equal(care(39), undefined)
  assert.equal(care(38, alt, benefitPeriodPage), undefined)
  assert.equal(care(38, alt, careBenefitPage + '?other'), undefined)
  assert.notDeepEqual(care(38, alt.replace('休憩', '介護')), careBase)
  const senior =
    alt.replace('<!--\r\n<?ra g="!MB" line="*"?>\r\n-->', '').replace('<!--\r\n<?ra break?>\r\n-->', '') +
    '&nbsp;'.repeat(11)
  const expected = '<!--\r\n\r\n-->'.repeat(5) + '<!---->'.repeat(4) + '<p>休憩時間</p>' + '&#160;'.repeat(11)
  assert.deepEqual(restoreBreakTemplate(seniorPage, Buffer.from(senior)), fingerprint(Buffer.from(expected)))
  assert.equal(restoreBreakTemplate(seniorPage, Buffer.from(senior + '&nbsp;')), undefined)
  const faq = '\r\n\r\n' + senior + '&nbsp;'.repeat(61)
  const targetFAQ = fingerprint(Buffer.from('\r\n\r\n' + expected + '&#160;'.repeat(61)))
  assert.deepEqual(restoreBreakTemplate(jobFaq, Buffer.from(faq)), targetFAQ)
  for (const text of [faq.trimStart(), faq.replace('時間', '日数'), faq + '&nbsp;', faq.slice(0, -6)])
    assert.notDeepEqual(restoreBreakTemplate(jobFaq, Buffer.from(text)), targetFAQ)
  const temp = senior + '&nbsp;'.repeat(56)
  const template = (text: string) => restoreBreakTemplate(tempTreatPage, Buffer.from(text))
  const target = fingerprint(Buffer.from(expected + '&#160;'.repeat(56)))
  assert.deepEqual(template(temp), target)
  assert.notDeepEqual(template(temp.replace('時間', '期間')), target)
  assert.equal(template(temp + '&nbsp;'), undefined)
  assert.equal(template(temp.slice(0, -6)), undefined)
  assert.equal(template(alt + '&nbsp;'.repeat(67)), undefined)
  assert.equal(restoreBreakTemplate(tempTreatPage + '?v=2', Buffer.from(temp)), undefined)
})

test('協会けんぽは末尾の配信識別値だけを区別し、金額や他の属性の変更を検出する', () => {
  const origin = 'https://www.kyoukaikenpo.or.jp/benefit/'
  const a = 'aaaa1111bbbb2222',
    b = 'cccc3333dddd4444'
  const page = (id: string, time: string) =>
    `<p>50万円</p><script>(function(){function c(){window.__CF$cv$params={r:'${id}',t:'${time}'}; 'main.js?ray=${id}'}})();</script></body></html>`
  const data = (p: string, url = origin) => {
    const input = Buffer.from(p)
    return { ...fingerprint(input), deliverySha256: deliveryDigest(url, input) }
  }
  const original = data(page(a, '01234567890123=='))
  const alt = page(b, '01234567890124==')
  assert.notEqual(original.sha256, data(alt).sha256)
  assert.ok(deliveryOnly(original, data(alt)))
  for (const s of [
    alt.replace('50万', '51万'),
    alt.replace('function c', 'function d'),
    alt + 'extra',
    alt + alt,
    alt.replace(b, a),
    alt.replace('main.js', 'next.js'),
  ]) {
    assert.ok(!deliveryOnly(original, data(s)))
  }
  assert.ok(!deliveryOnly(original, data(alt, 'https://example.org/')))
  assert.ok(!deliveryOnly(fingerprint(Buffer.from(alt)), fingerprint(Buffer.from(alt))))
})

test('財政融資の案内では末尾の既知の配信タグだけを区別し、本文・他のタグ・文字コードを見落とさない', () => {
  const text = Buffer.from([0xff, 0xee, ...Buffer.from('<p>金利は国債の流通利回りを基準に決定</p>')])
  const tag =
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=1&cb=414290976" async></script>'
  const page = (t: string, s = text) => Buffer.concat([s, Buffer.from(t + tail)])
  const expected = fiscalText(page(''))
  assert.equal(expected, fiscalText(page(tag)))
  assert.equal(expected, fiscalText(page(tag.replace('ns=1', 'ns=37'))))
  assert.equal(expected, fiscalText(page(tag.replace('414290976', '341'))))
  for (const variant of [
    tag + tag,
    tag.replace('Resource', 'Another'),
    tag + ' ',
    tag.replace('ns=1', 'ns=x'),
    tag.replace('719d34d31', '719d34d32'),
    tag.replace('414290976', '123x'),
  ])
    assert.notEqual(fiscalText(page(variant)), expected)
  assert.notEqual(fiscalText(page(tag, text.subarray(1))), expected)
  assert.notEqual(fiscalText(page(tag, Buffer.from('金利は年10%'))), expected)
})

test('広島市の2件は保存時の末尾のcbだけを復元する。本文・他パラメータ・別URLは除外しない', () => {
  const root = 'https://www.city.hiroshima.lg.jp/faq/koseki/1001558/'
  const script = (cb: string) =>
    `<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=1&cb=${cb}" async></script>`
  for (const [page, token] of [
    ['1001857', '1175747977'],
    ['1001860', '1123462654'],
  ]) {
    const url = root + page + '.html'
    const pinned = fingerprint(Buffer.from(content + script(token) + tail))
    const match = (text: string, where = url) => {
      const bytes = Buffer.from(text)
      return compareDownload(
        pinned,
        fingerprint(bytes),
        undefined,
        undefined,
        undefined,
        restoreCityToken(where, bytes),
      )
    }
    const fresh = content + script('981650448') + tail
    assert.equal(match(content + script(token) + tail), 'identical')
    assert.equal(match(fresh), 'city-token')
    for (const other of [
      fresh.replace('平均', '通常'),
      fresh.replace('ns=1', 'ns=2'),
      fresh.replace('981650448', 'abc'),
      fresh.replace('981650448', '9876543210123'),
      fresh.trim(),
      content + script('3') + script('2') + tail,
      content + tail,
    ])
      assert.equal(match(other), 'changed')
    for (const page of [root + '1001858.html', url + '?x=1', url.replace('.lg.jp', '.lg.jp.example.org')])
      assert.equal(match(fresh, page), 'changed')
  }
})
test('広島市の退職FAQは連絡先表示に限って別の指紋を持ち、リンク以外の全バイトを比較する', () => {
  const link = (a: string, b: string) =>
    '<a href="/cdn-cgi/l/email-protection#' +
    a +
    '" class="mail"><span class="__cf_email__" data-cfemail="' +
    b +
    '">[email&#160;protected]</span></a>'
  const a = 'a'.repeat(62),
    b = 'b'.repeat(62)
  const wrap = (s: string) => '<article>給与から12回</article>' + s + '<footer>案内</footer>'
  const sample = (html: string, url = exitFaq) => ({
    ...fingerprint(Buffer.from(html)),
    deliverySha256: deliveryDigest(url, Buffer.from(html)),
  })
  const first = sample(wrap(link(a, b))),
    second = sample(wrap(link(b, a)))
  assert.equal(contactPages.size, 5)
  for (const url of contactPages) {
    const page = (s: string) => contactDigest(url, Buffer.from(s))
    assert.ok(page(wrap(link(a, b))))
    assert.equal(page(wrap(link(a, b))), page(wrap(link(b, a))))
    assert.notEqual(page(wrap(link(a, b))), page(wrap(link(a, b)).replace('12回', '11回')))
    assert.equal(contactDigest(url + '?other', Buffer.from(wrap(link(a, b)))), undefined)
  }
  assert.ok(first.deliverySha256)
  assert.notEqual(first.sha256, second.sha256)
  assert.ok(deliveryOnly(first, second))
  const html = wrap(link(b, a))
  for (const changed of [
    html.replace('12回', '11回'),
    html.replace('案内', '変更'),
    html.replace('mail"', 'link"'),
    html.replace('protected', 'protecTed'),
    html.replace('data-cfemail', 'data-cfvalue'),
    html.replace('#' + b, '#' + b.slice(1)),
    html.replace(a, 'G' + a.slice(1)),
    html.replace('href="/', 'href="https://example.org/'),
    html + '\r',
    link(a, b) + html,
    html.replace('span', 'mark'),
    html.replace('data-cfemail', 'onclick="x" data-cfemail'),
    html + '<script></script>',
  ])
    assert.ok(!deliveryOnly(first, sample(changed)))
  for (const other of [
    exitFaq + '?test',
    exitFaq.replace('1002962', '1002963'),
    exitFaq.replace('www.city.hiroshima.lg.jp', 'example.org'),
  ]) {
    assert.equal(sample(html, other).deliverySha256, undefined)
  }
})

test('広島市5ページの既知の末尾タグに限り配信値を復元し、それ以外の全バイトを保つ', () => {
  const script = (cache: string, ns = 1) =>
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=' +
    ns +
    '&cb=' +
    cache +
    '" async></script>'
  const head = '本文 5月31日\n',
    end = '</body>\r\n</html>\n'
  const live = head + script('823') + end
  const restored = (url: string, text: string) => restoreContactCache(url, Buffer.from(text)).toString()
  const original = head + script('1084753417') + end
  assert.equal(restored(exitFaq, live), original)
  for (const url of contactPages) {
    const pinned = restored(url, live)
    assert.notEqual(pinned, live)
    assert.equal(restored(url, head + script('7392104685') + end), pinned)
    assert.equal(restored(url, pinned), pinned)
    assert.equal(
      restored(url, head + script('823', 2) + end) === pinned,
      url.endsWith('/1002967.html') || url.endsWith('/1003139.html'),
    )
    for (const text of [
      live.replace('5月', '6月'),
      live + '追記',
      live.replace('src=', 'href='),
      head + script('823', 3) + end,
      head + script('22') + script('823') + end,
      live.replace('ns=1', 'ns=1&extra=1'),
      live.replace('cb=823', 'cb=1234567890123'),
      live.replace('cb=823', 'cb=abc'),
      live.replace('719d', '719e'),
      live.replace(' async', ' defer'),
      live.replace('</body>', '</body> '),
      live.trim(),
      head + end,
    ])
      assert.notEqual(restored(url, text), pinned)
    assert.equal(restored(url + '?different', live), live)
  }
})

test('住民税などのFAQ32件は所定の末尾タグだけが変わる場合に限り比較用の指紋を維持する', () => {
  assert.equal(taxGuidePages.size, 32)
  const tag =
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=1&cb=123" async></script>'
  const article = '徴収の方法\n'
  const end = '</body>\n</html>\n'
  const plain = Buffer.from(article + end)
  const sha = createHash('sha256').update(plain).digest('hex')
  for (const url of taxGuidePages) {
    assert.ok(!contactPages.has(url))
    assert.equal(taxGuideDigest(url + '?v=2', plain), undefined)
    const of = (s: string) => taxGuideDigest(url, Buffer.from(s))
    assert.equal(of(article + end), sha)
    for (const n of [1, 2, 3, 4]) {
      assert.equal(of(article + tag.replace('ns=1&cb=123', 'ns=' + n + '&cb=0') + end), sha)
    }
    for (const change of [
      tag + tag,
      tag.replace('123"', '1234567890123"'),
      tag.replace('ns=1', 'ns=5'),
      tag.replace('&cb=', '&x=&cb='),
      tag.replace('async', 'defer'),
      tag.replace('src="/', 'src="//example.org/'),
      tag + ' ',
    ])
      assert.notEqual(of(article + change + end), sha)
    for (const s of [
      article.trim() + tag + end,
      tag + article + end,
      article + tag + end.trim(),
      '市' + article + tag + end,
    ])
      assert.notEqual(of(s), sha)
  }
  for (const u of contactPages) assert.equal(taxGuideDigest(u, plain), undefined)
})

test('鳥取県の個別ページで固定長の非表示フォーム2項目だけの差を区別する', () => {
  const tag = (name: string, n: number) =>
    `<input type="hidden" name="${name}" id="${name}" value="${'A'.repeat(n)}" />`
  const form =
    '警音器 ' +
    tag('__VIEWSTATE', 348) +
    ' ' +
    tag('__EVENTVALIDATION', 240) +
    ' ' +
    tag('__VIEWSTATEGENERATOR', 8)
  const digest = (html: string, url = bellPage) => bellPageDigest(url, Buffer.from(html))
  const expected = digest(form)
  assert.ok(expected)
  assert.equal(digest(form.replace(/A{240}/g, 'B'.repeat(240))), expected)
  assert.notEqual(digest(form.replace('警音器', '灯火')), expected)
  assert.notEqual(digest(form.replace(/A{8}" \/>$/, '12345678" />')), expected)
  assert.equal(digest(form, bellPage + '?extra'), undefined)
  for (const x of [
    form + form,
    form.replace('hidden', 'text'),
    form.replace('AAA', 'AAAA'),
    form.replace('AAA', '&<>'),
    form.replaceAll('__EVENTVALIDATION', '__EVENT'),
  ])
    assert.equal(digest(x), undefined)
})

test('厚労省の3ページで同じフォント定義の並び替えだけを区別する', () => {
  const faces = ['400', '500', '700', '900'].flatMap((w) =>
    Array.from(
      { length: 121 },
      (_, i) =>
        "@font-face {font-family:'Zen Kaku Gothic New';font-style:normal;font-weight:" +
        w +
        ';src:url(/cf-fonts/s/zen-kaku-gothic-new/5.2.7/' +
        i +
        '/' +
        w +
        '/normal.woff2);unicode-range:U+2000-2010;font-display:swap;}',
    ),
  )
  const page = (rows: string[]) => '<style type="text/css">' + rows.join('') + '</style><p>3要素</p>'
  const raw = page(faces),
    alt = page(faces.toReversed())
  assert.equal(workFontPages.size, 5)
  for (const url of workFontPages) {
    const read = (s: string) => {
      const b = Buffer.from(s)
      return { ...fingerprint(b), deliverySha256: deliveryDigest(url, b) }
    }
    const expected = read(raw)
    assert.ok(expected.deliverySha256)
    assert.ok(deliveryOnly(expected, read(alt)))
    for (const s of [
      alt.replace('3要素', '4要素'),
      alt.replace('2000', '1000'),
      alt.replace('/120/', '/125/'),
      alt.replace('/10/', '/11/'),
      alt.replace('400', '401'),
      alt.replace('swap', 'hide'),
      page(faces.slice(1)),
      alt.replace('}</style>', '}a{color:red}</style>'),
      alt + raw,
    ])
      assert.ok(!deliveryOnly(expected, read(s)))
    assert.equal(deliveryDigest(url + '?preview', Buffer.from(raw)), undefined)
  }
})

test('警視庁の関連リンク欄だけを戻し、本文・外部リンク・対象外ページの変更を一致として扱わない', () => {
  const url = 'https://www.keishicho.metro.tokyo.lg.jp/faq/koutuanzen/mynumber.html'
  const frame = (items: string[]) =>
    Buffer.from(
      [
        '本文',
        '<div class="lorecommend lobgbox">',
        '<h2><span class="lobox_img">このページを見ている人はこんなページも見ています</span></h2>',
        '<ul>',
        ...items,
        '</ul>',
        '</div>',
        '末尾',
      ].join('\n'),
    )
  const initial = [
    '<li class="pagelinkin"><a href="/menkyo/koshin/web.html"> 運転免許更新手続の完全予約制について</a></li>',
    '<li class="pagelinkin"><a href="/menkyo/oshirase/individual_number.html"> マイナンバーカードと運転免許証の一体化について</a></li>',
    '<li class="pagelinkin"><a href="/menkyo/oshirase/update.html"> マイナンバーカード更新関連</a></li>',
  ]
  const stored = fingerprint(frame(initial))
  const latest = [...initial].reverse()
  const live = frame(latest)
  const compare = (bytes: Buffer) =>
    compareDownload(
      stored,
      fingerprint(bytes),
      undefined,
      undefined,
      undefined,
      undefined,
      restorePoliceLinks(url, bytes),
    )
  const expiry = 'https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshin/jisyu_hennou/shikko_kohu.html'
  const proof = frame([
    '<li class="pagelinkin"><a href="/menkyo/koshin/koshin/koshin02_2.html"> 申請用写真及び持参写真のご案内</a></li>',
    '<li class="pagelinkin"><a href="/menkyo/koshin/koshin/disaster.html"> 令和2年7月豪雨により被災された方へ</a></li>',
    '<li class="pagelinkin"><a href="/menkyo/koshin/koshin/koshin02.html"> 運転免許試験場での更新手続</a></li>',
  ])
  assert.deepEqual(restorePoliceLinks(expiry, live), fingerprint(proof))
  assert.notDeepEqual(restorePoliceLinks(expiry, Buffer.from('追加' + live.toString())), fingerprint(proof))
  assert.notDeepEqual(restorePoliceLinks(url, live), fingerprint(proof))
  assert.equal(compare(live), 'police-links')
  assert.equal(compare(frame(initial)), 'identical')
  for (const s of ['本文', '末尾', '<ul>', 'このページを見ている人'])
    assert.equal(compare(Buffer.from(live.toString().replace(s, '追記' + s))), 'changed')
  assert.equal(restorePoliceLinks(url, frame(latest.slice(1))), undefined)
  assert.equal(restorePoliceLinks(url + '?other', live), undefined)
  assert.equal(restorePoliceLinks(url.replace('keishicho', 'other'), live), undefined)
  assert.equal(restorePoliceLinks(url, Buffer.concat([live, live])), undefined)
  for (const link of ['https://example.org/', '//example.org/path', '/a/../', '/b/" name="'])
    assert.equal(compare(Buffer.from(live.toString().replace('href="/', 'href="' + link))), 'changed')
})

test('神戸市のFAQは定型の3か所以外の本文、フォーム、出典URLの違いを見落とさない', () => {
  const part = (v: string) =>
    Buffer.from(
      [
        '本文',
        '<meta name="csrf-token" content="' + v + '" />',
        '<link href="/stylesheets/style.css?' + v + '" media="all" rel="stylesheet" type="text/css" />',
        '<input type="hidden" name="authenticity_token" value="' + v + '" autocomplete="off" />',
        '末尾',
      ].join('\n'),
    )
  const sample = part('a'.repeat(86))
  const digest = (v: Buffer) => localTaxDigest(localTaxFaq, v)
  assert.ok(digest(sample))
  assert.equal(digest(sample), digest(part('-'.repeat(86))))
  assert.equal(localTaxDigest(localTaxFaq + '/', sample), undefined)
  for (const v of ['a'.repeat(85), '.'.repeat(86), 'a'.repeat(87)]) assert.equal(digest(part(v)), undefined)
  assert.equal(digest(Buffer.concat([sample, sample])), undefined)
  assert.notEqual(digest(sample), digest(Buffer.from(sample.toString().replace('本文', '別文'))))
  assert.equal(
    digest(Buffer.from(sample.toString().replace('autocomplete="off"', 'autocomplete="on"'))),
    undefined,
  )
})
test('転出届FAQは指定したスクリプトの配信値だけを戻して保存版と比較', () => {
  const page = 'https://www.digital.go.jp/policies/moving_onestop_service/faq-01'
  const body = (q: string) =>
    Buffer.from(
      '本文\n<script src="/themes/custom/gov_theme_base_2023/build/assets/js/common.js?' +
        q +
        '" type="module"></script>\n末尾',
    )
  const base = fingerprint(body('tqf6pm')),
    sample = body('abcdef')
  const restore = (b: Buffer) => restoreMovingAsset(page, b)
  assert.deepEqual(restore(sample), base)
  assert.equal(restoreMovingAsset(page + '/', sample), undefined)
  assert.equal(restore(body('abcde')), undefined)
  assert.equal(restore(body('a/-dcf')), undefined)
  assert.equal(restore(Buffer.concat([sample, sample])), undefined)
  assert.notDeepEqual(restore(Buffer.from(sample.toString().replace('本文', '変更'))), base)
})

test('交通事故証明書のFAQで観測した一つの非表示フォーム値だけを比較から分ける', () => {
  const digest = (html: string, url = accidentFaq) => publishedPage(url, Buffer.from(html))
  const template = (val: string) =>
    '<p>証明書の申請</p><input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="' + val + '" />'
  const a = template('A'.repeat(127392)),
    b = template('b'.repeat(128452))
  assert.ok(digest(a))
  assert.equal(digest(a), digest(b))
  assert.notEqual(digest(a), digest(b.replace('申請', '再申請')))
  for (const x of [
    a + a,
    a.replace('hidden', 'text'),
    a.replace('AAAA', 'AA<A'),
    a.replace('AAAA', 'AAA'),
    a.replace('id="__', 'id="_'),
  ])
    assert.equal(digest(x), undefined)
  assert.equal(digest(a, accidentFaq + '?draft'), undefined)
})
test('静岡市の児童手当のページで末尾に一つだけ付いた配信タグを本文から分ける', () => {
  const digest = (html: string, url = supportPage) => publishedPage(url, Buffer.from(html))
  const script =
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=1&cb=1234" async></script>'
  const page = (s: string) => '<html><body>生計費を負担' + s + '</body>\n</html>\n'
  const a = page(script)
  assert.ok(digest(a))
  assert.equal(digest(a), digest(page('')))
  assert.equal(digest(a), digest(a.replace('1&cb=1234', '2&cb=0')))
  assert.notEqual(digest(a), digest(a.replace('負担', '分担')))
  for (const s of [
    script + script,
    script + '追加',
    script.replace('ns=1', 'ns=3'),
    script.replace('1234', '123x'),
  ])
    assert.equal(digest(page(s)), undefined)
  assert.equal(digest(a, supportPage + '?draft'), undefined)
})

test('群馬県警・広島県警の車庫案内と静岡市の住民票案内は配信タグなしの記録と比較し、本文や属性の差を検出する', () => {
  const url = 'https://www.police.pref.gunma.jp/28658.html'
  const body = '車庫の適用地域　平成12年6月1日<a href="/file">手続</a>'
  const trailer =
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=2&cb=493706984" async></script></body>\n</html>'
  const pinned = fingerprint(Buffer.from(body + '</body>\n</html>'))
  const compare = (s: string, u = url) => {
    const bytes = Buffer.from(s)
    return compareDownload(pinned, fingerprint(bytes), withoutTrailingScript(bytes, u))
  }
  const live = body + trailer.replace('ns=2&cb=493706984', 'ns=3&cb=429481383')
  for (const page of gunmaUntagged) {
    assert.equal(compare(live, page), 'trailing-script')
    assert.equal(compare(live.replace('ns=3', 'other=3'), page), 'changed')
    assert.equal(compare(live.replace('手続', '書類'), page), 'changed')
  }
  const hiroshima = 'https://www.pref.hiroshima.lg.jp/site/police/055-05505-hokan.html'
  const shizuoka = 'https://www.city.shizuoka.lg.jp/s8436/s013606.html'
  assert.equal(compare(live, shizuoka), 'trailing-script')
  assert.equal(compare(live.replace('手続', '手数料'), shizuoka), 'changed')
  assert.equal(compare(live.replace('719d', '619d'), shizuoka), 'changed')
  assert.equal(compare(live, hiroshima), 'trailing-script')
  assert.equal(compare(live.replace('719d', '619d'), hiroshima), 'changed')
  assert.equal(compare(live), 'trailing-script')
  assert.equal(compare(live.replace('ns=3', 'ns=4').replace('429481383', '986483495')), 'trailing-script')
  for (const [a, b] of [
    ['6月', '7月'],
    ['/file', '/link'],
    ['ns=3', 'ns=abc'],
    ['cb=', 'c='],
    ['719d', '619d'],
    [' async', ' defer'],
    ['script>', 'script> '],
    ['429481383', '1234567890123'],
  ])
    assert.equal(compare(live.replace(a, b)), 'changed')
  assert.equal(compare(body + '</body>\n</html>'), 'identical')
  assert.equal(compare(live + '追加'), 'changed')
})

test('群馬県警の駐車監視員Q&Aは、本文・写真枚数・リンク・終端・スクリプトの属性の変更を検出する', () => {
  const digest = (s: string, u = gunmaFaq) => publishedPage(u, Buffer.from(s))
  const script =
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=5&cb=2112872421" async></script>'
  const doc = (s: string) => '<html><body><a href="/p">写真は1枚</a>' + s + '</body>\n</html>\n'
  const original = doc(script)
  const expected = digest(original)
  assert.ok(expected)
  assert.equal(expected, digest(doc('')))
  assert.equal(expected, digest(original.replace('ns=5&cb=2112872421', 'ns=1&cb=5')))
  assert.equal(digest(original, gunmaFaq + '?v=2'), undefined)
  for (const [a, b] of [
    ['1枚', '2枚'],
    ['/p', '/q'],
    ['写真', '本人写真'],
    ['\n', '\r\n'],
    ['719d', '119d'],
    ['cb=', 'no='],
    ['ns=5', 'ns=bad'],
    ['async', 'defer'],
  ])
    assert.notEqual(digest(original.replace(a, b)), expected)
  for (const bad of [
    doc(script + script),
    doc(script + ' '),
    original + '追記',
    doc(script.replace('2112872421', '2112872421987')),
  ])
    assert.equal(digest(bad), undefined)
})

test('名古屋市の道路2ページだけで所定の告知1件を分け、ほかの案内やリンクが変われば一致させない', () => {
  const head = '<h2>重要なお知らせ</h2>\n<ul>\n'
  const msg =
    '<li><a href="/kurashi/todokede/1007833/1007834/1007837.html">マイナポータルの緊急メンテナンスによるオンライン転出届・転入届（転居届）の停止について</a></li>\n'
  const end = '<li>市の案内</li>\n</ul>\n立看板の手続'
  const expected = fingerprint(Buffer.from(head + end))
  for (const u of [
    'https://www.city.nagoya.jp/kurashi/douro/1014724/1014725.html',
    'https://www.city.nagoya.jp/kurashi/douro/1015622/1015646/1015648.html',
  ]) {
    const compare = (s: string, url = u) => beforeMaintenance(url, Buffer.from(s))
    const live = head + msg + end
    assert.deepEqual(compare(live), expected)
    for (const bad of [
      msg + head + end,
      head + msg + msg + end,
      live.replace('h2', 'h1'),
      live.replace('7837', '7838'),
      live.replace('告', '別告') + '別の告知',
      live.replace('立看板', '車両'),
      live.replace('緊急', '臨時'),
    ])
      assert.notDeepEqual(compare(bad), expected)
    assert.equal(compare(live, u + '?v=1'), undefined)
  }
})
test('配信用タグのある公的ページのうち指定URLに限定し、リンク・空白・本文は残す', () => {
  const open = '<html><body><a href="/form">申告</a>'
  const close = '</body>\n</html>\n'
  const tag =
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=2&cb=122" async></script>'
  for (const url of guideFooters) {
    const digest = (s: string, u = url) => publishedPage(u, Buffer.from(s))
    const v = open + tag + close
    const body = digest(open + close)
    assert.ok(body)
    assert.equal(digest(v), body)
    assert.equal(digest(v.replace('2&cb=122', '11&cb=0')), body)
    for (const bad of [
      open + tag + tag + close,
      open + tag + ' ' + close,
      v.replace('719d', '719e'),
      v.replace('122', '123x'),
      v.replace('/form', '/page'),
      v.replace('申告', '証明'),
    ])
      assert.notEqual(digest(bad), body)
    assert.equal(digest(v, url + '/another'), undefined)
  }
  const old = Buffer.from(open + tag.replace('2&cb=122', '1&cb=773832327') + close)
  const b = Buffer.from(open + close)
  assert.deepEqual(guideContactBytes(payrollContact, b), old)
  assert.deepEqual(guideContactBytes(payrollContact + '?old', b), b)
  assert.notDeepEqual(guideContactBytes(payrollContact, Buffer.from(open + '追記' + close)), old)
  for (const url of insurerDelivery) assert.equal(deliveryDigest(url, b), undefined)
})
test('厚労省の健診等の案内は端末別コメントの有無以外の違いを検出する', () => {
  for (const [url, blanks, prefix] of [
    [reportingRules, 0, ''],
    [paidExam, 0, ''],
    [workplaceGuide, 1, '\r\n\r\n'],
  ] as const) {
    const gap = '<!--\r\n\r\n-->'
    const raw = prefix + gap + ('本文' + gap + '<!---->').repeat(5) + '&#160;'.repeat(blanks)
    const f = (s: string) => restoreWageTemplate(url, Buffer.from(s))
    const restored = f(raw)
    assert.ok(restored)
    assert.notDeepEqual(f(raw.replace('本文', '追記')), restored)
    assert.equal(f(raw + '<!---->'), undefined)
    assert.equal(f(raw + '&#160;'), undefined)
  }
})

test('中野区の類似ページ欄は同一URLの確認済みの3版に限る。未確認の差分は通さない', () => {
  const a = {
    url: nakanoEnrollment,
    bytes: 30836,
    sha256: 'fc2205416cbdf4497ef7d46222dd589db56cf47c8e558b9ce389827d1a64d9b9',
  }
  const b = {
    url: nakanoEnrollment,
    bytes: 31691,
    sha256: '071388d0fdf5cae21a5d1db57be220867644e5282feb452616f9861c0db861a3',
  }
  const c = {
    url: nakanoEnrollment,
    bytes: 31814,
    sha256: '178a1ee930cc2f3d0e9f75f4a5504fdff6ee3c131a01329929cb0e549ad5143e',
  }
  for (const alt of [a, b]) {
    assert.ok(reviewedEnrollment(alt, c))
    assert.ok(reviewedEnrollment(c, alt))
    assert.ok(!reviewedEnrollment(alt, { ...c, bytes: c.bytes - 1 }))
    assert.ok(!reviewedEnrollment(alt, { ...c, sha256: c.sha256.slice(0, 63) + '0' }))
    assert.ok(!reviewedEnrollment(alt, { ...c, url: c.url + '?version=1' }))
  }
  assert.ok(!reviewedEnrollment(c, c))
  assert.ok(reviewedEnrollment(a, b))
  assert.ok(reviewedEnrollment(b, a))
  for (const other of [
    a,
    { ...b, bytes: a.bytes },
    { ...b, sha256: '9'.repeat(64) },
    { ...b, url: b.url + '?other' },
  ]) {
    assert.ok(!reviewedEnrollment(a, other))
    assert.ok(!reviewedEnrollment(other, a))
  }
})
test('群馬県警の国外運転免許証の案内は同じURLの確認済みの2つのHTMLだけを区別して認める', () => {
  const a = {
    url: gunmaPermit,
    bytes: 26449,
    sha256: '75d611850e1b6ddc556c0094b8f91d703dded5fee2fb5a1681472e37a577f07b',
  }
  const b = {
    url: gunmaPermit,
    bytes: 22499,
    sha256: '50476f30751bc643f29f4f2e22aca36254bebebdde6842f0b73108e2edcaf780',
  }
  for (const [x, y] of [
    [a, b],
    [b, a],
  ]) {
    assert.equal(reviewedPermit(x, y), true)
    assert.equal(reviewedPermit(x, x), false)
    for (const mismatch of [
      { ...y, url: y.url + '?alt=1' },
      { ...y, bytes: x.bytes },
      { ...y, sha256: 'a'.repeat(64) },
    ])
      assert.equal(reviewedPermit(x, mismatch), false)
  }
})

test('群馬県警の国外免許案内は末尾の指定配信タグ1つだけを除き、残りが確認した版のときだけ許可', () => {
  const a = {
    url: gunmaPermit,
    bytes: 26449,
    sha256: '75d611850e1b6ddc556c0094b8f91d703dded5fee2fb5a1681472e37a577f07b',
  }
  const compact = { bytes: 22499, sha256: '50476f30751bc643f29f4f2e22aca36254bebebdde6842f0b73108e2edcaf780' }
  const sample = {
    url: gunmaPermit,
    bytes: 22632,
    sha256: 'acdbc53ffc219aaac0ac085ba0875079bb4bf74f7b5bd06f813f30435e5ea802',
  }
  assert.equal(reviewedPermit(a, sample), false)
  assert.equal(reviewedPermit(a, sample, compact), true)
  assert.equal(reviewedPermit(a, { ...sample, url: sample.url + '?ref=1' }, compact), false)
  assert.equal(reviewedPermit(a, sample, { ...compact, bytes: 22498 }), false)
  assert.equal(reviewedPermit(a, sample, { ...compact, sha256: '0'.repeat(64) }), false)
  const script =
    '<script type="text/javascript" src="/_Incapsula_Resource?SWJIYLWA=719d34d31c8e3a6e6fffd425f7e032f3&ns=6&cb=889959451" async></script>'
  const body = (s: string) => Buffer.from('<html><body>有効期限' + s + '</body></html>')
  assert.deepEqual(withoutTrailingScript(body(script), gunmaPermit), fingerprint(body('')))
  for (const s of [
    script.replace('ns=6', 'ns=A'),
    script.replace('889959451', '2x3'),
    script.replace('_Incapsula_Resource', 'other'),
    script + '追記',
  ])
    assert.equal(withoutTrailingScript(body(s), gunmaPermit), undefined)
  assert.notDeepEqual(withoutTrailingScript(body(script + script), gunmaPermit), fingerprint(body('')))
})

test('交通事故証明書の申請方法は確認済みの2版のみ。FAQ、第三の値、ずれたサイズとも区別する', () => {
  const a = {
    url: accidentApplication,
    bytes: 122591,
    sha256: 'fcf852fd58448c166e33c6780669dd0b47737793a3bfebe5e076c19c78e317c9',
  }
  const b = {
    url: accidentApplication,
    bytes: 123651,
    sha256: 'b3a2c1c68d07d8e446f76859da7787aa620db1c4b595fc999fe253caa5cc827d',
  }
  assert.ok(reviewedApplication(a, b))
  assert.ok(reviewedApplication(b, a))
  assert.ok(!reviewedApplication(a, a))
  for (const key of [a, b]) {
    const other = key === a ? b : a
    for (const change of [
      { url: accidentFaq },
      { url: key.url + '?extra' },
      { sha256: key.sha256.slice(1) + '0' },
      { bytes: key.bytes - 1 },
      { bytes: other.bytes },
    ]) {
      assert.ok(!reviewedApplication({ ...key, ...change }, other))
      assert.ok(!reviewedApplication(other, { ...key, ...change }))
    }
  }
  assert.equal(
    publishedPage(
      accidentApplication,
      Buffer.from(
        '<input type="hidden" name="__VIEWSTATE" id="__VIEWSTATE" value="' + 'A'.repeat(63848) + '" />',
      ),
    ),
    undefined,
  )
})

test('西東京市のFAQ入替と広島市の通勤手当FAQ配信値はURL、ハッシュ、サイズが揃った2版だけを認める', () => {
  for (const [fn, url, bytesA, shaA, bytesB, shaB] of [
    [
      reviewedPension,
      pensionCollection,
      38006,
      '30fd5a78f6f4362b28526f663e7b548c0d3dd66fda08d2402b832fe23c1fc48b',
      38080,
      '13af2254c822d19d55f6f96b376eb37fe75e17a3ef8ec70203a08ec952d77798',
    ],
    [
      reviewedCommuting,
      commutingGuide,
      46573,
      'fc8af71a6bc392a0f248efa0f2d9bf761a83abc54d18b348beaf576e6621ec18',
      46573,
      'cc1173c931c3fc8c4d2dd7de79fecaa7f3b67332edb8b69ddc7389dd140deada',
    ],
  ] as const) {
    const a = { url, bytes: bytesA, sha256: shaA },
      b = { url, bytes: bytesB, sha256: shaB }
    assert.ok(fn(a, b))
    assert.ok(fn(b, a))
    assert.ok(!fn(b, b))
    assert.ok(!fn(a, { ...b, url: url + '?v=1' }))
    assert.ok(!fn({ ...a, bytes: bytesA + 1 }, b))
    assert.ok(!fn(a, { ...b, sha256: 'd' + shaB.slice(1) }))
  }
})
