import { fieldError, type Rule, type Facts } from '../engine.ts'
import { employerAmount } from '../router/tax-list.ts'
import { filingIds } from '../router/filing.ts'
import { smallNumbers } from './numbers.ts'
import { salaryFacts, yenAmount } from './plan/salary-input.ts'

// Every amount needs its own subject and explicit unit. Do not turn sales
// into profit, or use another employer's pay as outside income.
function amount(s: string, label: string) {
  const re = new RegExp(
    '(?:' +
      label +
      ')(?:の合計(?:額)?|合計(?:額)?)?(?:は|が|:|=|で|を)?(?:年額|年間|額面)?([0-9〇零一二三四五六七八九十百千万億]+(?:,[0-9〇零一二三四五六七八九十百千万億]+)*(?:円|万|億))',
    'g',
  )
  const hits = [...s.matchAll(re)]
  if (hits.length !== 1) return
  const hit = hits[0]
  if (
    /(?:月(?:の|額)?|過去の|仮の|見込(?:み)?の|昨年の|他の人の|税引き?後の|(?:夫|妻|本人以外|友人|父|母|子|親)の|世帯の|希望|手取り|退職後の|前職の|見積|見込み)$/.test(
      s.slice(0, hit.index).slice(-6),
    ) ||
    /^(?:[0-9〇零一二三四五六七八九十百千万億.円%半]|ずつ|前後|程度|ほど|ぐらい|くらい|程|の例|未満|以上|超|不足|から|を超|では|じゃ|台|強|弱|(?:か|と|や|,|、)\d|より|にし|を目標|希望|の予定|を目指|に増|に減|だった場合|と仮定|払っ|だけ増|\/|毎月|月額)/.test(
      s.slice(hit.index + hit[0].length),
    )
  )
    return
  return yenAmount(hit[1])
}
export function filingFacts(rule: Rule, s: string, facts: Facts) {
  const id = rule.id
  if (!filingIds.has(id)) return
  function put(key: string, v?: number | string) {
    if (v !== undefined && !fieldError(rule.fields[key], v) && !Object.hasOwn(facts, key)) facts[key] = v
  }
  if (
    /例え?ば|たとえば|仮定|見込|想定|予定額|おそらく|希望|たぶん|目標|変更前|前年度|どちらか|概算で|比較した|夫婦|働き方を変え|(?:夫|妻|夫婦|配偶者|父親?|母親?|子供|子ども|友人|同僚|娘|息子)の(?:給与|年収|年俸|年金|所得|売上)|二人で|それぞれの年収/.test(
      s,
    )
  )
    return
  if (id === 'fileday') {
    const hits = [...s.matchAll(/(?<![\d,])(?:令和([1-9]\d?)|(\d{4}))年分/g)]
    if (hits.length === 1 && !/来年分|昨年分|去年分|前年分|どの年|複数年|何年分|19\d\d年分/.test(s)) {
      const [, era, year] = hits[0]
      put('incomeYear', era ? 2018 + Number(era) : Number(year))
    }
    if (/還付(?:を受けるためだけの|だけの|のみの|のみで|だけで)申告|還付申告だけ/.test(s))
      put('returnKind', 'refund')
    else if (/通常の(?:所得税の)?確定申告で(延長|特例)なし/.test(s)) put('returnKind', 'ordinary')
    return
  }
  if (/昨年|前年|去年|来年|二年分|年分ずつ|予想|別人|見積/.test(s)) return
  if (id === 'payfile' || id === 'yearadjust') {
    const separate =
      /[2-9二三四五六七八九]か?所|[2-9二三四五六七八九](?:ヶ所|カ所|箇所|社)|副業先|従たる|年末調整されなかった|ダブルワーク|掛け持ち|転職|本業と副業|前職|合算|世帯|扶養内|給与(?:以外)?の?副収入|勤務先が複数|別(?:の)?会社/
    const mixed = /年金|家賃|不動産|副業|副収入|事業|売上|売り上げ|手取り(?:の|で)?年収|フリーランス|自営業/
    const allPay = amount(s, '給与収入総額|全(?:勤務先|社)の給与収入|年間の給与収入の合計|給与収入の合計')
    const single = amount(s, '(?:会社の|本業の)?給与年収|給与収入|(?:給与|給料)の?年額|年間の?給与(?:収入)?')
    const assumed = !mixed.test(s) && !separate.test(s) ? salaryFacts(s).gross : undefined
    const gross =
      !employerAmount.test(s) &&
      !separate.test(s) &&
      !/給与(?:収入|年収).{0,12}(?:給与収入|年収)|給与所得控除後|税引後|手取り年収|非居住者|個人事業の|月給|毎月|月額|社会保険料を引いた/.test(
        s,
      )
        ? (single ?? (typeof assumed === 'number' ? assumed : undefined))
        : undefined
    if (id === 'yearadjust') {
      put('adjustPay', amount(s, '主な勤務先(?:の|での)給与収入|年末調整の対象となる給与(?:収入)?') ?? gross)
      if (
        /扶養控除等申告書(?:は|を)?(?:提出済|提出しました|提出した|出しました|出した)/.test(s) &&
        !/未提出|期限後|間に合わ/.test(s)
      )
        put('adjustForm', 'filed')
      if (/扶養控除等申告書(?:を|は)?未提出/.test(s)) put('adjustForm', 'missing')
      return
    }
    put('filingPay', allPay ?? gross)
    put(
      'filingOther',
      amount(
        s,
        '給与(?:・|と|や)退職所得以外の所得|給与と退職所得以外の所得|給与以外の所得の合計|副業(?:分|の)?所得の合計|ほかの所得の合計|他の所得の合計',
      ),
    )
    if (
      !/配当|年金|家賃|退職所得|不動産|ほかに|他に|副業が複数|複数の副業|ほかにも|事業所得|株式|赤字|賃貸|給与の副業|アルバイト|別の所得|(?:[、。とやも]|それ以外の)雑所得(?:は|が|の|:)?(?:[0-9一二三四五六七八九十百千万]+[万億円])|他の所得(?:は|が)?[0-9]+[万億円]/.test(
        s,
      )
    ) {
      put(
        'filingOther',
        amount(
          s,
          '副業(?:の|による)?(?:雑所得|所得)|給与以外の所得|副業(?:の)?経費(?:を)?引いた後の(?:所得|利益)',
        ),
      )
      if (/給与(?:所得)?(?:と退職所得)?以外の所得(?:は|が)?(?:ない|なし|ありません)/.test(s))
        put('filingOther', 0)
    }
    put('secondPay', amount(s, '年末調整されなかった(?:従たる)?給与(?:収入)?|従たる給与収入'))
    put('filingCredits', amount(s, '150万円判定で引ける所得控除|指定の所得控除の合計'))
    const clear = /すべて源泉徴収の対象(?:で|、)?例外なし/.test(s)
    if (
      clear &&
      /[1一](?:か|ヶ|箇|カ)?所からの給与|勤務先(?:は|が)?[1一]社(?:のみ|だけ)/.test(s) &&
      !separate.test(s)
    )
      put('filingCase', 'one')
    if (clear && /[2二](?:か|ヶ|箇|カ)?所からの給与|勤務先(?:は|が)?[2二]社/.test(s))
      put('filingCase', 'many')
  }
  if (id === 'pensionfile') {
    if (!/手取り|非課税|個人年金|障害年金|遺族年金|月額|毎月/.test(s))
      put(
        'filePension',
        amount(s, '公的年金(?:等)?(?:収入|の?年額|は年|が年|の?年間収入)|年金(?:収入|の年額)'),
      )
    put('pensionOther', amount(s, '公的年金(?:等)?(?:に係る雑所得)?以外の所得|年金以外の所得'))
    if (
      /公的年金(?:等)?(?:は|が)?すべて(?:日本の)?源泉徴収の対象(?:です|で、|であり|[。、]|$)/.test(s) &&
      !/外国|海外/.test(s)
    )
      put('pensionKind', 'source')
    if (/日本の?源泉徴収(?:の)?対象外の外国(?:の)?公的年金/.test(s)) put('pensionKind', 'abroad')
  }
  if (
    id === 'townfile' &&
    !/仮に|すれば|したら|場合|すると|もし|未申告|訂正|修正|期限後|更正|していない|追加|申告漏れ|まだ申告|所得の一部|しましたか|済み?ですか|したか/.test(
      s,
    )
  ) {
    if (
      /(?:全(?:て|部)の所得|副業(?:の所得)?も)(?:を|を含めて|合わせて|あわせて|まとめて)?(?:所得税の)?確定申告(?:は|を)?(?:済み?|しました|した)/.test(
        s,
      )
    )
      put('localReturn', 'sent')
    if (
      /確定申告は(?:しない|せず|しません)(?:で|、|し|。)?住民税(?:の申告)?(?:も|は)?(?:まだ|未申告)/.test(s)
    )
      put('localReturn', 'none')
  }
  if (id === 'onestop') {
    const counts = [
      ...smallNumbers(s).matchAll(/(?<![.0-9,+−\-])(\d+)(?:つの|か所の)?(?:自治体|団体|市区町村|市町村)/g),
    ]
    if (
      counts.length === 1 &&
      !/ずつ|同じ|累計|増や|のうち|あと\d|追加|予定|(?:自治体|団体|市区町村|市町村)(?:から|になったら|を超|か\d|と\d|や\d|まで|以内|なら|ほど|程度|前後|未満|以上|以下|超)/.test(
        s,
      )
    )
      put('recipients', Number(counts[0][1]))
    if (
      !/しな|せず|しません|しない|やめ|場合|したら|すれば|すると|かも|まだ|(?:^|[。、])もし|不要|必要|するか|しますか|したか|しましたか|済み?ですか|するの|考え|取りやめ|撤回/.test(
        s,
      )
    ) {
      if (
        /(?:所得税の)?確定申告(?:は|も|を)?(?:済み?|しました|した[。、]|する予定|します[。、]|を行った)/.test(
          s,
        )
      )
        put('filingRoute', 'income')
      else if (/住民税(?:の)?申告(?:を)?(?:済み?|しました|した[。、]|する予定|します[。、])/.test(s))
        put('filingRoute', 'local')
    }
  }
  if (
    id === 'sideprofit' &&
    !/赤字額|経費を引い|家事按分|利益では|月額|毎月|月ごと|年金|事業(?:収入|所得)|法人/.test(s)
  ) {
    put(
      'sideSales',
      amount(s, '(?:副業|雑所得)(?:で|の)?(?:売り?上げ?|総収入(?:金額)?|収入)|(?:^|[、。])売り?上げ?'),
    )
    put('sideCosts', amount(s, '(?:副業の)?(?:必要)?経費'))
    if (/副業(?:の所得)?(?:は|が)?(?:総合課税の)?雑所得(?:です|と確定|で確定)/.test(s))
      put('sideKind', 'ordinary')
  }
}
export const filingReplies: Record<string, Record<string, string[]>> = {
  'payfile.filingCase': {
    one: ['1か所で源泉徴収の対象で例外なし', '1社だけで源泉徴収の対象で例外なし'],
    many: ['2社とも源泉徴収の対象で例外なし', '2か所とも源泉徴収の対象で例外なし'],
    special: ['源泉徴収対象外', '同族会社の役員の例外あり'],
  },
  'pensionfile.pensionKind': {
    source: ['すべて源泉徴収の対象', '全て日本で源泉徴収対象'],
    abroad: ['源泉徴収対象外の外国年金あり'],
    unusual: ['年金の種類を未確認'],
  },
  'townfile.localReturn': {
    sent: ['すべて確定申告済み', '副業も確定申告済み'],
    none: ['確定申告はせず住民税もまだ', 'どちらもしない'],
    exception: ['追加の控除あり', '訂正あり'],
  },
  'townfile.localIncome': {
    onlypay: ['給与のみで支払報告あり'],
    side: ['課税対象の副業の雑所得あり'],
    various: ['給与と公的年金の両方'],
    unreported: ['支払報告なし'],
  },
  'yearadjust.adjustSituation': {
    year: ['年末まで勤務で例外なし'],
    joined: ['転職して前職分確認済みで年末まで勤務'],
    separate: ['従たる給与', '副業先の給与'],
    retired: ['退職済み', '前職分が未確認'],
  },
  'yearadjust.adjustForm': {
    filed: ['提出済み', '提出済', '出しました', '提出した', '提出しました'],
    missing: ['未提出', '出していません', '提出していない'],
  },
  'onestop.filingRoute': {
    none: ['申告不要で両方しない'],
    income: ['確定申告をします', '確定申告します', '確定申告済み', '確定申告する'],
    local: ['住民税を申告する', '住民税申告済み'],
    must: ['確定申告が必要'],
  },
  'onestop.noticeState': {
    all: ['全部申請済みで変更なし', '手続き全て完了'],
    missing: ['未申請', 'まだ申請していない'],
    mismatch: ['通知先が違う'],
  },
  'sideprofit.sideKind': {
    ordinary: ['総合課税の雑所得', '公的年金以外の雑所得'],
    payroll: ['給与', '給料', '給与所得'],
    business: ['事業所得', '不動産所得'],
    mixed: ['複数の区分', '分離課税'],
  },
  'fileday.returnKind': {
    ordinary: ['通常の申告で延長なし', '通常の確定申告で延長なし'],
    refund: ['還付のみ', '還付申告のみ', '還付だけ'],
    special: ['出国', '準確定申告', '振替納税'],
  },
}
