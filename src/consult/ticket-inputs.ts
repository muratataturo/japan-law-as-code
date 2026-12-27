import type { Facts } from '../engine.ts'
import { ticketIds, ticketPaymentIds } from '../router/ticket.ts'

const docs = {
  same: ['同じ種別', '同じ種別の通告', '同じ種別で通告', '同種別の通告'],
  other: ['別の種別', '別種別', '別の種別を通告', '別種別の通告', '別の種別の通告'],
  none: ['通知だけ', '通知のみ', '非該当の通知のみ', '該当しない旨の通知のみ'],
  unsure: ['書面が不明', '書面不明', '種別不明'],
}
export const ticketReplies: Record<string, Record<string, string[]>> = {
  'ticketdays.paper': {
    blue: ['青切符', '青キップ', '告知書', '仮納付書', '交通反則告知書', '青い紙', '告知を受けた'],
    direct: ['直接受取', '窓口', '直接交付', '通告書を直接受け取った', '対面', '手渡し'],
    mail: [
      '郵送',
      '送付',
      '郵便',
      '郵便で届いた',
      '通告書が郵送で届いた',
      '郵送の通告書',
      '配達証明',
      '書留',
    ],
    unknown: ['まだ届いていない', '書面が不明', 'どの書面か不明'],
  },
  'ticketdays.correction': {
    no: ['受けていない', 'なし', '通知なし', '届いていない', 'いいえ'],
    yes: ['非該当の通知を受けた', '通知あり', 'はい'],
    unsure: ['通知の意味が不明'],
  },
  'ticketdays.hardship': {
    regular: ['通常', '通常の期間', '通常通り', '原則', '特例なし'],
    accepted: ['特例認定済みで解消', '認定済みで解消', '特例が認められ解消済み'],
    ongoing: ['認定は未確認', '未認定', '事情が続いている', '災害が続いている'],
  },
  'ticketslip.stage': {
    pre: ['青切符', '仮納付書', '仮納付'],
    full: ['本納付書', '本納付', '通告後の納付書'],
    unknown: ['書面が不明', 'どの書面か不明'],
  },
  'ticketslip.loss': {
    lost: ['紛失', 'なくした', 'なくしました', '失くした', '亡失', '滅失', '焼失'],
    broken: ['汚損', '破損', '汚れた', '破れた', '破いた'],
    later: ['通告日に遅れて期限後に納付', '遅配による記載期限後の納付'],
    relief: ['特例が認められた', '特例認定済み'],
    other: ['期限が過ぎた', '期限切れ', 'その他'],
  },
  'ticketslip.timing': {
    in: ['期限内', 'まだ期限内', '納付期限内', 'はい'],
    over: ['期限後', '期限経過', '期限切れ', '期限が分からない', 'いいえ'],
  },
  'ticketpay.kind': {
    pre: ['仮納付', '仮納付書'],
    full: ['本納付', '通告後', '本納付書'],
    both: ['両方', '比較', 'どちらも', '両方比較', 'どちらも比較'],
    other: ['放置違反金', '罰金', 'その他'],
  },
  'ticketpay.plan': {
    all: ['一括', '一括払い', '1回', '一度に全額', '全額'],
    parts: ['分割', '二回払い', '分納', '複数回', '分割払い', '2回払い'],
    part: ['一部だけ', '残りは後日', '一部を先に'],
  },
  'ticketcase.basis': {
    valid: ['前提を確認済み', '疑問なし', '手続は有効', '反則者で手続も有効'],
    dispute: ['誤認', '告知是正', '手続に疑問', '前提が不明', '反則者か不明'],
  },
  'ticketcase.progress': {
    paid: ['法128条の納付済み', '有効な通告後に納付済み'],
    credited: ['仮納付後同じ種別の通告', '仮納付と同じ種別の公示'],
    before: ['通告前', '通告なし', '通告を受けていない'],
    open: ['期間内で未納', '納付期限前で未納'],
    past: ['期間経過後も未納', '未納のまま期間経過'],
    unsure: ['経過が不明', '段階が不明'],
  },
  'ticketcase.failure': {
    none: ['該当なし', 'どれもない', '例外なし'],
    exempt: ['126条の例外', '告知の例外で告知なし'],
    refusal: ['受領を拒否して告知不能', '受領拒否で通告不能'],
    address: ['居所不明で通告不能', '居所不明で告知できなかった'],
    unknown: ['理由は未確認', '理由が不明'],
  },
  'ticketperson.vehicle': {
    cycle: ['普通自転車', '自転車', 'ママチャリ', 'チャリ', 'ロードバイク'],
    small: ['特定小型原動機付自転車', '特定小型原付'],
    car: [
      '自動車',
      '車',
      '普通車',
      '普通乗用車',
      '普通自動車',
      'トラック',
      '大型車',
      '自動二輪車',
      '一般原付',
      '一般原動機付自転車',
      '軽自動車',
    ],
    light: ['自転車以外の軽車両'],
    other: ['区分不明', '車種不明', 'その他'],
  },
  'ticketperson.permit': {
    none: ['無免許', '無免許です', '必要な免許なし', '免許なし'],
    suspended: ['免停中', '免許停止中', '停止中'],
    valid: ['運転できる免許あり', 'この車両を運転できる', '有効な免許あり'],
    restricted: ['85条の制限あり', '85条5〜10項該当'],
    international: ['国際免許で運転できると確認済み', '国際免許で運転可と確認済み'],
    unsure: ['未確認'],
  },
  'ticketperson.condition': {
    clear: ['どれにも当たらない', 'すべて該当なし', 'いずれもなし', 'いずれも該当なし', '飲酒も薬物もなし'],
    drunk: ['酒酔い', '酒酔い状態', '酒酔いと確認済み'],
    alcohol: ['基準以上で酒酔いも薬物もなし'],
    drugs: ['117条の2第1項3号に該当'],
    unsure: ['未確認'],
  },
  'ticketperson.cause': {
    none: ['事故なし', '事故はない', '事故は起きていない', '事故はなかった', '事故はありません'],
    caused: ['この違反で事故を起こした', 'その違反が原因', 'この行為が原因', '今回の行為が原因'],
    separate: ['無関係', '関係なし', '無関係の事故', 'この行為とは無関係'],
    unsure: ['因果関係不明', '未確認'],
  },
  'ticketperson.basis': {
    listed: ['反則行為に該当', '反則行為と確認済み', '該当を確認済み'],
    outside: ['該当しない', '反則行為ではない', '対象外と確認済み'],
    unsure: ['未確認', '種別不明'],
  },
  'ticketnotice.identity': {
    both: ['両方判明', '両方明らか', 'どちらも明らか', '両方確認済み'],
    name: ['氏名不明', '氏名が不明', '氏名だけ不明'],
    place: ['居所不明', '居所が不明', '居所だけ不明'],
    neither: ['両方不明', '居所も氏名も不明', 'どちらも不明'],
    unsure: ['未確認'],
  },
  'ticketnotice.risk': {
    present: ['あり', 'ある', '逃亡のおそれあり'],
    absent: ['なし', 'ない', '逃亡のおそれなし'],
    unsure: ['未確認'],
  },
  'ticketsend.origin': docs,
  'ticketsend.appearance': {
    prepaid: ['仮納付した', '仮納付済み', '仮納付済'],
    attended: ['指定通り出頭', '指定どおりに出頭した', '指定日時と場所に出頭'],
    neither: ['どちらもしていない', 'いずれもなし', '出頭も仮納付もなし'],
    unsure: ['未確認'],
  },
  'ticketcredit.after': {
    ...docs,
    waiting: ['まだ', '仮納付だけ', '通告も通知もまだ'],
    disputed: ['誤認', '無効かも', '免停中だった', '効力に疑問', '告知是正'],
  },
}
function one(q: string, conditions: Record<string, RegExp>) {
  const hits = Object.keys(conditions).filter((k) => conditions[k].test(q))
  if (hits.length === 1) return hits[0]
}
const pastOrUnclear =
  /未確認|未確定|か不明|とは限ら|ていないか|かもしれ|たぶん|おそらく|よく分から|らしい|はず|かどうか|それとも|もしくは|又は|あるいは|または|例えば|別件|聞き間違|訂正|じゃな|でなく|ではな|だろう|という噂|予定|見込み|間違えて|仮定|仮に(?:は|もし)/
const disputed = /効力に(?:疑|問題)|取り?消|告知是正|誤認|無効|無免許|免許(?:の効力が?)?停止中|免停中|偽造/
function vehicle(q: string) {
  if (/自転車以外の軽車両/.test(q)) return 'light'
  if (
    /体験|フル電動|モペッ?ド|電動バイク|ペダル付|電動自転車|原付か|車種不明|歩行者|自転車以外|同乗|助手席|押して/.test(
      q,
    )
  )
    return
  return one(q, {
    cycle: /(?<!原動機付|原動機付き|原動機付け)自転車|チャリ|ママチャリ|ロードバイク/,
    car: /自動車|トラック|自動二輪|一般原付|一般原動機付|乗用車|普通車|マイカー|軽自動車|(?:^|[、。])車で|(?<!転)車を運転|四輪車/,
    small: /特定小型原付|特定小型原動機付/,
  })
}
const tempPaper =
  /仮納付書|告知(?:日|書|を受け)|青(?:切符|キップ|きっぷ)(?:を|の)?(?:.{0,14}日に)?(?:受け取|受取|渡さ|交付さ)/
const postPaper =
  /(?:通告書|本納付書)(?:が|を|の|は)?(?:郵送|郵便(?!料|代)|送付(?!費|料金|代|の?費用)|届|着|配達|書留)|(?:郵送|送付|配達|郵便|書留)(?:で|され|された|で届いた|により|の|による|で受け取った|で受領した).{0,8}(?:通告書|本納付書)/
const counterPaper =
  /(?:通告書|本納付書).{0,7}(?:直接|手渡し|窓口|出頭時)|(?:直接|手渡し|窓口|出頭時).{0,8}(?:通告書|本納付書|通告を受け)/
const notSure =
  /かどうか|でな(?:い|く)|ではな|じゃな|ていない|受けてない|かもしれ|はず|否定|らしい|たぶん|おそらく|取り消|受け取ってな|(?:紛失し|なくし|無くし|汚し|破損し|失くし)て(?:いな|な|いません)|間違|受け取ったら|の場合|と言われた|ならば|架空|亡くな|相手|夫の|友人|別件|例えば|他人|家族の/
function paymentFacts(id: string, q: string, dates: Facts): Facts {
  const facts: Facts = {}
  if (
    !q ||
    notSure.test(q) ||
    /疑問|仮定|未確認|未確定|訂正|分からな|わからな|か不明|または|もしくは|それとも|[0-9]人/.test(q)
  )
    return facts
  if (id === 'ticketdays') {
    const sheet = one(q, { blue: tempPaper, mail: postPaper, direct: counterPaper })
    if (!sheet || /仮納付済|仮納付した|仮納付をした|納付しました/.test(q)) return facts
    facts.paper = sheet
    if (sheet === 'blue') {
      if (dates.toldOn) facts.toldOn = dates.toldOn
      if (/非該当の通知(?:を)?受けた|元の種別に当たらない旨の通知を受けた/.test(q)) facts.correction = 'yes'
      if (/非該当の通知なし/.test(q)) facts.correction = 'no'
    } else {
      if (sheet === 'mail' && dates.stated) facts.stated = dates.stated
      if (dates.received) facts.received = dates.received
      if (/通常の期間|通常通り|特例なし|通常の場合/.test(q) && !/特例認定|災害|やむを得ない/.test(q))
        facts.hardship = 'regular'
      // A date alone never establishes eligibility. Only propose the special
      // period when the person states an affirmative, completed recognition.
      if (
        dates.ended &&
        /(?:反則金(?:の納付期限)?の|法128条(?:1項)?の|交通反則通告センターで)(?:特例(?:の)?認定済み|特例(?:が|を)認められ(?:た|ました))(?=。|、|,|$)/.test(
          q,
        ) &&
        !/通常|未認定|不認定|特例なし|取消|申請中|相談中|審査中|予定|もし|仮に|だったら|認められな|だった場合|解消してな|かも|認定待ち|まだ|多分|聞いた|取り消|ようだ|と思|だろう/.test(
          q,
        )
      ) {
        facts.hardship = 'accepted'
        facts.ended = dates.ended
      }
    }
  }
  if (id === 'ticketslip') {
    const stage = one(q, {
      pre: /仮納付書|青(?:切符|キップ|きっぷ)と一緒の納付書/,
      full: /本納付書|通告(?:書)?後の納付書/,
    })
    if (stage) facts.stage = stage
    const how = one(q, {
      lost: /納付書(?:を|が|の|も)?(?:紛失|なくし|無くし|失くし|亡失|焼失|滅失)/,
      broken: /納付書(?:を|が|の|も)?(?:破損|汚損|破い|破れ|やぶい|やぶれ|汚し|汚れ)/,
    })
    if (how && !/遅配|郵便が遅|特例|認定/.test(q)) facts.loss = how
    if (facts.loss && /まだ(?:納付)?期限内|現在(?:は)?(?:納付)?期限内/.test(q) && !/切れ|期限後|過ぎ/.test(q))
      facts.timing = 'in'
  }
  // A tax in another sentence must neither erase an explicit ticket
  // payment choice nor supply one when the ticket sentence is silent.
  if (id === 'ticketpay' && /年金|住民税|相続|遺産|納税|住宅ローン|クレジット|保険料/.test(q)) {
    const ticketParts = q.split(/[。!?;]+/).filter((s) => /(?:反則金|仮納付|本納付)/.test(s))
    if (ticketParts.length) q = ticketParts.join('。')
  }
  if (id === 'ticketpay' && !/年金|住民税|相続|遺産|納税|住宅ローン|クレジット|保険料/.test(q)) {
    const both = /仮納付(?:も|と|でも|、)本納付|本納付(?:も|と|でも|、)仮納付/.test(q)
    const kind = one(q, { pre: /仮納付/, full: /本納付|通告(?:書)?後/ })
    if (both) facts.kind = 'both'
    else if (
      kind &&
      !/(?:分割|一括|分納).{0,8}(?:と|、|。|及び)(?:仮納付|本納付)(?:の|後の)(?:期限|日数|期間|再交付)/.test(
        q,
      )
    )
      facts.kind = kind
    const how = one(q, {
      parts: /分割|分納|(?:数回|何回か|複数回|[0-9一二三四五六七八九]+回)に?分け/,
      part: /一部(?:だけ|を先に)/,
      all: /一括|全額を1回/,
    })
    if (how) facts.plan = how
  }
  if (id === 'ticketcase' && /告知是正|免停中|無免許|誤認/.test(q)) facts.basis = 'dispute'
  return facts
}
// A mention of an accident, a drink, an international permit or missing
// papers is not an admission that a particular legal exclusion applies.
export function ticketFacts(id: string, text: string, dates: Facts = {}): Facts | undefined {
  if (!ticketIds.has(id)) return
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const facts: Facts = {}
  if (ticketPaymentIds.includes(id)) return paymentFacts(id, q, dates)
  if (!q || pastOrUnclear.test(q)) return facts
  if (id === 'ticketperson') {
    const kind = vehicle(q)
    if (kind) facts.vehicle = kind
    const years = [
      ...q.matchAll(
        /(?<![\d.\-,+~〜−])([1-9]\d{0,2}|0)[歳才](?!代|以上|以下|前後|ごろ|未満|から|まで|[0-9]|ぐらい|くらい|にな|差)/g,
      ),
    ]
    if (
      years.length === 1 &&
      Number(years[0][1]) <= 125 &&
      !/同乗|乗せ|二人乗り|2人乗り|被害|相手|歩行者|保護者|親が|助手席|職員|児童手当|扶養|税金|年収|[歳才](?:から|まで|と|や|か|、|又は|ないし)?[0-9]+[歳才]|歳(?:代|未満|から|以下)|[〜~]|の境目|より上|より下|何年後|来年|年齢不明|以下|以上|未満|他人|子供の/.test(
        q,
      )
    )
      facts.age = Number(years[0][1])
    if (
      kind === 'car' &&
      !/免許証|携帯|忘れ|紛失|だったら|ならば|国際|外国|更新|予定|停止中か|でしょうか|無免許なの|無免許に/.test(
        q,
      )
    ) {
      const permit = one(q, {
        none: /無免許で(?:運転|走行|車を|違反|バイク)|無免許(?:運転)?でした|必要な免許を受けていなかった/,
        suspended: /(?:免停中|免許(?:の効力)?が?停止中)(?:に|の(?:運転|自動車)|だった|で(?:す|した|運転))/,
        valid: /この車両を運転できる有効な免許あり/,
        restricted: /85条(?:5〜10項|第[5-9]項)の制限に該当(?:済み|しました)/,
      })
      if (permit) facts.permit = permit
    }
    const cause = one(q, {
      none: /(?:交通)?事故(?:なし|はない|はありません|は起きていません)(?!と|かも)/,
      caused:
        /(?:今回の|この|その)?(?:交通)?違反(?:行為)?(?:によって|が原因で|で)(?:交通|人身|物損)?事故を起こし(?:た|まし)/,
      separate: /事故は(?:今回の|この|その)違反(?:行為)?とは無関係/,
    })
    if (cause && !/事故.*(?:かは|かどう)|起こした(?:のか|か不明)|過失割合|か不明|事故があった/.test(q))
      facts.cause = cause
    if (/飲酒も薬物もなし/.test(q) && !/酒酔|酒気帯び|薬物使用|なしのはず/.test(q)) facts.condition = 'clear'
    if (/反則行為(?:に該当する|である|だ)?と確認済み/.test(q)) facts.basis = 'listed'
    return facts
  }
  if (id === 'ticketnotice') {
    const pair =
      /(?:居所(?:と|、|・|も|及び)氏名|氏名(?:と|、|・|も|及び)居所)(?:も|が|は|の両方が|の2つが)不明/.test(q)
    const identity = pair
      ? 'neither'
      : one(q, {
          both: /(?:居所も氏名|氏名も居所)も(?:明らか|確認済み)/,
          place: /居所(?:だけ|が)?不明/,
          name: /氏名(?:だけ|が)?不明/,
        })
    if (identity) facts.identity = identity
    const risk = one(q, {
      present: /逃亡の(?:おそれ|恐れ)(?:あり|がある)/,
      absent: /逃亡の(?:おそれ|恐れ)(?:なし|はない)/,
    })
    if (risk) facts.risk = risk
    return facts
  }
  if (disputed.test(q)) {
    if (id === 'ticketcredit') facts.after = 'disputed'
    return facts
  }
  const kind = one(q, {
    same: /(?:同じ|同一の|同)種別(?:の|で)(?:納付)?(?:通告|公示)(?!されず|なし|がない)/,
    other: /(?:別の|別|違う)種別(?:の|で)(?:納付)?通告/,
    none: /該当しない旨の通知のみ/,
  })
  if (id === 'ticketcredit') {
    if (kind) facts.after = kind
    else if (/通告も通知もまだ/.test(q)) facts.after = 'waiting'
    return facts
  }
  if (kind) facts.origin = kind
  if (kind === 'same') {
    const appearance = one(q, {
      neither: /出頭も仮納付も(?:なし|していない)/,
      attended: /指定(?:の期日と場所に|どおりに)出頭した/,
      prepaid: /仮納付(?:済み|しました|した)(?!か|い)/,
    })
    if (appearance) facts.appearance = appearance
  }
  return facts
}
