import { fieldError, validDate, type Facts, type Rule } from '../engine.ts'
import { dayAfter } from '../rules/dates.ts'
import { smallNumbers } from './numbers.ts'

export function calendar(raw: string, today: string) {
  const s = normalizeDates(raw)
  if (!s) return
  if (s === '今日' || s === '本日') return today
  if (s === '昨日') return dayAfter(today, -1)
  if (s === '一昨日') return dayAfter(today, -2)
  if (s === '明日') return dayAfter(today)
  const parts = /^(\d{4})(年|\/|-)(\d{1,2})(月|\/|-)(\d{1,2})(日?)$/.exec(s)
  if (!parts || (parts[2] === '年' ? parts[4] !== '月' || !parts[6] : parts[2] !== parts[4] || !!parts[6]))
    return
  const result = parts[1] + '-' + parts[3].padStart(2, '0') + '-' + parts[5].padStart(2, '0')
  return validDate(result) ? result : undefined
}

// A date in the Japanese civil calendar, not a fiscal year. The demarcations and
// the two-digit input convention for Reiwa are documented in docs/classifier.md.
const eras = {
  昭和: ['1926-12-25', '1989-01-07'],
  平成: ['1989-01-08', '2019-04-30'],
  令和: ['2019-05-01', '2117-12-31'],
} as const

function pair(text: string) {
  const digits = smallNumbers(text)
  return /^\d{1,2}$/.test(digits) && Number(digits) > 0 ? Number(digits) : undefined
}

// Convert only complete tokens. Leave an invalid era in place so we can reject
// the entire date proposal rather than extracting a Gregorian-looking suffix.
export function normalizeDates(question: string) {
  const result = question.replace(
    /(昭和|平成|令和)([元一二三四五六七八九十\d]{1,3})年([一二三四五六七八九十\d]{1,3})月([一二三四五六七八九十\d]{1,3})日/g,
    (raw: string, name: keyof typeof eras, yy: string, mm: string, dd: string) => {
      const year = yy === '元' ? 1 : pair(yy)
      const month = pair(mm)
      const day = pair(dd)
      if (!year || !month || !day) return raw
      const [start, end] = eras[name]
      const y = Number(start.slice(0, 4)) + year - 1
      const date = y + '-' + String(month).padStart(2, '0') + '-' + String(day).padStart(2, '0')
      if (!validDate(date) || date < start || date > end) return raw
      return y + '年' + month + '月' + day + '日'
    },
  )
  if (/(?:明治|大正|昭和|平成|令和)(?:元|[一二三四五六七八九十〇零\d])/.test(result)) return
  return result
}

type Clue = { before: RegExp; after: RegExp }
const born = {
  before: /(?:生年月日|出生日|誕生日)(?:が|は|:)?$/,
  after: /^(?:に)?(?:生まれ|産まれ|生れ)/,
}
const learned = {
  before: /(?:処分(?:があったこと)?を知った(?:日|の)|知った(?:日|の))(?:が|は|:)?$/,
  after: /^(?:に|付で)?(?:処分(?:があったこと)?を)?知(?:った|りまし)/,
}
const proceedings = {
  made: {
    before: /(?:処分日|処分(?:が|の)あった日)(?:が|は|:)?$/,
    after: /^(?:に)?処分(?:があった|がありまし)/,
  },
  learned,
}
// Distinct clues for the dates of an event, receipt of information and dispatch.
// A date in the question alone is never treated as all of them.
const retired = {
  before: /(?:退職日|退職した日)(?:は|が|:)?$/,
  after: /^(?:付(?:け)?で|に)?(?:会社を)?退職(?!日から|金|後)/,
}
// The date of death is not automatically a date of knowledge. A tax or
// probate question can involve several people and a later discovery.
const known = {
  before: /(?:自分に)?相続(?:の開始|が始まったこと)?を知った(?:日|の)(?:は|が|:)?$/,
  after:
    /^(?:に)?(?:自分が)?(?:相続(?:の開始|が始まったこと)?を|相続人になった(?:ことを|と))知(?:った|りまし)/,
}
const moved = {
  after: /^(?:に)?(?:新しい住所|新住所|新居)に住み始め/,
}
const opened = {
  before: /(?:相続開始日|死亡日|亡くなった日)(?:は|が|:)?$/,
  after: /^(?:に)?(?:相続が始まった|相続開始|亡くなっ|死亡(?!を知った|の事実))/,
}
const ownStart = {
  before: /(?:本人|自分|私)の?育休開始(?:予定)?日(?:が|は|:)?$/,
  after: /^(?:に|から)(?:本人|自分|私)が育休/,
}
const childcareDates = {
  fromDay: {
    before: /(?:育児休業|育休)(?:の)?(?:初日|開始日)(?:が|は|:)?$/,
    after: /^(?:から|に)(?:育児休業|育休)(?:を開始|開始|に入)/,
  },
  throughDay: {
    before: /(?:育児休業|育休)(?:の)?(?:最終日|終了日)(?:が|は|:)?$/,
    after: /^(?:に|で)(?:育児休業|育休)(?:が|を)?終了/,
  },
}
const unitStart = {
  before: /(?:支給単位期間|支給期間)(?:の)?(?:初日|開始日)(?:が|は|:)?$/,
  after: /^(?:に|から)(?:最初の)?支給単位期間が始/,
}
const roles: Record<string, Record<string, Clue>> = {
  termnotice: {
    termEnd: {
      before: /(?:契約)?満了(?:日|予定日)?(?:は|が|:|を)?$/,
      after: /^(?:に|で|が|の)?(?:契約)?満了/,
    },
    termTold: {
      before: /(?:雇い?止めの?)?(?:予告日|通知日|予告を受けた日|通知を受けた日|予告|通知)(?:は|が|:)?$/,
      after: /^(?:に|が|の)?(?:会社から)?(?:雇い?止めの?)?(?:予告|通知)/,
    },
  },
  ticketdays: {
    ended: {
      before:
        /(?:やむを得ない(?:理由|事情|事由)|認められた(?:理由|事情|事由))(?:が|の)(?:やんだ|止んだ|解消した)日(?:は|が|:)?$/,
      after: /^(?:に)(?:認められた|やむを得ない)(?:理由|事情|事由)が(?:やんだ|止んだ|解消した)/,
    },
    toldOn: {
      before: /(?:告知日|告知を受けた日|青(?:切符|きっぷ|キップ)を受け取った日)(?:は|が|:)?$/,
      after:
        /^(?:に)?(?:(?:受け取った青切符|もらった青切符)|青(?:切符|きっぷ|キップ)を(?:もらっ|受け取|渡され)|(?:交通反則)?告知(?:書を受け取|を受け|された))/,
    },
    stated: {
      before: /(?:記載(?:された|の)?通告日|通告書(?:記載|に記載)の通告日|通告の日|通告日)(?:は|が|:)?$/,
      after: /^(?:が|と)?(?:記載の通告日|と記載された通告日)/,
    },
    received: {
      before:
        /(?:通告書(?:の受取日|を受け取った日|が届いた日)|(?:実際の|実際に)?受取日|配達日|到着日)(?:は|が|:)?$/,
      after: /^(?:に)?(?:(?:郵送|窓口|直接)で?)?(?:交通反則)?(?:通告書を受け取|通告書が届|通告を受けた)/,
    },
  },
  benefitend: { born },
  benefitdays: {
    fromDay: unitStart,
    throughDay: {
      before: /(?:支給単位期間|支給期間)(?:の)?(?:末日|終了日)(?:が|は|:)?$/,
      after: /^で支給単位期間が終了/,
    },
  },
  leavefile: {
    fromDay: {
      before: /(?:支給単位期間|支給期間|育児休業|育休)(?:の)?(?:初日|開始日)(?:が|は|:)?$/,
      after: /^(?:に|から)(?:最初の支給単位期間が始|育休を開始|育児休業を開始)/,
    },
  },
  carefile: {
    endDay: {
      before: /介護休業(?:の)?(?:最終日|終了日)(?:が|は|:)?$/,
      after: /^(?:で|に)介護休業(?:が|を)?終了/,
    },
  },
  leavepremium: childcareDates,
  leavebonus: {
    ...childcareDates,
    bonusDay: {
      before: /(?:賞与|ボーナス)(?:の)?(?:支給日|支払日)(?:が|は|:)?$/,
      after: /^に(?:賞与|ボーナス)(?:が|を)?支給/,
    },
  },
  motherpremium: {
    fromDay: {
      before: /(?:産前産後休業|産休|産前休業)(?:の)?(?:初日|開始日)(?:が|は|:)?$/,
      after: /^(?:から|に)産休(?:に入|を開始)/,
    },
    throughDay: {
      before: /(?:産前産後休業|産休|産後休業)(?:の)?(?:最終日|終了日)(?:が|は|:)?$/,
      after: /^(?:で|に)産休(?:が|を)?終了/,
    },
  },
  carepension: {
    born,
    applied: {
      before: /養育(?:期間の?)?特例の?申(?:し)?出日(?:は|が|:)?$/,
      after: /^に養育(?:期間の?)?特例を申/,
    },
  },
  schoolstart: { born },
  nurseage: { born },
  parentend: { born },
  parentplus: {
    born,
    partner: {
      before: /(?:配偶者|妻|夫)の?育休(?:初日|開始日)(?:は|が|:)?$/,
      after: /^(?:に|から)(?:配偶者|妻|夫)が育休/,
    },
    planned: ownStart,
  },
  parentnotice: {
    applied: { before: /育休の?申(?:し)?出日(?:が|は|:)?$/, after: /^に(?:会社に)?(?:育休を)?申し?出/ },
    planned: ownStart,
  },
  careinfo: {
    workerBirth: {
      before: /(?:社員|従業員|労働者|本人)の?生年月日(?:が|は|:)?$/,
      after: /^生まれの?(?:従業員|社員|労働者)/,
    },
  },
  renounce: { known },
  lastreturn: { known },
  estatefile: { known },
  giftperiod: { opened },
  giftadd: { opened },
  legitime: {
    opened,
    discovered: {
      before: /(?:侵害を知った日|侵害を認識した日)(?:は|が|:)?$/,
      after: /^(?:に)?(?:遺留分の?)?侵害を知(?:った|りまし)/,
    },
  },
  landheir: {
    known,
    acquired: {
      before: /(?:土地|不動産|家|建物)の(?:所有権の)?取得を知った日(?:は|が|:)?$/,
      after: /^(?:に)?(?:土地|家|不動産|建物)の(?:所有権の)?取得を知(?:った|りまし)/,
    },
  },
  landdivide: {
    divided: {
      before: /遺産分割(?:の)?(?:成立日|が成立した日)(?:は|が|:)?$/,
      after: /^(?:に)?遺産分割が成立/,
    },
  },
  landname: {
    changed: {
      before: /(?:住所|氏名|名称)(?:の)?変更日(?:は|が|:)?$/,
      after: /^(?:に)?(?:住所|氏名)が変わっ/,
    },
  },
  movein: {
    occurred: {
      before: /(?:転入日|新住所に住み始めた日|引っ?越し(?:た日|日))(?:は|が|:)?$/,
      after: moved.after,
    },
  },
  movewithin: {
    occurred: {
      before: /(?:転居日|新住所に住み始めた日|引っ?越し(?:た日|日))(?:は|が|:)?$/,
      after: moved.after,
    },
  },
  moveout: {
    leaving: {
      before: /(?:転出日|旧住所を離れる日)(?:は|が|:)?$/,
      after: /^(?:に)?(?:転出(?:した|します|する)(?!日)|旧住所を離れ)/,
    },
    submitted: {
      before: /転出届(?:を出す|を出した|の届出|の提出)日(?:は|が|:)?$/,
      after: /^(?:に)?転出届を(?:出す|出しま|出した|提出)/,
    },
  },
  household: {
    occurred: {
      before: /世帯(?:主)?(?:の)?変更日(?:は|が|:)?$/,
      after: /^(?:に)?世帯(?:主)?を(?:変更|分離|合併)/,
    },
  },
  childage: { born },
  copay: {
    born,
    serviceDay: { before: /(?:受診日|診療日)(?:は|が|:)?$/, after: /^(?:に)?(?:受診|診療を受け)/ },
  },
  maternity: {
    expectedBirth: {
      before: /(?:出産予定日|お産の予定日)(?:は|が|:)?$/,
      after: /^(?:が|の|に)?(?:出産予定日|出産予定(?:で|だった|の|[、。!?]))/,
    },
    actualBirth: {
      before: /(?<!予定)(?:実際の)?出産日(?:は|が|:)?$/,
      after: /^(?:に)?(?:実際に)?出産(?!予定|手当|育児|一時金)/,
    },
  },
  voluntary: { retired },
  nhi: { retired },
  benefitlimit: {
    trigger: {
      before: /(?:対象日|出産日|休業日|労務不能日|診療日)(?:は|が|:)?$/,
      after: /^(?:に)?(?:受診しま|休んだ分|出産した分)/,
    },
  },
  childrequest: {
    eventDay: {
      before: /(?:出生日|転出予定日|生まれた日)(?:は|が|:)?$/,
      after: /^(?:に)?(?:生まれ|出生(?!届)|転出予定)/,
    },
    applied: {
      before: /(?:申請日|受理日|認定請求日)(?:は|が|:)?$/,
      after: /^(?:に)?(?:児童手当を)?(?:申請(?:し|[、。!?])|受理|認定請求)/,
    },
  },
  pensionstart: { born },
  adult: { born, on: { before: /(?:基準日|確認日|判定日)(?:が|は|:)?$/, after: /^(?:の)?(?:時点|現在)/ } },
  election: {
    born,
    on: { before: /(?:選挙期日|投票日|選挙日)(?:が|は|:)?$/, after: /^(?:が|の)(?:選挙|投票日)/ },
  },
  registry: { on: born },
  appeal: proceedings,
  suit: proceedings,
  'court-day': {
    end: {
      before: /(?:調整前の(?:期日|期限|末日)|本来の(?:期限|末日)|期間の末日)(?:が|は|:)?$/,
      after: /^が(?:本来の期限|期間の末日)/,
    },
  },
  cooling: {
    start: { before: /(?:起算日)(?:が|は|:)?$/, after: /^が起算日/ },
    sent: {
      before: /(?:通知(?:を発した日|の発送日)|通知を送った日)(?:が|は|:)?$/,
      after: /^(?:に)?(?:解約の)?通知を(?:出した|発送した|発した|送った|出しました|送りました)/,
    },
  },
  'mail-return': {
    received: {
      before: /(?:引渡日|引き渡し日|商品を受け取った日)(?:は|が|:)?$/,
      after: /^(?:に)?商品を(?:受け取った|受け取りました|引き渡された)/,
    },
  },
  period: {
    event: {
      before: /(?:期間が始まる日|期間の開始日|開始日)(?:が|は|:)?$/,
      after: /^から(?:午前0時|[一二三四五六七八九十\d]+(?:年|か月|カ月|箇月|ヶ月|週間|日))/,
    },
  },
}
const death = {
  on: {
    before: /(?:死亡(?:の事実|したこと)?を知った(?:日|の))(?:が|は|:)?$/,
    after: /^(?:に)?死亡(?:の事実|したこと)?を知(?:った|りまし)/,
  },
}

function eventType(text: string) {
  const birth = /出生届/.test(text)
  const death = /死亡届/.test(text)
  if (birth === death) return
  return birth ? 'birth' : 'death'
}

export function datedFacts(rule: Rule, s: string, today: string): Facts {
  if (
    !Object.hasOwn(roles, rule.id) ||
    /誕生日会|みたい|間違|とは思|期日前投票|不在者投票|昨年の|去年の|来年の|今日から来週/.test(s)
  )
    return {}
  const event = rule.id === 'registry' ? eventType(s) : undefined
  if (rule.id === 'registry' && !event) return {}
  const clues = event === 'death' ? death : roles[rule.id]
  const seed: Facts = event ? { event } : {}
  const matches = [
    ...s.matchAll(
      /(?<![\d.,/-])(?:\d{4}年\d{1,2}月\d{1,2}日|\d{4}[-/]\d{1,2}[-/]\d{1,2}|一昨日|今日|本日|昨日|明日)(?![\d./-])/g,
    ),
  ]
  if (!matches.length || matches.length > Object.keys(clues).length) return seed
  let rest = s
  const captured: Facts = {}
  for (const match of matches) {
    const raw = match[0]
    const date = calendar(raw, today)
    if (!validDate(date)) return seed
    const before = s.slice(0, match.index)
    const after = s.slice(match.index + raw.length)
    const possible = Object.entries(clues).filter(
      ([, clue]) => clue.before.test(before) || clue.after.test(after),
    )
    if (possible.length !== 1 || /^(?:以前|以降|前|後|間|かも|の翌日|の前日|の翌月|ごろ|頃)/.test(after))
      return seed
    const key = possible[0][0]
    if (Object.hasOwn(captured, key) || ((key === 'born' || key === 'workerBirth') && !/^\d/.test(raw)))
      return seed
    captured[key] = date
    rest = rest.replace(raw, '')
  }
  if (
    /\d+月\d+日|\d{4}年|\d+日(?:生まれ|に知|時点|か|と)|\d{1,4}[/-]\d{1,2}|または|別の日|かどうか|翌日|別の人/.test(
      rest,
    )
  )
    return seed
  if (rule.id === 'period' && captured.event) {
    const duration = smallNumbers(rest)
    if ((duration.match(/\d+(?:日|年|週間|(?:か|箇|カ|ヶ)月)/g) ?? []).length !== 1)
      return { ...seed, ...captured }
    const length = duration.match(
      /から(\d{1,3})(日|週間|(?:か|箇|カ|ヶ)月|年)(?:間)?(?=$|の|です|で|なら|後|を|[。、!?])/,
    )
    if (length && !fieldError(rule.fields.amount, Number(length[1]))) {
      captured.amount = Number(length[1])
      captured.unit =
        length[2] === '日' ? 'days' : length[2] === '週間' ? 'weeks' : length[2] === '年' ? 'years' : 'months'
    }
  }
  return { ...seed, ...captured }
}
