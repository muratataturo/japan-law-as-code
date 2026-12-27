import { termIds } from '../rules/term.ts'

const stopping = /雇い?止め|雇い?どめ|雇止|雇い?止まり|やといどめ/
const work =
  /有期(?:の)?(?:労働|雇用)?契約|有期雇用|有期労働|労働契約|雇用契約|契約社員|契約職員|パート|アルバイト|勤務先|勤続|雇入れ|継続勤務|労契法|労基法/
const alien =
  /賃貸|借家|賃借|借地|入居契約|テナント|保険契約|(?:携帯(?:電話)?|スマホ|通信|プロバイダ|クラウド|会員|保険|自動車保険|医療保険|車検|免許(?:証)?|定期券|パスポート|ポイント|クレジットカード|ドメイン)(?:契約|の(?:契約|有効期間|更新)|を更新|更新)|サブスク|レンタル|業務委託|委任契約|請負契約|代理店契約|フランチャイズ|在留期間|在留資格|外国の法律|海外勤務|米国法|中国法|米国で|アメリカで/
const end =
  /更新しない|更新せず|更新され(?:ない|なかった)|更新を?(?:しな|拒|断|打ち切)|不更新|更新拒否|次の契約はない/
const board =
  /契約の?更新上限|更新(?:回数|年数)?(?:の|に|には)?上限|通算(?:契約|雇用)?期間(?:の|に)?上限|上限(?:を|の)?(?:新設|短縮|引き下げ)|更新回数を(?:減|制限)/
const detail =
  /\d+年(?:間|超|勤務|継続|働|\d+月)|[\d一二三四五六七八九]+回(?:目|(?:以上)?更新)|更新.{0,6}[\d一二三四五六七八九]+回|継続勤務|勤続|明示|最終契約|初回|予告日|満了日|通知日|期限|予告期間|予告の?対象|足り|間に合|遅すぎ|計算|日付|\d+日前/
const written =
  /理由(?:の|を)?(?:証明|書面|文書)|理由を.{0,8}証明書|理由書|(?<!退職|離職|在職|給与)証明書.{0,8}(?:理由|雇い?止め)|雇い?止め(?:の)?証明書/
const renew =
  /雇い?止め法理|合理的な?期待|更新(?:の|への)?期待|更新を期待|更新.{0,8}(?:みなし|みなさ|認め|申し?込)|みなし承諾|承諾したもの|更新申込|更新を求め|雇い?止め.{0,12}(?:有効|無効|撤回|効力|不当|争[ういえ])|雇い?止めを拒否|更新拒(?:否|絶)の(?:効力|有効性|条件)|更新を拒否でき|更新しなければならな/
const scope = /(?:労働契約法|労契法)第?(?:19|十九)条/
export function uncertainTerm(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  return (
    q.length <= 76 &&
    !alien.test(q) &&
    stopping.test(q) &&
    /心配|不安|安心|安定|確約|されなくなる|なくなる|怖|こわ|いつまで続|いつまで大丈夫|いつ(?:から)?雇い?止めされなく|何回.{0,10}(?:されない|されません|されず)|何年.{0,12}(?:されない|されません)/.test(
      q,
    ) &&
    !/期限|日付|何日前|予告|証明|更新上限|法理|税金|年収|失業|退職|給付|保険|無期転換|明示|拒絶|権利/.test(q)
  )
}
export function termRequests(text: string) {
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const found = new Map<string, string>()
  const stop = stopping.test(q)
  const labor = work.test(q)
  const hook = stop || (labor && end.test(q))
  if (
    /(?:公務員|会計年度任用|国家公務|公立学校教員|船員|業務委託)(?:で|が|の|は|です|を|職員)/.test(q) &&
    !/民間/.test(q)
  )
    return found
  if (
    q.length > 300 ||
    uncertainTerm(q) ||
    (alien.test(q) && !/(?:別に|別件で|一方で).{0,8}(?:会社|有期|雇い?止め)/.test(q))
  )
    return found
  function add(id: string, pattern: RegExp) {
    const word = q.match(pattern)?.[0]
    if (word) found.set(id, word)
  }
  if (hook || /不更新(?:の)?理由証明書/.test(q)) {
    add('termletter', written)
    const actual =
      detail.test(q) ||
      /雇い?止めの?予告(?:は|だけ|の|を|期|と|や|、|[?。]|$)/.test(q) ||
      /の予告(?:と|や|、)|予告は必要|事前予告(?:は|が)?必要|何日(?:前)?足り|予告なし|事前(?:に)?通知(?:は|が)?必要|事前通知がな|通知がなく|いつ告げ|いつ知ら/.test(
        q,
      )
    const onlyStory =
      /予告(?:を)?(?:受け|され|後|された|して)|(?:通知|予告)が来/.test(q) &&
      !/予告(?:の)?(?:時期|期間|期限|対象)|何日|何週間|何か月|間に合|いつまで|日(?:前|で|が|に)|遅|計算/.test(
        q,
      )
    if (
      actual &&
      !onlyStory &&
      (!/予告(?:手当|金)/.test(q) ||
        /雇い?止め.{0,8}(?:予告(?!手当|金)|通知)|満了.{0,12}雇い?止め|雇い?止めと解雇予告手当.{0,12}(?:それぞれ|違い|予告期間)/.test(
          q,
        ))
    ) {
      add(
        'termnotice',
        /予告(?!手当|金)|何日(?:前|間)|いつ(?:告げ|知ら|通知|伝え|までに(?:通知|伝え|予告))|通知(?:日|期限|期間)|満了.{0,10}雇い?止め|雇い?止めと解雇予告手当.{0,12}(?:それぞれ|違い|予告期間)|(?:通知|通告).{0,8}(?:必要|間に合|足り|前に|遅|がな)|\d+日前/,
      )
    }
  }
  if (
    (labor || stop || /更新(?:回数)?(?:の)?上限/.test(q)) &&
    board.test(q) &&
    /説明|新設|場合|短縮|初めて|設定|設け|引き下げ|減ら|短く|事前|追加|変え|変更|撤廃|理由/.test(q) &&
    !/短縮(?:せず|ではなく)|のではなく更新/.test(q)
  )
    add('termcap', board)
  if ((labor || stop) && /更新|次の契約|有期契約/.test(q) && !/労働時間|更新手続.{0,5}時間/.test(q))
    add(
      'termlong',
      /(?:更新|契約)(?:の)?期間.{0,9}(?:長く|できる限り長|長期化|長め)|期間を延ばす努力|長期の契約.{0,7}努め/,
    )
  if (scope.test(q) && /更新|雇い?止め|要件|みなし|申し?込/.test(q)) add('termrenew', scope)
  else if (stop || (labor && /更新|不更新|契約終了/.test(q))) add('termrenew', renew)
  if (
    found.has('termrenew') &&
    /無期転換.{0,9}申|無期契約.{0,8}申/.test(q) &&
    !/法理|合理的|みなし|雇い?止め.{0,4}(?:効力|有効|無効)|更新を求め|更新の?申/.test(q)
  )
    found.delete('termrenew')
  if (
    found.has('termnotice') &&
    /予告(?:期限は聞いていない|はいらない|は不要な情報|は聞いていない|の話ではなく|でなく|ではなく|を除く)/.test(
      q,
    )
  )
    found.delete('termnotice')
  if (found.has('termletter') && /理由証明書(?:でなく|ではなく|は聞いていない|を除く)/.test(q))
    found.delete('termletter')
  return found
}
export { termIds }

// 雇止めの予告と解雇予告は異なる。両方がある相談では日数や期限を
// 一方の主語と結び付けられる箇所に限る。単独の「20日前」等は保留。
export function separateNotice(text: string, rule: string) {
  if (!['termnotice', 'termletter', 'notice', 'fireamount', 'avgspan'].includes(rule)) return text
  const q = text.normalize('NFKC').replace(/\s/g, '')
  const firing = /解雇|予告手当/
  const expiry = /雇い?止め|雇い?どめ|不更新|満了|契約を更新しない/
  if (!expiry.test(q) || !firing.test(q)) return text
  if (/別の人|二人|2人|他社|前職|同僚|[AB甲乙]社/.test(q)) return ''
  const term = rule === 'termnotice' || rule === 'termletter'
  return q
    .split(/[。、,!?;]|(?:それと|と|や|一方)(?=(?:雇い?止め|解雇|予告手当|満了))/)
    .filter((s) => (term ? expiry : firing).test(s) && !(term ? firing : expiry).test(s))
    .join('。')
}
