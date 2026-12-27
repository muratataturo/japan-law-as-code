import { fieldError, type Rule, type Facts } from '../engine.ts'
import { drivingAndExchange } from '../router/exchange.ts'
import { exchangeFacts, exchangeReplies } from './exchange-inputs.ts'
import { visitorFacts, visitorReplies } from './visitor-inputs.ts'
import { internationalIds } from '../router/international.ts'
import { cargoNumber } from './cargo-inputs.ts'

export const internationalReplies: Record<string, Record<string, string[]>> = {
  ...exchangeReplies,
  ...visitorReplies,
  'idpissue.domesticClass': {
    car: ['普通', '普通免許', '普通自動車免許', '普通二種', '普通二種免許', '普通第一種', '普通一種'],
    eight: ['中型8t限定', '8t限定', '8トン限定', '中型8トン限定', '中型(8t限定)'],
    five: ['準中型5t限定', '5t限定', '5トン限定', '準中型5トン限定', '準中型(5t限定)'],
    medium: [
      '大型',
      '大型免許',
      '限定なしの中型',
      '限定なしの準中型',
      '中型限定なし',
      '準中型限定なし',
      '大型二種',
      '大型二種免許',
    ],
    bike: [
      '普通二輪だけ',
      '普通二輪のみ',
      '大型二輪だけ',
      '大型二輪のみ',
      'バイクの免許だけ',
      '二輪免許だけ',
    ],
    excluded: ['小型特殊だけ', '原付のみ', '原付免許だけ', '原付だけ', '仮免だけ', '仮免許のみ'],
    special: ['大型特殊だけ', '大特のみ', '大型特殊免許だけ'],
    other: ['条件がわからない', 'その他', '限定が不明'],
  },
  'idpissue.domesticState': {
    valid: ['有効', '有効です', '停止なし', '有効で免停なし'],
    soon: ['有効だが1年未満', 'あと半年で満了', '有効で残り半年', '有効で1年未満'],
    stopped: ['免停', '免停中', '免許停止中', '停止中'],
    lost: ['免許なし', '取消し', '失効', '失効済み', '取り消された'],
    review: ['処分予定', '免停予定', '不明'],
  },
  'idpissue.alsoDrive': {
    none: ['なし', '両方なし', 'どちらもない', 'ほかはない', '普通免許だけ'],
    tow: ['牽引', 'けん引', 'けん引だけ', '牽引免許', 'けん引免許', '牽引二種'],
    bike: ['二輪', '普通二輪', '大型二輪', '二輪免許', '二輪だけ'],
    both: ['両方', '二輪と牽引', '二輪とけん引', '両方ある'],
    review: ['不明', 'わからない'],
  },
  'idpreturn.permitEvent': {
    expiry: ['国外免許が満了', '国外免許の期限切れ', '1年が経った', '満了', '国外の期限切れ'],
    lapse: ['国内免許が失効', '日本の免許が失効', '日本の免許の取消し', '国内免許の期限切れ'],
    stop: ['免停', '停止', '免停中', '停止中', '国内免許が停止'],
    claim: ['返還請求', '停止期間が満了', '停止期間満了', '提出後に免停が明けた'],
    other: ['重複', '重なった', 'その他', '不明'],
  },
  'idpreturn.atEvent': {
    japan: ['国内', '国内にいた', '日本にいた', '日本', '日本国内'],
    abroad: ['国外', '海外にいた', '旅行中', '海外', '海外滞在中', '外国'],
    unknown: ['不明', 'わからない'],
  },
  'idpreturn.backDuring': {
    yes: ['帰国する', '帰国した', '停止中に帰国', 'はい'],
    no: ['国外で満了', '海外で満了', '帰国しなかった', 'いいえ'],
    unknown: ['未定', '不明'],
  },
  'idpphoto.photoPeriod': {
    recent: ['6か月以内', '6ヶ月以内', '半年以内', 'ちょうど6か月', '今日', '1ヶ月前', '1か月前', '3か月前'],
    old: ['6か月超', '6ヶ月超', '7か月前', '7ヶ月前', '1年前'],
    unknown: ['覚えていない', '不明'],
  },
  'idpphoto.photoFace': {
    ok: ['すべて満たす', '無帽正面無背景', '無帽・正面・無背景で顔中心', '全部該当'],
    no: ['横向き', '後ろ向き', '背景あり'],
    check: ['医療上の理由', '宗教上の理由', '不明'],
  },
  'idpphoto.photoBack': {
    written: ['両方記入', '両方書いた', '記入済み', '記入済', '記入した'],
    empty: ['書いていない', 'まだ', '片方だけ', '未記入'],
    unknown: ['未確認', '不明'],
  },
}
const unsure =
  /訂正|違う|だったか|かもしれ|わかりません|不明|別々|[〜~]|でなく|で無く|でもなく|でない|ではな|じゃな|以外|除いて|または|どちら|夫婦|それぞれの免許|父と|母と|二人|2人|と比べ|持っていない|持ってない|もっていない|もってない|[0-9]\s+[0-9]/
const japan = /(?:日本|国内)(?:の)?(?:運転)?免許証?/
const motorOnly = /(?:自動)?二輪(?:車)?(?:の)?(?:運転)?(?:免許(?:証)?)?(?:のみ|だけ|しか)/
function licence(s: string) {
  const f: Facts = {}
  const motor = /(?:普通|大型)(?:自動)?二輪|二輪免許|自動二輪/.test(s)
  const tow = /(?:けん|牽|けんいん)引|牽いん|けんいん免許/.test(s)
  const classes = [
    /普通(?:車の|自動車|一種|二種|第一種|第二種|運転)?免許|普通(?:二種|第二種)/.test(s) ? 'car' : '',
    /(?:(?:中型)?(?:免許)?[（(]?(?:8[tT]|8トン)限定|中型(?:免許)?.{0,9}8[tTト]未満)/.test(s) ? 'eight' : '',
    /(?:5[tT]|5トン)限定|準中型(?:免許)?.{0,9}5[tTト]未満/.test(s) ? 'five' : '',
    /大型(?:自動車|一種|二種|第一種|第二種)?免許|大型二種|(?:準?中型(?:免許)?(?:は|の)?(?:限定なし|限定解除済み)|限定なしの準?中型)/.test(
      s,
    )
      ? 'medium'
      : '',
  ].filter(Boolean)
  const small = /(?:原付|小型特殊|仮免)(?:の)?(?:運転)?(?:免許|許)?(?:だけ|しか|のみ)/.test(s)
  const special = /(?:大型特殊|大特)(?:免許)?(?:だけ|しか|のみ)/.test(s)
  if (classes.length === 1 && !special && !small) {
    f.domesticClass = classes[0]
    // Desired vehicles and negative lists do not establish an additional licence.
    if (
      /(?:二輪|牽引|けん引|けんいん)(?:免許)?(?:も|は|が|を)?(?:ない|なし|持たず|持ってません|取る|欲し|取りた|不所持|運転|に乗)|(?:二輪|牽引|けん引)も(?:二輪|牽引|けん引)も(?:なし|ない)/.test(
        s,
      )
    )
      return f
    if (motor && tow) f.alsoDrive = 'both'
    else if (motor) f.alsoDrive = 'bike'
    else if (tow) f.alsoDrive = 'tow'
    else if (/(?:免許(?:証)?|二種|限定[)）]?|限定なしの準?中型)(?:のみ|だけ|しか)|二輪も牽引もなし/.test(s))
      f.alsoDrive = 'none'
  } else if (!classes.length && !tow && ![small, special, motor].filter(Boolean).slice(1).length) {
    if (small || special) f.domesticClass = small ? 'excluded' : 'special'
    if (motor && motorOnly.test(s)) f.domesticClass = 'bike'
  }
  if (f.domesticClass === 'special' || f.domesticClass === 'excluded') return f
  const denied = /(?:免停|停止|有効|失効)(?:中)?(?:でな|になら|しな|はな|なし|する前|の前|はしていない)/.test(
    s,
  )
  if (/(?:停止処分|免停)(?:になる|を受ける)?予定/.test(s)) f.domesticState = 'review'
  else if (!denied && /免停中|免許停止中|免許(?:の効力)?(?:は|が)?停止中/.test(s)) f.domesticState = 'stopped'
  else if (
    !denied &&
    /日本の免許がない|国内免許なし|(?:国内|日本の)(?:運転)?免許(?:証)?(?:は|が|を)(?:既に|すでに)?(?:失効(?:済|した|して)|取消|取り消|切れた)/.test(
      s,
    )
  )
    f.domesticState = 'lost'
  else if (
    /(?:日本の|国内の?|普通|準?中型|大型|普通二輪|大型二輪)(?:自動車|運転)?免許(?:証)?(?:は|が|も)?(?:今も|まだ|現在も?)?有効(?:です|だ|で|期限内|、|。|$)|有効な(?:日本の|国内の?|普通|準?中型|大型|普通二輪|大型二輪)(?:自動車|運転)?免許/.test(
      s,
    ) &&
    !/停止中|免停中|発給済|まだ有効か|失効|国内免許は期限切れ/.test(s)
  ) {
    const near =
      /(?:残り|あと)(?:半[年]|(?:[1-9]|1[01])(?:ヶ|か|カ|ケ|ヵ)月|1年未満)|有効(?:期間|期限).{0,6}1年(?:未満|以上ない)/.test(
        s,
      )
    if (!/国外(?:運転)?免許(?:証)?(?:は|が)有効/.test(s)) f.domesticState = near ? 'soon' : 'valid'
  }
  return f
}
function duty(q: string) {
  const out: Facts = {}
  const state = /免停|免許停止|停止処分|停止中|停止期間|効力が停止|効力停止|免許(?:が|は)停止/.test(q)
  const ended = /失効|期限切れ|切れた|取消|取り消|満了|1年経[っ過]|1年が経/.test(
    q.replace(/停止期間(?:の|が)?満了/g, ''),
  )
  const domestic = japan.test(q)
  const returnCard = /(?:返して|返還請求|返還され|提出した|提出後|預けた)/.test(q)
  const claim =
    returnCard && /(?:免停|停止期間|停止)(?:が|の)?(?:終わ|明け|解け|満了)|停止期間[経を]|停止解除/.test(q)
  const foreign =
    /(?:国外|国際)(?:運転)?免許(?:証)?(?:の)?(?:期間|期限|有効期間|有効期限)?(?:が|の|は|を|も)?(?:すでに|既に)?(?:満了|有効期限切れ|期限切れ|切れた|1年経過|1年が経った)/.test(
      q,
    )
  const lost =
    /(?:日本|国内)(?:の)?(?:運転)?免許(?:証)?(?:の)?(?:期間|期限|有効期限|有効期間)?(?:を|の|が|は)?(?:すでに|既に)?(?:失効|取消|取り消|期限切れ|切れた|満了)/.test(
      q,
    )
  if (/(?:免停|停止)(?:予定|の予定|になる予定)|失効していな|停止されていな/.test(q)) return {}
  if (state && /(?:海外|外国|渡航先|現地)で(?:の)?(?:免停|停止|免許停止)/.test(q) && !domestic) return {}
  if (claim && !ended) return { permitEvent: 'claim' }
  if (state && ended) return { permitEvent: 'other' }
  if (state && !/(?:解除|明け|満了後|免停なし|停止なし|免停ならない)/.test(q)) out.permitEvent = 'stop'
  else if (lost && !foreign) out.permitEvent = 'lapse'
  else if (foreign && !domestic) out.permitEvent = 'expiry'
  if (!out.permitEvent) return out
  const away =
    /海外(?:滞在中|渡航中|旅行中|で|にいた)|国外(?:滞在中|で|にいた)|渡航中|旅行先の外国|外国(?:で|滞在中)|出国後|赴任中/.test(
      q,
    )
  const here =
    /(?:国内|日本)(?:にいた|にいる|滞在中|で(?:失効|停止|期限|満了|取消|免停|日本の免許|国内免許|国外免許|国外運転免許証))|渡航前|出国前/.test(
      q,
    )
  if (away !== here) out.atEvent = away ? 'abroad' : 'japan'
  if (out.permitEvent === 'stop' && out.atEvent === 'abroad') {
    if (/(?:停止期間|免停|停止)中に(?:も|は)?帰国(?:した|する|予定|します|しました|[。、?!]|$)/.test(q))
      out.backDuring = 'yes'
    else if (/停止(?:期間)?(?:の|が)?(?:終了|満了)後に帰国|停止(?:期間)?(?:が|は)国外で(?:終了|満了)/.test(q))
      out.backDuring = 'no'
  }
  return out
}
function picture(q: string, rule: Rule) {
  const f: Facts = {}
  // A pair without axis labels might be width first. Never swap a rejected pair to help it pass.
  const size = q.replace(
    /(縦|横|タテ|ヨコ|たて|よこ)(\d+(?:\.\d+)?)[×xX](縦|横|タテ|ヨコ|たて|よこ)(\d+(?:\.\d+)?)(mm|cm|ミリ|センチ)/gi,
    '$1$2$5×$3$4$5',
  )
  for (const [name, axis] of [
    ['photoHeight', '縦|タテ|たて|高さ'],
    ['photoWidth', '横|ヨコ|よこ|幅'],
  ]) {
    const hits = [
      ...size.matchAll(
        new RegExp(
          '(?:' + axis + ')(?:は|:|が)?(\\d+(?:\\.\\d+)?(?:mm|cm|ミリ(?:メートル)?|センチ(?:メートル)?))',
          'ig',
        ),
      ),
    ]
    if (hits.length !== 1) continue
    const value = cargoNumber(hits[0][1], 'mm')
    if (value !== undefined && !fieldError(rule.fields[name], value)) f[name] = value
  }
  const periods = q.match(/(?:[0-9一二三四五六七八九十]+(?:ヶ|か|カ|ヵ|ケ)?月|半年|[0-9一二三]+年)前/g)
  const unambiguous = !!periods && periods.length === 1
  const time = q.match(/(?:^|[^\d])(\d+)(?:ヶ|か|カ|ヵ|ケ)月前(?:に|の|撮影|[。、?])/)
  if (unambiguous && time && Number(time[1]) > 0 && !/約|前後|以上|以内|前か|ちょっと/.test(q))
    f.photoPeriod = Number(time[1]) <= 6 ? 'recent' : 'old'
  if (!periods && /(?:撮影から|申請前|撮影は|写真は)6(?:ヶ|か|カ|ヵ|ケ)月以内/.test(q))
    f.photoPeriod = 'recent'
  if (/(?:横向き|背景あり)(?!じゃ|以外|でな|にしな|はダメ|だめ|不可)/.test(q) && !/正面|無背景/.test(q))
    f.photoFace = 'no'
  else if (/宗教上|医療上/.test(q)) f.photoFace = 'check'
  if (/裏(?:面)?(?:に|は|の|が)?.{0,10}(?:未記入|書いていない|書いてない|未記載|空欄)/.test(q))
    f.photoBack = 'empty'
  return f
}
export function internationalFacts(rule: Rule, text: string): Facts | undefined {
  if (!internationalIds.has(rule.id)) return
  const split = drivingAndExchange(text.normalize('NFKC').replace(/\s/g, ''))
  const change = exchangeFacts(rule.id, split?.other ?? text)
  if (change) return change
  const visit = visitorFacts(rule.id, split?.driving ?? text)
  if (visit) return visit
  if (!text || unsure.test(text.normalize('NFKC').replace(/しか(?:持|も)って(?:い)?ない/g, 'しか'))) return {}
  const q = text.normalize('NFKC').replace(/\s/g, '')
  if (rule.id === 'idpissue') return licence(q)
  if (rule.id === 'idpreturn') return duty(q)
  return picture(q, rule)
}
