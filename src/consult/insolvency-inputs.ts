import { insolvencyIds } from '../router/insolvency.ts'
import { getRule } from '../registry.ts'
import { fieldError, type Facts } from '../engine.ts'
import { yen } from '../router/inputs.ts'
import { labelledFacts } from './labels.ts'
import { normalizeDates } from './dates.ts'
import { quantityWords } from './numbers.ts'

export const insolvencyReplies: Record<string, Record<string, string[]>> = {
  'fundcase.employment': {
    worker: ['労働者で退職済み', '従業員で退職した', 'パートで退職済み'],
    still: ['在職中', '働いています', 'まだ辞めてない', '今も勤務中'],
    independent: ['労働者ではないと確認済み'],
    other: ['役員', '船員', '委託契約'],
  },
  'fundcase.business': {
    yes: ['労災適用で1年以上', '適用事業で1年以上'],
    short: ['1年未満', '1年に満たない'],
    no: ['適用事業でないと確認済み'],
  },
  'fundcase.failure': {
    court: ['破産手続開始決定', '破産決定済み', '再生手続の開始決定', '開始決定が出た'],
    recognized: ['事実上の倒産認定済み', '監督署長の認定済み'],
    pending: ['申立中', '行方不明', '夜逃げ', '閉鎖しただけ'],
    none: ['決定も認定もない'],
  },
  'fundsize.industry': {
    general: ['一般産業', '製造業', '建設業'],
    wholesale: ['卸売業', '卸売'],
    retail: ['小売業', '小売'],
    service: ['サービス業'],
  },
  'fundsize.organization': {
    owner: ['個人', '個人事業主'],
    corporation: ['法人', '株式会社', '有限会社'],
  },
  'fundend.origin': {
    court: ['破産申立日', '申立日', '破産の申立て'],
    deFacto: ['認定申請日', '最初の認定申請'],
    official: ['職権で決定'],
    other: ['区別できない'],
  },
  'fundwhen.filing': {
    claim: ['破産の決定日', '破産決定', '破産手続開始決定日'],
    recognized: ['倒産認定後の請求', '監督署長の認定日', '認定後の請求'],
    recognition: ['倒産の認定申請', '認定申請', '退職後の認定申請'],
  },
  'funditem.wageType': {
    salary: ['定期賃金', '基本給', '毎月の残業代', '毎月の通勤手当'],
    exit: ['規程の退職金', '規定の退職金'],
    bonus: ['ボーナス', '賞与'],
    dismissal: ['解雇予告手当'],
    interest: ['延滞利息', '遅延利息'],
    expense: ['旅費の精算', '経費精算', '税金の還付'],
  },
  'fundsum.accounting': {
    total: ['合計', '合計額', '総額', '合計で'],
    parts: ['内訳', '分けて', '別々に', '内訳で'],
    other: ['対象を確認'],
  },
  'fundsum.verified': {
    standard: ['確認した', '確認済み', '対象を確認済み'],
    review: ['未確認', '賞与を含む'],
  },
  'paylate.kind': {
    wage: ['給与', '給料', '賃金', '退職後の給料'],
    grant: ['退職金', '退職手当'],
    other: ['在職中'],
  },
  'paylate.exception': {
    standard: ['例外なし', '途中の支払も例外もなし', 'どちらもない'],
    review: ['例外あり', '破産決定', '一部支払あり'],
  },
  'fundtax.payment': {
    fund: ['国の立替払', '機構からの立替払', '立替払金'],
    retiring: ['退職手当', '退職金'],
    notice: ['解雇予告手当'],
    salary: ['会社が払った給料', '会社からの通常の給与'],
  },
  'fundtax.declaration': {
    absent: ['未提出', '出していない', '提出なし', '提出してない'],
    submitted: ['提出した', '提出済み', '出しました'],
    classify: ['所得区分', '区分だけ', '分類だけ'],
  },
}

export function discardedFund(id: string, facts: Facts, key: string, changed: boolean) {
  if (!insolvencyIds.has(id)) return []
  const inactive = new Set(getRule(id)?.inactive?.(facts) ?? [])
  if (changed) {
    if (id === 'fundwhen' && key === 'filing') inactive.add('trigger')
    if (id === 'fundend' && key === 'origin') inactive.add('petition')
    if (id === 'fundsize' && key === 'organization') inactive.add('capital')
    if (id === 'funditem' && key === 'wageType') inactive.add('due')
    if (id === 'fundsum' && ['accounting', 'wageOwed', 'exitOwed', 'arrears'].includes(key))
      inactive.add('verified')
    if (id === 'fundtax' && key === 'payment') {
      inactive.add('paymentYen')
      inactive.add('declaration')
    }
  }
  return [...inactive].filter((k) => Object.hasOwn(facts, k))
}

// Each capture belongs to a labelled role. Repeated labels, ranges and
// omitted units are never resolved by taking the first number in a message.
export function insolvencyFacts(id: string, input: string, today: string): Facts | undefined {
  if (!insolvencyIds.has(id)) return
  const q = quantityWords(normalizeDates(input.normalize('NFKC').replace(/\s/g, '')) ?? '')
  const facts: Facts = {}
  const rule = getRule(id)!
  const add = (k: string, v: string | number | undefined) => {
    if (v !== undefined && rule.fields[k] && !fieldError(rule.fields[k], v)) facts[k] = v
  }
  if (
    id === 'fundsum' &&
    !/例えば|仮に|見込|予定|訂正|ではなく|じゃなく|2人分|二人|A社|B社|親の退職|別の会社|(?:歳|才)(?:から|か|または|もしくは|以上|以下|超|未満|だとしたら|前後|ごろ|頃|程度|くらい|[~〜])|(?:約|およそ)\d+[歳才]|\d+[歳才][、,/・または或い同]\d+[歳才]|\d+[歳才](?:ではなく|でなく)/.test(
      q,
    )
  ) {
    const ages = [
      ...q.matchAll(
        /(?:基準)?退職(?:時点|日|時)(?:の)?(?:年齢|満年齢)?(?:は|が|に|:)?(?:満)?(\d{1,3})[歳才]|(?<!\d)(\d{1,3})[歳才](?:で|での)退職/g,
      ),
    ]
    if (ages.length === 1 && !/(?:夫|妻|父|母|上司|家族|息子|娘|兄|姉)の?(?:基準)?退職/.test(q))
      add('ageAtExit', Number(ages[0][1] ?? ages[0][2]))
  }
  if (
    !q ||
    /例えば|仮に|仮定|試しに|見込|もしか|かもしれ|だとすると|予定|らしい|訂正|取消|訂し|じゃな|でなく|ではな|ではありませ|違う|[~〜]|(?<!資本金)または|もしくは|どちら|あるいは|[0-9](?:歳|才|[万億千百]?円|人|万|日)(?:、?か、?|と|から|ないし|または|又は|かもしくは|もしくは)[0-9]|[0-9](?:歳|才|人|[万億千百]?円|万)(?:以上|以下|未満|より|越|超|前後|以内|程度|くらい|ぐらい)|約[0-9]|およそ|二人|2人分|それぞれの会社|A社|B社|別の会社|前々職|他の勤務先/.test(
      q,
    )
  )
    return facts
  Object.assign(facts, labelledFacts(rule, q, today))
  const one = (key: string, choices: Record<string, RegExp>, text = q) => {
    const matches = Object.entries(choices).filter(([, re]) => re.test(text))
    if (matches.length === 1) add(key, matches[0][0])
  }
  const money = (key: string, mark: RegExp) => {
    const text =
      id === 'fundsum'
        ? q.replace(
            /([0-9][0-9,万億千百]*[万億])(?=(?:と|及び|・|が|の両方が|とも|いずれも)(?:退職金|退職手当|給料|給与|未払))/g,
            '$1円',
          )
        : q
    const matches = [
      ...text.matchAll(
        new RegExp(
          '(?:' +
            mark.source +
            ')(?:は|が|の|:|=|として|で|を)?(?:金)?([0-9][0-9,万億千百]*)(?:円|(?<=[万億])(?=[。、「!?]|$))(?!台|余|少し|程度|くらい|ぐらい|と仮定|から|ずつ|以上|以下|超|未満|[\\d.])',
          'g',
        ),
      ),
    ]
    if (matches.length === 1) add(key, yen(matches[0][1]))
  }
  const at = (key: string, role: RegExp) => {
    const days = [
      ...q.matchAll(
        new RegExp(
          '(?:' +
            role.source +
            ')(?:は|が|の|を|:|=)?(\\d{4})[年/-](\\d{1,2})[月/-](\\d{1,2})(?:日|(?=[^\\d]|$))(?!以降|以前|まで|ごろ|頃|前後|が候補)',
          'g',
        ),
      ),
    ]
    if (days.length === 1) {
      const [, y, m, d] = days[0]
      add(key, y + '-' + m.padStart(2, '0') + '-' + d.padStart(2, '0'))
    }
  }
  if (id === 'fundcase') {
    one('employment', {
      still: /まだ在職中|現在も働いて|まだ辞めていない/,
      worker:
        /(?:正社員|労働者|パート|アルバイト)(?:として|で)?(?:勤務(?:し|後))?(?:て)?退職(?:済|した|しました)/,
    })
    one('failure', {
      court: /破産手続開始(?:の)?決定(?:済|があっ|が出た|を受け|され)|特別清算開始命令が出た/,
      recognized: /監督署長.{0,10}事実上の倒産を認定(?:済|した)/,
      pending: /破産(?:手続)?(?:の)?申立て?中/,
    })
  }
  if (id === 'fundsize') {
    one('industry', {
      general: /製造業|建設業|一般産業/,
      wholesale: /卸(?:売|し売り)業/,
      retail: /小売業/,
      service: /サービス業/,
    })
    one('organization', { owner: /個人事業主|個人経営/, corporation: /法人|株式会社|有限会社|合同会社/ })
    const people = [
      ...q.matchAll(
        /(?:常時(?:使用する|雇用の|雇用している)?(?:従業員|労働者)?|常用労働者)(?:が|は|数は|数)?(\d+)人/g,
      ),
    ]
    if (people.length === 1) add('staff', Number(people[0][1]))
    money('capital', /資本金|出資総額|出資の総額/)
  }
  if (id === 'fundend' || id === 'funditem' || id === 'paylate') {
    at('left', /(?:基準)?退職日|退職した日/)
  }
  if (id === 'fundend') {
    one('origin', {
      court: /破産(?:手続開始)?(?:の)?申立て?日|裁判所への申立日/,
      deFacto: /最初の認定申請日|倒産の認定申請日/,
      official: /職権での破産手続開始決定日/,
    })
    if (facts.origin) at('petition', /申立て?日|認定申請日|職権での破産手続開始決定日/)
  }
  if (id === 'fundwhen') {
    one('filing', {
      recognition: /認定申請(?:の期限|はいつ|をいつ|を何|は何|の締|期限)|認定をいつまでに申請/,
      claim: /破産(?:手続き?開始)?(?:の)?決定(?:日|から|後)|裁判所の開始決定/,
      recognized: /倒産認定(?:日|から|後)|監督署長(?:による|の)認定(?:日|から|後)/,
    })
    if (facts.filing === 'recognition') at('trigger', /退職日/)
    if (facts.filing === 'claim') at('trigger', /破産(?:手続き?開始)?(?:の)?決定日|裁判所の開始決定日/)
    if (facts.filing === 'recognized') at('trigger', /倒産認定日|監督署長(?:による|の)認定日/)
  }
  if (id === 'funditem') {
    const items = q
      .split(/[。!?;]/)
      .filter(
        (c) =>
          !/^(?:退職金|未払[い]?(?:の)?給与|賃金|退職手当)の(?:遅延|延滞)利息/.test(c) ||
          /立て?替|含め|含ま/.test(c),
      )
    one(
      'wageType',
      {
        salary: /定期賃金|基本給|毎月の(?:通勤手当|残業代|給与)/,
        bonus: /ボーナス|賞与/,
        dismissal: /解雇予告手当/,
        interest: /遅延利息|延滞利息/,
        expense: /経費精算|実費精算/,
        exit: /規程に基づく退職金|規程上の退職手当/,
      },
      items.join('。'),
    )
    at('due', /支払[い]?期日|給料日/)
    at('demand', /(?:機構への|立替払[い]?の?)請求日/)
  }
  if (id === 'fundsum') {
    if (
      !/手取り|税引き後|(?:賞与|ボーナス|解雇予告手当|遅延利息|立替経費).{0,12}(?:込|含)|(?:内訳|含む|込み).{0,9}(?:賞与|ボーナス)|概算で|万円ずつ|差引前の総額|(?:家族|親|父|母|妻|夫|兄|弟|姉|妹|同僚|他人)の(?:給与|給料|未払|退職金|退職手当)|(?:万|円)(?:のうち|中|の内|分の一部)|一部(?:支払|入金|受領|支給)/.test(
        q,
      )
    ) {
      money(
        'arrears',
        /(?:対象(?:となる|の)?)?未払[い]?(?:賃金|給与)?(?:の)?(?:合計額?|総額)|対象の未払額|未払[い]?賃金額/,
      )
      // A conjunction with a shared predicate must explicitly state
      // non-payment of both amounts. A monthly salary alone isn't arrears.
      if (
        !/月給|月額|年収|年間|手取り|月の給料|毎月|給与収入|基本給|支給済|支払済|払われた|家族|妻の|夫の|父の|母の/.test(
          q,
        ) &&
        /(?:(?:給与|給料)[0-9,万億千百]+円?(?:、|と|及び|・)退職(?:手当|金)|退職(?:手当|金)[0-9,万億千百]+円?(?:、|と|及び|・)(?:給与|給料))[0-9,万億千百]+円?(?:が|の両方が|とも|いずれも|のいずれも)未払/.test(
          q,
        )
      )
        money('wageOwed', /(?:給料|給与)/)
      else
        money(
          'wageOwed',
          /(?:定期賃金|定期給与)(?:の未払[い]?額?)?|未払[い]?(?:の)?(?:給与|給料)(?!総額|合計)/,
        )
      if (
        !/(?:退職手当|退職金)[^。、!?]{0,19}(?:入金済|支払[い]?済|支給済|受け取っ|もらった|振り込まれた|払われた|払ってもらった|支給された)/.test(
          q,
        )
      )
        money('exitOwed', /(?:退職手当|退職金)(?:の未払[い]?額?)?/)
      if (facts.arrears !== undefined && (facts.wageOwed !== undefined || facts.exitOwed !== undefined)) {
        delete facts.arrears
        delete facts.wageOwed
        delete facts.exitOwed
      } else if (facts.arrears !== undefined) add('accounting', 'total')
      else if (facts.wageOwed !== undefined || facts.exitOwed !== undefined) add('accounting', 'parts')
    }
  }
  if (id === 'paylate') {
    one('kind', {
      grant: /退職金|退職手当/,
      wage: /未払[い]?(?:の)?(?:給与|賃金(?!立て?替)|給料)|退職後の(?:給与|賃金|給料)/,
    })
    at('due', /支払[い]?期日|給料日/)
    at('paid', /実際の支払[い]?日|支払った日|試算日|確認日/)
    money('principal', /未払[い]?(?:給料|賃金|給与)(?:額)?|未払[い]?の(?:給与|給料)|未払元本/)
  }
  if (id === 'fundtax') {
    if (
      /立て?替え?払額(?:の|と|にかかる|からの|から引かれる)(?:所得区分|源泉徴収|税金|所得税)/.test(q) &&
      !/退職金の源泉|退職手当の源泉|と退職金|と退職手当の税金/.test(q)
    )
      add('payment', 'fund')
    else
      one('payment', {
        fund: /国(?:から|による|の)立て?替え?払|未払[い]?賃金(?:の)?立て?替え?払|機構(?:から|の).{0,6}立替払|立替払金/,
        retiring: /(?<!死亡)退職手当|退職金(?!共済)|退職(?:時|したとき)の一時金/,
        notice: /解雇予告手当/,
        salary: /会社(?:が|から).{0,10}(?:通常の|直接).{0,3}(?:給料|未払[い]?給与)/,
      })
    one('declaration', {
      absent:
        /受給申告書(?:は|を)?(?:未提出|なし|出していない)|受給に関する申告書(?:は|を)?(?:出していない|未提出|提出していない)/,
      submitted: /受給(?:に関する)?申告書(?:は|を)?(?:提出済|出しました|提出した)/,
      classify: /所得区分だけ|何所得かだけ/,
    })
    if (/場合と|違い|提出したら|提出した場合|未提出なら|未提出の場合|出した場合|出さなかった場合/.test(q))
      delete facts.declaration
    if (
      facts.declaration === 'absent' &&
      !/手取り|控除後|税引後|差引後|年金として|見積|複数|前職|支給見込/.test(q)
    ) {
      if (facts.payment === 'retiring' && !/(?:立て?替|退職金控除|退職所得控除|未払|解雇予告手当)/.test(q))
        money('paymentYen', /支給額|(?:源泉徴収前の)?退職手当|退職金/)
      else if (facts.payment === 'notice' && !/未払|立て?替|退職金/.test(q))
        money('paymentYen', /解雇予告手当|支給額/)
      else money('paymentYen', /支給額|立替払額|源泉徴収前の退職手当/)
    }
  }
  for (const key of rule.inactive?.(facts) ?? []) delete facts[key]
  return facts
}
