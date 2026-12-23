import { approachedInStreet, saleToVisitor, solicitedGoods } from '../router/sales-story.ts'
import { fieldError, type Rule, type Facts } from '../engine.ts'
import { atHomeDeal, serviceIds } from '../router/services.ts'
import { monthlyTest, type Service } from '../rules/service-schedule.ts'
import { yenAmount } from './plan/salary-input.ts'

const names: Record<Service, RegExp> = {
  esthetic: /エステ(?:ティック|サロン)?/,
  medical: /指定(?:の|された)?美容医療|省令の対象の美容医療/,
  language: /語学教室|英会話/,
  tutor: /家庭教師/,
  cram: /学習塾|進学塾/,
  computer: /パソコン教室/,
  match: /結婚相手紹介サービス|結婚相談所/,
}
const plural =
  /別の(?:業者|サービス|契約)|もう一つ|2社|複数|比較|2つの|別件|他の契約|各社|別契約|変更前|変更後|契約を変更|延長|更新後|みたい|かどうか|かも|以外|とは別/
const uncertain =
  /の例(?!外)|の予定|検討中|候補|選べる|だとすると|としたら|の場合と|を想定|と思う|くらい|不確か|見込み|が目安|予定額|はず|ひょっと|間違|間ちが|誤[記字]|ではな|じゃな|のはず/
const months = /^(\d{1,3})[かカケヶ箇]月(?:間)?$/
export function periodReply(s: string) {
  const match = months.exec(s)
  if (!match || Number(match[1]) < 1) return
  return Number(match[1]) === 1 ? 'brief' : Number(match[1]) === 2 ? 'middle' : 'long'
}

export function serviceFacts(rule: Rule, s: string, facts: Facts) {
  const id = rule.id
  if (!serviceIds.has(id) && id !== 'cooling') return
  if (plural.test(s)) return
  // A rejected item ("not the coat but a watch") is not a second deal.
  // A proposal remains editable and never confirms statutory applicability.
  if (
    id === 'cooling' &&
    saleToVisitor(s) &&
    !facts.method &&
    !uncertain.test(s) &&
    !/訪問購入では|勧誘販売|通信販売|別の商品を買|買ってから売|(?:他|別)の業者/.test(s)
  ) {
    facts.method = 'purchase'
    return
  }
  if (uncertain.test(s)) return
  const put = (k: string, v?: string | number) => {
    if (v !== undefined && rule.fields[k] && !fieldError(rule.fields[k], v) && !Object.hasOwn(facts, k))
      facts[k] = v
  }
  // Visiting the home is only a proposal if the account also describes
  // an actual approach and a sale there. A call arranging a visit is not
  // itself a mail/phone order. No legal eligibility is pre-confirmed.
  const seller = /業者|販売員|営業(?:の人|マン|担当)|店員|セールス|訪問業者|勧誘員/
  const personal =
    /契約(?:を?し(?:た|てしま|ました|ちゃ|ている|ていま)|済)|購入し(?:た|てしま|ました)|買ってしま|買いました|申し込(?:んだ|みました|んでしま)/
  const competitor =
    /電話(?:勧誘|販売|で.{0,11}(?:契約|申込|注文|購入|承諾|買う|了解))|訪問購入|ネット.{0,9}(?:契約|注文)|通販|店頭|来店|自分から|訪問を依頼|来てもらっ|申込んでない|解約済み|契約させたい|未契約|店舗|営業所|断っただけ/
  const home =
    atHomeDeal(s) &&
    seller.test(s) &&
    personal.test(s) &&
    /自宅|家に|家まで|住まい|玄関/.test(s) &&
    !competitor.test(s)
  if (id === 'cooling') {
    if (home && !/特定継続|エステ|訪問販売(?:に|と).{0,5}(?:該当|当た|なる)|マルチ|買取|買い取り/.test(s))
      put('method', 'door')
    return
  }
  const details = (Object.entries(names) as [Service, RegExp][]).filter(([, rx]) => rx.test(s))
  const one =
    details.length === 1 &&
    !/ではな|勤務先|仕事|美容院|美容室|パソコンの購入|医療と|勧誘を断った|塾講師|アルバイト|従業員|として働/.test(
      s,
    )
      ? details[0][0]
      : undefined
  if (one) put('service', one)
  // Parse exactly one labelled amount. The full surrounding price phrase
  // matters: a monthly instalment, a paid amount and the value delivered
  // are three different quantities even if they happen to be equal.
  function amount(k: string, label: RegExp) {
    const re = new RegExp(
      '(?:' +
        label.source +
        ')(?:について)?(?:の|は|が|:|=|で|額は|額が|を)?(?:税込み?)?([0-9,千万百十億]+)円(?![0-9万千台超]|[未以][満上下]|[ずづ]つ|では|じゃ|か[、。]|か[らも]|の予定|[〜~～]|または|又は|あるいは|まだ|程度|前後|近く|以内|以下|[+-]|を超|弱|強)',
      'g',
    )
    const values = [...s.matchAll(re)]
    if (values.length !== 1 || /^,|,$/.test(values[0][1])) return
    const n = yenAmount(values[0][1])
    put(k, n)
  }
  if (id === 'svcqual') {
    const terms = [
      ...s.matchAll(
        /(?:サービス|コース|レッスン|受講|契約|提供)(?:の)?期間(?:が|は|:|=)?([0-9]{1,3}[かカケヶ箇]月)(?!半|[0-9]|と[0-9]|以上|以内|未満|目|程度)/g,
      ),
    ]
    if (
      terms.length === 1 &&
      !/分割(?:払|期間)|ローン|支払い?(?:の)?期間|延長|期間.{0,16}期間(?:が|は|:|=)?[0-9一二三四五六七八九十]/.test(
        s,
      )
    )
      put('period', periodReply(terms[0][1]))
    if (!/月謝|未払|残額|頭金|一部|分割総額|ローン総額/.test(s))
      amount('contractPrice', /契約(?:の)?総額|支払総額|契約金額|合計契約額/)
  }
  if (id === 'svcfee') {
    const before =
      /(?:提供|施術|サービス|授業|受講|レッスン)(?:の)?(?:開始|スタート)(?:の)?前|受講前に|1回も受けていな|一回も受けていな|一度も受けていな|初回の前/.test(
        s,
      )
    const after =
      /(?:提供|施術|サービス|授業|受講|レッスン)(?:の)?(?:開始|スタート)(?:の)?(?:後|済)|(?:施術|授業|受講|通塾)中|[1-9][0-9]*回(?:を)?(?:受けた|受講済み|受講した)/.test(
        s,
      )
    if (before !== after) put('phase', before ? 'before' : 'after')
    if (before) return
    if (!/支払済みの対価|支払った分|前払分|頭金|ローン残高|未払額|精算後/.test(s))
      amount(
        'supplied',
        /提供済み(?:の)?(?:役務|サービス)?(?:の)?(?:対価|金額|料金|額)|提供済額|既提供額|受講済み(?:の)?(?:対価|授業料|料金)/,
      )
    if (one && monthlyTest(one)) {
      if (!/分割|ローン|月払い|割賦/.test(s))
        amount('monthFee', /1[かヶカ箇ケ]月分の(?:役務の)?(?:対価|授業料|月謝|料金)|(?:毎月の)?月謝/)
    } else if (one && !/教材費込み|商品代込み|総額に含む|関連商品を含/.test(s)) {
      amount(
        'servicePrice',
        /(?:サービス|役務)自体の対価の総額|(?:サービス|役務)(?:部分|自体)?の?(?:料金|対価)?の?総額|受講料総額/,
      )
    }
  }
  if (
    id === 'svcquit' &&
    /法定(?:の)?契約書面|法定の?書面/.test(s) &&
    /まだ契約中|提供継続中|現在も契約中/.test(s) &&
    /受領から8日経過|受け取った日から8日経過/.test(s)
  )
    put('window', 'elapsed')
  if (id === 'coolcost' || id === 'coolnotice') {
    const kinds = [
      ['door', /訪問販売/],
      ['phone', /電話勧誘販売/],
      ['service', /特定継続的役務/],
    ] as const
    const list = kinds.filter(([, rx]) => rx.test(s))
    if (list.length === 1 && !/該当|になる|当たる|あたる|といえる|かどう|では無/.test(s))
      put('saleKind', list[0][0])
  }
  if (id === 'coolnotice' && !/まだ送っていな|送信していな|送れな|届かな|送る予定|未送信では/.test(s)) {
    const kinds = [
      [
        'paper',
        /(?:書面|書留|通知書?|はがき|ハガキ).{0,7}(?:発送|投函|出し|送っ|郵送)(?:た|ました|てしま|し(?:た|ました)|済)/,
      ],
      ['online', /(?:メール|(?<!リ)フォーム).{0,12}(?:送信(?:済|しました|した)|送った|送りました)/],
      ['oral', /(?:口頭|電話)(?:で)?(?:伝えた|通知した|言った|話した)(?:だけ|のみ)/],
      ['draft', /下書きのまま|まだ下書き|通知(?:書|メール)は未送信/],
    ] as const
    const list = kinds.filter(([, rx]) => rx.test(s))
    if (list.length === 1) put('channel', list[0][0])
  }
  if (id === 'cashsale') {
    if (!/分割|内金|頭金|一部|後払/.test(s))
      amount('salePrice', /契約総額|代金(?:の)?総額|商品代金|対価の総額/)
  }
  if (id === 'visitkind' && home) put('place', 'home')
  if (
    id === 'visitkind' &&
    solicitedGoods(s) &&
    approachedInStreet(s) &&
    /事務所|店舗|営業所|店内/.test(s) &&
    !/勧誘だけ|未確認|別の場所|(?:営業所|店舗)では|断った|そこではない/.test(s)
  ) {
    put('place', 'store')
    put('undertaking', 'agreed')
    if (/呼び?止|引き?止|声を?かけ|声を?掛け|声掛け|声かけ/.test(s)) put('invitation', 'specific')
  }
}

const serviceKinds = {
  esthetic: ['エステサロン', 'エステティック'],
  language: ['英会話教室', '英会話', '語学学校'],
  computer: ['PC教室'],
  match: ['結婚相談所'],
  tutor: ['家庭教師'],
}
const methods = {
  door: ['訪販', '訪問'],
  phone: ['電話勧誘', '電話での勧誘'],
  service: ['特定継続', '特定継続的役務'],
}
export const serviceReplies: Record<string, Record<string, string[]>> = {
  'svcqual.service': serviceKinds,
  'svcfee.service': serviceKinds,
  'svcfee.phase': {
    before: ['開始前', '受ける前', 'サービス開始前', '始まる前', '受講前', '未受講'],
    after: ['開始後', 'サービス開始後', '始まった後', '受講中', '提供開始後'],
  },
  'svcquit.subject': {
    direct: ['役務提供', '役務提供契約', 'サービスの契約'],
    right: ['権利の購入', '権利販売'],
  },
  'svcgoods.withdrawal': {
    cool: ['クーリングオフ済み', 'クーリング・オフ済み'],
    middle: ['中途解約済み'],
    neither: ['まだ解除していない', '未解除'],
  },
  'svcgoods.use': { unused: ['未使用', '使っていない'], directed: ['業者に使わされた'] },
  'visitkind.place': { home: ['自宅', '自分の家'], public: ['路上', '喫茶店'], store: ['店頭', '店舗'] },
  'visitkind.undertaking': {
    ordered: ['申込', '申込み', '申込だけ'],
    agreed: ['契約した', '購入した'],
    discussion: ['見積もりだけ', '話を聞いただけ'],
  },
  'cashsale.exchange': {
    both: ['その場で引渡しと現金全額払い'],
    delayed: ['後日納品', '後日引渡し'],
    partial: ['頭金のみ', '後払い'],
  },
  'coolcost.saleKind': methods,
  'coolnotice.saleKind': methods,
  'coolnotice.channel': {
    paper: ['書留で発送した', '郵送した'],
    online: ['メールを送った', '送信済み', 'フォームから送信した'],
    oral: ['口頭だけ', '電話だけ'],
    draft: ['未送信', '下書き'],
  },
  'coolcost.object': { work: ['提供済みの役務'], goods: ['受取済みの商品'] },
  'unordered.purpose': { private: ['生活用', '個人用'], trade: ['営業用', '仕入れ'] },
  'unordered.dispatch': { wrong: ['誤配送', '誤配', '二重配送'], other: ['贈答', '贈り物'] },
}
