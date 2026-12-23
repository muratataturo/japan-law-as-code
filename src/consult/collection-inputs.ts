import type { Facts } from '../engine.ts'
import { yen } from '../router/inputs.ts'
import { calendar } from './dates.ts'

const unsafe =
  /訂正|取り?消|不確か|未定|[~〜→]|概算で|だいたい|合算|たぶん|仮に|およそ|では(?:なく|な[いか]|ありませ)|じゃ(?:なく|な[いか])|(?:住んで|住んだことが|住所が|確認済みで|もらって|受け取って)(?:いな|な[いか]|いませ|ありませ)|[0-9]件(?:分|あります|です|[、。!?]|$)|別の人|違う人|それぞれの人|夫婦で|夫と妻|2人分|二人分|[/／]月|毎月の|[0-9]人の分/
const person = /(?:妻|夫|母|父|親|家族|配偶者|他人|祖父母|子ども|子供|息子|娘)(?:に|は|の|が|も|分)/
const less =
  /(?:月額|前回|年収|所得税|保険料|以前|去年|前年度?|昨年度?|先月|現金|利子|申告|固定資産税|退職金|事業税|納付済|滞納|各回|1回|1期|増加|減額|増額|の差|個人年金|遺族|障害|想定|見込|およそ|約|ほぼ)[^、;。!?]{0,9}$/
const signs = String.raw`(?:は|:|=|が|を|で)?`
const whole = String.raw`([\d,万億千百]+)円(?!が?\d件|の?予定|な(?:ら|のであれば)|ではな|ずつ|程度|ぐらい|くらい|前後|以上|以下|未満|超|台|から|の場合|弱|強|または|とか|に変更|増|減|多|少|[とやか、,][\d,億万千百]+円|かも|差|の差)`
const result = (q: string, tag: RegExp) => {
  // Omitted 円 is accepted only at a complete 万 boundary. No shortening
  // of malformed, fractional or approximate amounts to a matching suffix.
  q = q.replace(/(\d万)(?=[、。!?;]|です(?:[、。!?]|$)|$)/g, '$1円')
  const entries = [...q.matchAll(new RegExp('(?:' + tag.source + ')' + signs + whole, 'g'))]
  if (entries.length !== 1) return
  const [match] = entries
  if (less.test(q.slice(0, match.index))) return
  const value = yen(match[1])
  if (value !== undefined && value <= 1e9) return value
}
const paid =
  /(?:前年(?:度)?|昨年度?|前の年度|前の年|去年)(?:の)?(?:(?:公的)?年金(?:に係る|分)?の?)?(?:(?:住民税|市県民税|特別徴収|年金特別徴収)の?)?(?:年税額|年額の税額|年金分の年税額)/
const amount =
  /(?:(?:開始年度|初年度|今年度|当年度|今年)の?)?(?:(?:公的)?年金(?:分|に係る住民税|特別徴収)の?)?(?:(?:住民税|市県民税)(?:の)?(?:年金分の?)?)?年税額/
const multi =
  /所得税の?(?:年税額|年額)|事業税|固定資産税|自動車税|2年度|別の年度|[今当]年(?:度)?と前年度|市民税だけ|県民税だけ/
export function collectionFacts(id: string, q: string): Facts {
  const f: Facts = {}
  if (!q || unsafe.test(q) || person.test(q) || multi.test(q)) return f
  const set = (key: string, v: string | number | undefined) => {
    if (v !== undefined) f[key] = v
  }
  if (id === 'resmatch') {
    if (/旧通知|旧年度|当初通知|変更前|変更後|更正|転出前|転出後|前年度|昨年度|旧住所/.test(q)) return f
    // Do not use the tax on one source as the annual assessment. A missing
    // collection method remains unanswered until the user confirms zero.
    set(
      'billed',
      result(
        q,
        /(?:^|[、。!?;]|(?<!(?:給与|給料|年金|特別徴収|天引き|普通徴収)(?:分)?(?:の|からの)?[市区町村]?)[市区町村住県]民税(?:の)?|全体の?|通知(?:書)?(?:の|にある|記載の)?|通知(?:書)?に記載の?)(?:年税額|合計年税額|年間税額)/,
      ),
    )
    set(
      'payrollTax',
      result(
        q,
        /(?:給与|給料)(?:から(?:の)?|の)?(?:天引き|特別徴収)(?:分|額|税額)?(?:(?:の|は|が)?(?:合計額?|年税額|年額|総額))?/,
      ),
    )
    set(
      'pensionTax',
      result(
        q,
        /(?:公的)?年金(?:から(?:の)?|の)?(?:天引き|特別徴収)(?:分|額|税額)?(?:(?:の|は|が)?(?:合計額?|年税額|年額|総額))?/,
      ),
    )
    set(
      'directTax',
      result(
        q,
        /(?:普通徴収(?:分|額|税額)?(?:(?:の|は|が)?(?:合計額?|年税額|年額|総額))?|納付書(?:分|の?(?:合計額?|年額|年間合計|全期分))|自分で納める(?:分|年額))/,
      ),
    )
    if (
      /給与.{0,9}(?:年金|天引き)と年金(?:天引き)?(?:の)?合計|(?:給与|年金)から月|月額|毎月|1回あたり|[1-4]期分/.test(
        q,
      )
    )
      return {}
  } else if (id === 'resstart' || id === 'resprior') {
    if (/変更前|変更後|更正|給与分|退職金分|給与天引き|年税額の合計/.test(q)) return f
    if (id === 'resprior') set('priorAnnual', result(q.replace(/円から(?=仮(?:特別)?徴収)/g, '円で'), paid))
    else if (!/(?:前年度?|昨年度?|去年|前年分|給与天引き|普通徴収の年税額)/.test(q))
      set('startAnnual', result(q, amount))
  } else if (id === 'resqual') {
    // Never take today's age or the statutory figure in a question as a fact.
    const ages = [
      ...q.matchAll(
        /(?<!\d|前年|昨年|去年|来年|前年度|次年度)4月1日(?:時点の満年齢|現在|時点|の時点|の満年齢)?(?:で|に|の|は|が|での)?(?:満)?(\d{1,3})歳(?!から|以上|未満|以下|になる|の人|まで|程度|前後|だと|と\d)/g,
      ),
    ]
    if (ages.length === 1 && Number(ages[0][1]) <= 130 && !/(?:19|20)(?!26)\d\d年4月1日/.test(q))
      set('ageApril', Number(ages[0][1]))
    if (!/複数|2種類|2つの|障害年金|遺族年金/.test(q))
      set(
        'benefitYear',
        result(
          q,
          /(?:老齢(?:基礎|厚生)?年金|対象の?(?:老齢)?年金(?:給付|等)?)(?:は|が|の)?(?:年額|年に|年間)/,
        ),
      )
    if (
      !/対象外|対象ではない|対象でない/.test(q) &&
      /介護保険料(?:について)?(?:の|は|が)?特別徴収の?対象(?:だと|と|で)?確認済/.test(q)
    )
      set('careTarget', 'yes')
    if (/介護保険料(?:について)?(?:の|は|が)?特別徴収の?対象外(?:だと|と|で)?確認済/.test(q))
      set('careTarget', 'no')
  } else if (id === 'resmove') {
    const locations = [
      ...q.matchAll(
        /(?<!\d|前年|昨年|来年)4月1日(?:の時点|現在|時点)?(?:に|の|には|は)?(?:の?住所(?:地)?[がは]?)?(旧住所(?:地)?|元の市|前の市|転出元|新住所(?:地)?|転出先|転居先|転入先)(?:[。!?、;]|で[すし]|に住|に住所|$)/g,
      ),
    ]
    if (locations.length === 1 && !/住民票だけ|届出のみ|不明|わから|[0-9]{4}年4月1日.{0,8}年4月1日/.test(q))
      set('residenceApril', /旧住所|元の市|前の市|転出元/.test(locations[0][1]) ? 'old' : 'new')
  } else if (id === 'resadjust') {
    const days = [
      ...q.matchAll(
        /(?<!届いた|送達|発行|の到着)(?:市区町村の?|自治体の?)?(?:本徴収の?)?(?:税額の?)?変更(?:日|の適用日)(?:は|が|:|=)?(\d{4}(?:年\d\d?月\d\d?日|[-/]\d\d?[-/]\d\d?))(?!に届|頃|くらい|以降|まで|から|と\d)/g,
      ),
    ]
    if (
      days.length === 1 &&
      !/(?:生年月日|通知日|変更届|カードの|給与の|届いた|郵送|受取日|到着日|口座の|年度の切替|支給日の|転居先|住所の?)変更日|変更日.{0,25}(?:受け取|到着|届いた|か不明|前後|の翌日)/.test(
        q,
      )
    )
      set('revisedOn', calendar(days[0][1], ''))
    set('oldOct', result(q, /(?:変更前|当初)(?:通知)?の?10月分/))
    const initial = q.replace(
      /((?:変更前|当初)(?:通知)?の?10月分(?:は|が|:|=)?[\d,万千百]+円[、,])12月分((?:は|が|:|=)?[\d,万千百]+円[、,])((?:翌年?)?2月分)/g,
      '$1当初の12月分$2当初の$3',
    )
    set('oldDec', result(initial, /(?:変更前|当初)(?:通知)?の?12月分/))
    set('oldFeb', result(initial, /(?:変更前|当初)(?:通知)?の?(?:翌年?)?2月分/))
    set(
      'newAutumn',
      result(
        q,
        /(?:変更後の?本徴収(?:額|税額|分)?の?(?:合計額?|総額)|本徴収(?:分)?の?変更後の?(?:合計額?|総額))/,
      ),
    )
  }
  return f
}
export function currentAnnual(q: string) {
  if (
    unsafe.test(q) ||
    multi.test(q) ||
    person.test(q) ||
    /給与天引き|普通徴収分|変更[前後]|所得税|保険料|別件/.test(q)
  )
    return
  return result(q, /(?:今年度|当年度|今年|本年度)(?:の)?(?:(?:公的)?年金分の?)?(?:住民税の?)?年税額/)
}
export const collectionReplies: Record<string, Record<string, string[]>> = {
  'resmatch.applicability': {
    standard: ['同じ人・年度・自治体で最新の通知を確認済み', '3区分を同じ人と年度と自治体で確認済み'],
    review: ['月額しかわからない', '自治体が違う', '年度が違う', '変更前の金額'],
  },
  'resstart.applicability': {
    standard: ['初年度で2期と3回', '初年度の通常の5回'],
    review: ['継続年度', '再開の状況が不明', '転出あり'],
  },
  'resprior.applicability': {
    standard: ['前年度から継続で通常の3回', '前年に本徴収ありで4月から3回'],
    review: ['今年から開始', '仮徴収が中止'],
  },
  'resqual.receiving': {
    yes: ['前年も4月1日も対象の老齢年金を受給'],
    none: ['前年は年金なし', '4月1日は受給なし'],
    other: ['複数の年金', '種類が不明'],
  },
  'resqual.careTarget': {
    yes: ['介護保険料の特別徴収の対象と確認済み'],
    no: ['介護保険料の特別徴収の対象外と確認済み'],
    other: ['対象か不明'],
  },
  'resqual.conditions': {
    yes: ['同一住所で課税あり通常どおり支給'],
    away: ['4月1日は転出済み'],
    no: ['年金分の課税なし'],
    other: ['支給停止中'],
  },
  'resmove.applicability': {
    standard: ['1月1日は旧住所で仮徴収通知後に転出1回'],
    review: ['通知前に転出', '複数回転居'],
  },
  'resmove.residenceApril': {
    old: ['4月1日は旧住所', '元の市', '転出元'],
    new: ['4月1日は新住所', '転居先', '転出先'],
    unknown: ['4月1日の住所が不明'],
  },
  'resadjust.applicability': {
    standard: ['2026年度の当初通知後で変更日は確認済み'],
    review: ['変更日が不明', '通知の到着日しかわからない'],
  },
}
