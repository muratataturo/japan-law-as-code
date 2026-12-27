import type { Facts } from '../engine.ts'
import { visitorIds, localIssuer } from '../router/visitors.ts'
import { translatedLicences } from '../rules/visitors.ts'
import { calendar, normalizeDates } from './dates.ts'

const countries = Object.fromEntries(Object.entries(translatedLicences).map(([k, v]) => [k, [v]]))
export const visitorReplies: Record<string, Record<string, string[]>> = {
  'visitdocs.visitorPaper': {
    international: ['国際免許', '国際免許証', '国際運転免許証', '外国発給の国際運転免許証', 'IDP'],
    foreign: ['現地の免許', '外国免許', '現地免許', '外国の免許', '免許と翻訳文', '外国免許と日本語訳'],
    issuedHere: ['日本発給', '日本の国外免許', '日本発給の国外運転免許証', '国外運転免許証'],
    other: ['不明', '分からない'],
  },
  'visitdocs.visitorForm': {
    geneva: ['締約国と附属書10を確認済み', '締約国で附属書10の様式', '締約国・附属書10'],
    annex9: ['締約国と附属書9を確認済み', '締約国で附属書9の様式', '締約国・附属書9'],
    vienna: ['ウィーン条約だけ', 'ウィーン条約の様式', 'ウィーン条約'],
    nonparty: ['非加盟国', '非締約国'],
    unknown: ['未確認', '不明'],
  },
  'visitdocs.visitorState': {
    ...countries,
    other: ['それ以外', 'ほかの国', '対象外', 'その他'],
    unknown: ['不明'],
  },
  'visitdocs.translator': {
    authority: ['発給元', '免許発給機関', '発給行政庁'],
    consulate: ['領事機関', '発給国の領事館'],
    jaf: ['JAF', '日本自動車連盟', 'ジャフ'],
    zip: ['ジップラス'],
    support: ['訪日運転者支援協会'],
    taa: ['台湾日本関係協会'],
    adac: ['ADAC', 'ドイツ自動車連盟'],
    unlisted: ['自分で翻訳', '自己翻訳', '外国の法定翻訳家'],
    missing: ['なし', '添付していない', '日本語訳がない'],
    unknown: ['不明'],
  },
  'visitperiod.landingKind': {
    first: ['初めて', '初めての入国', '初来日', '初入国', '初上陸', '初めての上陸'],
    unlisted: ['住民登録なし', '台帳に記録なし', '出国時に住民登録なし'],
    listed: ['住民登録あり出国確認あり', '住民票あり再入国許可あり', '住民登録ありでみなし再入国'],
    unknown: ['不明', '確認できない'],
  },
  'visitperiod.continuousAway': {
    short: ['3か月未満', '3ヶ月未満', '1か月', '2か月', '2ヶ月', '1ヶ月', '2か月間', '1か月間'],
    long: ['3か月以上', '3ヶ月以上', '3か月', '3ヶ月', 'ちょうど3か月', '4か月', '4ヶ月', '半年', '1年'],
    unknown: ['不明', '日数しか分からない'],
  },
  'visitperiod.priorLanding': {
    known: ['ある', 'あり', '分かる', '起算日あり'],
    none: ['ない', 'なし', '該当日なし', '他の上陸日なし'],
    unknown: ['不明', '未確認'],
  },
  'visitperiod.termPaper': {
    idp: ['附属書10', '付属書10', '附属書十', '附属書第10', '発給から1年の国際免許'],
    annex9: ['附属書9', '付属書9', '附属書九', '附属書第9', '発給国の期限の国際免許'],
    local: ['翻訳文', '現地免許と訳文', '現地免許', '外国免許', '現地の免許', '現地免許と日本語訳'],
    unknown: ['分からない', '期限不明', '不明'],
  },
  'visituse.drivePurpose': {
    private: ['自家用', '私用', '旅行用', '旅行でレンタカー', '私用のレンタカー'],
    passenger: ['旅客運送', 'タクシーで乗客を運ぶ', '乗客を運ぶ'],
    agent: ['代行運転普通自動車', '顧客の普通車を代行運転'],
    tow: ['旅客用車両を牽引'],
    unknown: ['不明', 'その他'],
  },
  'visituse.markScope': {
    yes: ['指定範囲内', '確認した', '指定された車両'],
    no: ['指定外', '範囲外', '指定されていない'],
    unknown: ['不明'],
  },
  'visituse.accessBan': {
    clear: ['該当しないと確認済み', '非該当と確認済み'],
    banned: ['運転禁止処分中', '運転禁止中', '仮禁止中'],
    other: ['不明', '処分あり', '免停中', '取消し'],
  },
  'visituse.visitCarry': {
    original: ['必要な原本を携帯', '原本と日本語訳', '原本あり訳文あり'],
    copy: ['画像だけ', '画像', 'コピーだけ', 'スマホの写真', 'スマホだけ'],
    missing: ['忘れた', '携帯していない', '持っていない'],
    unknown: ['不明'],
  },
}

const treaty = /国際(?:運転)?免許|国際運転許可証|\bIDP\b/i
const domestic =
  /(?:日本発給|日本で(?:発給|発行|交付|取得)(?:された|した)?|日本の)(?:の)?(?:国際|国外)(?:運転)?免許|国外(?:運転)?免許/
const local = /(?:外国|現地|海外)(?:の|で取った|で取得した)?(?:運転)?免許/
function one(s: string, list: Record<string, RegExp>) {
  const values = Object.keys(list).filter((key) => list[key].test(s))
  return values.length === 1 ? values[0] : undefined
}
function paper(s: string) {
  const foreign = localIssuer.test(s) || local.test(s)
  if (domestic.test(s) && !foreign) return 'issuedHere'
  if (foreign !== treaty.test(s)) return foreign ? 'foreign' : 'international'
}
function document(s: string) {
  const f: Facts = {}
  const p = paper(s)
  if (!p) return f
  f.visitorPaper = p
  if (p === 'international') {
    const form = one(s, {
      geneva:
        /(?:ジュネー(?:ブ|ヴ)条約(?:の)?(?:締約国|加盟国)|締約国発給).{0,10}(?:附|付)属書(?:第)?(?:10|十)(?:の様式)?(?:も|を)?確認済/,
      annex9:
        /(?:ジュネー(?:ブ|ヴ)条約(?:の)?(?:締約国|加盟国)|締約国発給).{0,10}(?:附|付)属書(?:第)?(?:9|九)(?:の様式)?(?:も|を)?確認済/,
      vienna: /ウィーン条約(?:の)?(?:様式|形式|書式)(?:のみ|だけ|で|です|しか)/,
      nonparty: /ジュネー(?:ブ|ヴ)条約(?:の)?非(?:締約国|加盟国)/,
    })
    if (form && !/ウィーン条約.{0,6}ジュネー|ジュネー.{0,14}ウィーン/.test(s)) f.visitorForm = form
  }
  if (p === 'foreign') {
    const states = [...s.matchAll(new RegExp(localIssuer.source, 'g'))]
    if (states.length !== 1) return f
    const state = Object.keys(translatedLicences).find((key) =>
      states[0][0].startsWith(translatedLicences[key as keyof typeof translatedLicences]),
    )
    f.visitorState = state ?? 'other'
    if (!state) return f
    // Membership or a conversation with an organisation does not show
    // that the organisation produced the translation.
    const connected = s.replace(
      /(?:JAF|日本自動車連盟|ADAC|ドイツ自動車連盟|台湾日本関係協会|ジップラス|訪日運転者支援協会)(?:の|に|で)?(?:払う会費|会員|入会|相談|問い合わせ|問合せ|電話|レッカー|ロードサービス|会費|ホームページ|サイト)/gi,
      '',
    )
    const translator = one(connected, {
      jaf: /JAF|日本自動車連盟/iu,
      zip: /ジップラス/,
      support: /訪日運転者支援協会/,
      taa: /台湾日本関係協会/,
      adac: /ドイツ自動車連盟|ADAC/i,
      consulate: /発給国の領事(?:機関|館)/,
      authority: /免許の発給行政庁/,
      unlisted: /自己翻訳|自分で(?:翻訳した|訳した)|外国の法定翻訳家だけ/,
      missing: /(?:訳文|日本語訳|翻訳文)(?:は|が)?(?:ない|なし|ありません)/,
    })
    if (
      translator &&
      !/どこ|作成者は誰|頼める|依頼したい|申し込/.test(s) &&
      /翻訳|訳文|の訳|訳は|日本語訳|和訳|訳した/.test(connected)
    )
      f.translator = translator
  }
  return f
}

// Bind a complete date to a nearby label. A passport expiry, birth date,
// tax year or driving date must not become the last day on a licence.
function travelDates(q: string) {
  const text = normalizeDates(q)
  if (!text) return {}
  const dates: Record<string, string[]> = {}
  const put = (name: string, value: string) => (dates[name] ??= []).push(value)
  for (const m of text.matchAll(/(?<!\d)\d{4}(?:年|-|\/)\d{1,2}(?:月|-|\/)\d{1,2}日?(?!\d)/g)) {
    const day = calendar(m[0], '')
    if (!day) continue
    const left = text.slice(Math.max(0, m.index! - 30), m.index)
    const right = text.slice(m.index! + m[0].length, m.index! + m[0].length + 22)
    const j = left + '|' + right
    if (
      /(?:パスポート|旅券|在留(?:資格|カード|期間)|ビザ|翻訳|日本語訳|滞在)(?:の)?(?:期限|有効期限|期間|発給日|発行日|更新日|作成日)(?:[はが:を、])?$/.test(
        left,
      )
    )
      continue
    const match = one(j, {
      lastEffective:
        /(?:以前|前回|前|従前)(?:の)?(?:起算できる|有効な|起算となる)?(?:上陸日|起算日)(?:[はが:、])?\||\|(?:が|は)(?:前回|以前)の(?:起算できる)?上陸日/,
      arrived:
        /(?<!前回の|以前の|前の|有効な|起算できる|起算となる|前回|以前)(?:上陸日|入国日|来日した日|上陸した(?:日|の))(?:[はが:、])?\||\|(?:[にはが])?(?:初めて|初の|今回の)?(?:日本に|日本へ)?(?:再?上陸|再?入国|来日)/,
      issuedAbroad:
        /(?:発給日|国際(?:運転)?免許(?:証)?の発行日|発給された日)(?:[はが:、])?\||\|(?:[にはが])?(?:国際(?:運転)?免許(?:証)?(?:を|の)?)?発給/,
      printedEnd:
        /(?:免許(?:証)?|証書|現地免許)(?:の)?(?:有効期限|期限|有効最終日|満了日)(?:[はが:、])?\||\|(?:[にはが])?(?:現地の?)?(?:運転)?免許(?:証)?(?:の)?(?:有効期限|期限|満了日)/,
    })
    if (match) put(match, day)
  }
  return Object.fromEntries(
    Object.entries(dates)
      .filter(([, a]) => a.length === 1)
      .map(([k, a]) => [k, a[0]]),
  )
}
function period(s: string) {
  const dates = travelDates(s)
  const f: Facts = {}
  const p = paper(s)
  if (p === 'issuedHere') return {}
  const k = one(s, {
    first:
      /初めて(?:の|となる)?(?:日本に|日本へ)?(?:上陸|入国|来日)|初入国|初来日|初上陸|日本に初めて(?:上陸|入国)/,
    unlisted:
      /出国時(?:には?|は)?(?:の)?住民(?:登録|票)(?:は|が)?(?:なし|ない|なかった)|住民基本台帳に記録されていない/,
    listed:
      /(?:住民登録|住民票|住民基本台帳に記録)(?:あり|があ(?:り|る)|がある|をし|されてい|があって).{0,8}(?:出国(?:の)?確認|再入国許可|みなし再入国|難民旅行証明書)/,
  })
  if (k) f.landingKind = k
  if (k === 'listed') {
    const spans = [
      ...s.matchAll(
        /(?<!\d)(\d+)(?:か|ヶ|カ|ケ|ヵ)月(?:間)?(未満|以上|で(?:日本に|日本へ)?(?:帰国|再入国|再上陸)|(?:の|での)?出国)/g,
      ),
    ]
    if (
      spans.length === 1 &&
      (s.match(/\d+(?:か|ヶ|カ|ケ|ヵ)月/g) ?? []).length === 1 &&
      !/合算|合計|通算|合わせ|約\d|およそ|足して/.test(s)
    ) {
      const [, n, desc] = spans[0]
      if (Number(n) > 0 && Number(n) < 120) {
        if (desc === '未満' ? +n <= 3 : desc === '以上' ? +n >= 3 : true)
          f.continuousAway = desc === '未満' || +n < 3 ? 'short' : 'long'
      }
    }
  }
  if (f.continuousAway === 'short') {
    if (dates.lastEffective) {
      f.priorLanding = 'known'
      f.lastEffective = dates.lastEffective
    } else if (
      /(?:ほかに|以前の|他に|前の)(?:起算できる)?(?:上陸日|起算日)(?:が|は)?(?:ない|なし|ありません)/.test(s)
    )
      return { ...f, priorLanding: 'none' }
  }
  if (dates.arrived) f.arrived = dates.arrived
  if (p === 'international') {
    const form = one(s, {
      idp: /[附付]属書第?(?:10|十)(?![0-9一二三四五六七八九十])/,
      annex9: /[附付]属書第?(?:9|九)(?![0-9十])/,
    })
    if (
      form &&
      !/違い|ですか|どっち|かどうか|[9九](?:か|と|や)(?:10|十)|(?:10|十)(?:か|と|や)(?:9|九)/.test(
        s.replace(/いつまでですか/g, ''),
      )
    )
      f.termPaper = form
    if (dates.issuedAbroad && form !== 'annex9') f.issuedAbroad = dates.issuedAbroad
    if (dates.printedEnd && form === 'annex9') f.printedEnd = dates.printedEnd
  }
  if (p === 'foreign' && (/訳文|日本語訳/.test(s) || /台湾|ドイツ|ベルギー|スイス|フランス|モナコ/.test(s))) {
    f.termPaper = 'local'
    if (dates.printedEnd) f.printedEnd = dates.printedEnd
  }
  return f
}
function use(s: string) {
  const p = one(s, {
    private: /私用(?:の|で)?(?:レンタカー|車|運転|借り)|自家用車|旅行でレンタカー/,
    agent:
      /代行運転普通自動車|(?:顧客|お客(?:様|さん)?)(?:の)?普通(?:自動)?車(?:を)?(?:運転代行|代行運転)|運転代行で(?:顧客|客)の普通車/,
    passenger:
      /(?:タクシー|旅客運送事業|旅客自動車運送事業)(?:の|で)?(?:客|乗客|旅客)(?:を)?(?:運ぶ|運べ|乗せ|運送)/,
    tow: /旅客(?:自動車)?運送事業.{0,10}旅客用車両を(?:牽引|けん引)/,
  })
  if (p && p !== 'private') return { drivePurpose: p }
  const f: Facts = {}
  if (p) f.drivePurpose = p
  const carries = one(s, {
    copy: /(?:スマホの?(?:画像|写真)|コピー|画像)だけ/,
    missing: /免許(?:証)?(?:の原本)?(?:を|の)?(?:忘れた|持たず|携帯していない)/,
  })
  if (carries) f.visitCarry = carries
  return f
}
export function visitorFacts(id: string, raw: string): Facts | undefined {
  if (!visitorIds.has(id)) return
  if (/[0-9０-９]\s+[0-9０-９]/.test(raw)) return {}
  const s = raw.normalize('NFKC').replace(/\s/g, '')
  if (
    !s ||
    /訂正|だったか|かもしれ|不明|ではな|じゃな|でなく|以外|または|どちら|夫婦|2人|二人|それぞれの免許|比較|[〜~]|(?<!が)違う/.test(
      s,
    )
  )
    return {}
  if (id === 'visitdocs') return document(s)
  if (id === 'visitperiod') return period(s)
  return use(s)
}
