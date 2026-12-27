import type { Facts } from '../engine.ts'
import { pensionReliefIds } from '../router/pension-relief.ts'
import { householdIds } from '../router/households.ts'
import { billingIds } from '../router/billing.ts'
import { calendar, normalizeDates } from './dates.ts'

// An adjacent label, not an order in the sentence, identifies the date.
// Conflicts leave the question blank. Neither "I applied" nor a posted
// letter establishes the day on which the office accepted it.
type Clues = Record<string, [RegExp, RegExp]>
const born: [RegExp, RegExp] = [
  /(?:生年月日|出生日|生まれた日)(?:は|が|:)?$/,
  /^(?:に)?(?:生まれ|産まれ|生れ|出生|誕生)/,
]
const joined: [RegExp, RegExp] = [
  /(?:健康保険|健保|社保|職場の保険|社会保険)(?:の)?(?:資格取得日|加入日)(?:は|が|:)?$/,
  /^(?:に|付で|から)(?:(?:会社|職場|勤務先|再就職先)の)?(?:健康保険|健保|社保|社会保険)(?:に加入|の資格を取得)/,
]
const clues: Record<string, Clues> = {
  careturn: { born },
  nhistart: {
    lostOn: [
      /(?:資格喪失日|扶養削除日|扶養を外れた日|扶養から外れた日)(?:が|は|:)?$/,
      /^(?:に|付で|から)?(?:(?:(?:家族|親|夫|妻)の)?扶養(?:から|を)(?:外れ|抜け|はずれ)|(?:健康保険|健保|社保)?(?:の)?資格(?:喪失|を失)|扶養削除)/,
    ],
  },
  nhiexit: { joinedOn: joined },
  volend: {
    volFrom: [
      /任意継続(?:の)?(?:資格取得日|加入日|開始日)(?:が|は|:)?$/,
      /^(?:に|から|付で)任意継続(?:を開始|に加入|の資格を取得)/,
    ],
    acceptedOn: [
      /(?:資格喪失|終了|やめる|脱退)(?:の)?申(?:し)?出(?:書)?(?:の)?受理日(?:が|は|:)?$/,
      /^(?:に|付で)?(?:保険者が)?(?:終了の?|資格喪失の?|脱退の?)?申(?:し)?出(?:書)?(?:を|が)?受理/,
    ],
    joinedOn: joined,
  },
  childmore: {
    born: [
      born[0],
      /^(?:に)?(?:(?:第(?:[2-9]|[二三四五六七八九])子|(?:[2-9]|[二三四五六七八九])人目|下の子)(?:が|を)?)?(?:生まれ|産まれ|生れ|出生|誕生|出産)/,
    ],
    applied: [
      /(?:増額(?:の)?申請|額改定(?:認定)?請求)(?:の)?(?:受理日|受付日|を受理された日)(?:が|は|:)?$/,
      /^(?:に|付で)?(?:増額(?:の)?申請|額改定(?:認定)?請求)(?:を|が)?(?:受理|受け付け)/,
    ],
  },
  childrank: { born, coveredDay: [/(?:対象月|基準日)(?:は|が|:)?$/, /^(?:時点|現在|の月分)/] },
  childdrop: {
    changedOn: [
      /(?:減額事由(?:の)?発生日|減額の理由が生じた日|減額の事由が発生した日)(?:は|が|:)?$/,
      /^(?:に)?減額(?:の)?(?:理由|事由)が(?:発生|生じ)/,
    ],
  },
}
export function householdFacts(id: string, raw: string): Facts | undefined {
  if (!householdIds.has(id) || billingIds.has(id) || pensionReliefIds.has(id)) return
  const normalized = normalizeDates(raw.normalize('NFKC').replace(/\s/g, ''))
  if (
    !normalized ||
    /間違|誤り|[~〜→]|では(?:なく|な[いか])|じゃ(?:なく|な[いか])|変(?:更|わるかも)|未定|かもしれ|たぶん|おそらく|または|訂正|別の人|別の日|取り?消|前後|仮に|だいたい|予定日|先月か|ごろ|ころ|頃|かどうか|年齢は仮|例えば|不正確|別件/.test(
      normalized,
    )
  )
    return {}
  let s = normalized
  if (id === 'careturn' && /子(?:供|ども)?の|子が|孫|娘|息子|赤ちゃん|児童手当|出産/.test(s)) return {}
  if (
    id === 'childmore' &&
    /(?:上の子|父|母|自分|夫|妻|私|受給者|第[1一]子)(?:は|の)?(?:生年月日|誕生日|出生日|[0-9]{4}年)/.test(s)
  )
    return {}
  if (
    id === 'childrank' &&
    /(?:下の子|父|母|自分|夫|妻|私|受給者|末っ子)(?:は|の)?(?:生年月日|誕生日|出生日|[0-9]{4}年)/.test(s)
  )
    return {}
  if (
    id === 'nhistart' &&
    /国保(?:の)?資格喪失|国民健康保険(?:の)?資格喪失|高齢者医療|年金の資格|介護保険の資格|雇用保険(?:の)?資格/.test(
      s,
    )
  )
    return {}
  if (
    (id === 'volend' || id === 'nhiexit') &&
    /国保の資格取得|夫婦で|父の|子の|親の資格|二人分|2人分/.test(s)
  )
    return {}
  if (
    (id === 'childmore' || id === 'volend') &&
    /未受理|受理(?:日)?(?:されていな|していな|されな|でき|される|せず|せん|しな|前|待ち|予定|が未定)|不受理|受け付けられな/.test(
      s,
    )
  )
    return {}
  const facts: Facts = {}
  if (id === 'childrank') {
    const months = [...s.matchAll(/(?<![0-9])([0-9]{4})年([0-9]{1,2})月分/g)]
    if (months.length > 1) return {}
    if (months.length === 1) {
      const [whole, y, m] = months[0]
      const v = calendar(y + '年' + m + '月1日', '')
      if (!v) return {}
      facts.coveredDay = v
      s = s.replace(whole, '対象月')
    }
  }
  const days = [
    ...s.matchAll(/(?<![\d.,/-])(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}[-/]\d{1,2}[-/]\d{1,2})(?![\d./-])/g),
  ]
  const roles = clues[id]
  if (days.length > Object.keys(roles).length || (id === 'volend' && days.length > 1)) return {}
  let rest = s
  for (const m of days) {
    const d = calendar(m[0], '')
    if (!d) return {}
    const left = s.slice(0, m.index),
      right = s.slice(m.index + m[0].length)
    if (
      /^(?:以前|以降|前|後|間|の翌|の前|から数えた|かも|では|でなく|か[0-9]|のはず|だと思|だったら|の予定)/.test(
        right,
      )
    )
      return {}
    const keys = Object.keys(roles).filter((k) => roles[k][0].test(left) || roles[k][1].test(right))
    if (keys.length !== 1 || Object.hasOwn(facts, keys[0])) return {}
    facts[keys[0]] = d
    rest = rest.replace(m[0], '')
  }
  if (/\d{4}年|\d+月\d+日|\d+[/-]\d+|一昨日|昨日|今日|明日/.test(rest)) return {}
  return facts
}
export const householdReplies: Record<string, Record<string, string[]>> = {
  'careturn.applicability': {
    standard: ['転居なしで年度末まで通常の月割り', '同じ市で年度末まで月割り'],
    review: ['転居あり', '住所地特例', '加入が中断'],
  },
  'nhistart.applicability': {
    standard: ['午前0時から市町村国保', '午前0時に国保に切り替え'],
    review: ['時刻不明', '他の保険に加入', '日中に資格を失った'],
  },
  'nhiexit.applicability': {
    standard: ['加入日から勤務先で給付あり', '加入日から被扶養者として給付あり'],
    review: ['給付が不明', '別の制度'],
  },
  'volend.applicability': {
    expires: ['2年間の満了', '2年で満了', '2年満了', '期間満了'],
    request: ['申出を受理済み', '本人の申出が受理された', '資格喪失申出書を受理済み'],
    employee: ['再就職で社保加入', '再就職で健康保険に加入', '勤務先の健康保険に加入した'],
    review: ['保険料未納', '75歳になった', '理由が複数'],
  },
  'childmore.applicability': {
    planning: ['通常の増額をこれから請求', '受給中でこれから増額請求', 'まだ請求していない'],
    standard: ['受給中で通常の増額請求を受理済み', '通常の額改定請求を受理済み'],
    review: ['新規認定', '公務員', '休日調整あり'],
  },
  'childrank.applicability': {
    standard: ['国内で受給中で月内の変化なし', '通常の個人受給で月内変化なし'],
    review: ['留学', '月内に変更あり', '未認定'],
  },
  'childrank.dailyCare': {
    yes: ['世話と保護をしている', '日常の世話と保護あり'],
    no: ['世話をしていない', '世話も保護もない'],
    unknown: ['判断できない', '世話の程度が不明'],
  },
  'childrank.livingCosts': {
    yes: ['私の負担なしでは生活水準を保てない', '受給者の収入が必要'],
    no: ['本人の収入だけで生活できる', '援助なしで生活水準を保てる'],
    unknown: ['負担が不明', '判断が難しい'],
  },
  'childdrop.applicability': {
    standard: ['年齢以外の減額で事由発生日も確認済み', '自立による減額と日付を確認済み'],
    review: ['就職しただけ', '受給終了', 'まだ未確認'],
  },
}
