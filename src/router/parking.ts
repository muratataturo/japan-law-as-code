import { parkingDocuments, outsideStreet } from './street.ts'

// A vehicle user's levy, the driver's fine, and a late charge have different
// subjects. Keep these four checks closed unless both subject and goal match.
export const parkingIds = new Set(['parkamount', 'parkday', 'parkuse', 'parkcredit'])
const owner =
  /放置(?:駐車)?違反金|放置(?:駐車|車両).{0,8}(?:使用者|持ち主|納付命令)|(?:駐車違反|駐禁).{0,8}(?:納付命令|使用者)|使用者.{0,7}放置駐車/
const mark = /(?:放置車両)?確認標章|標章|黄色い?紙|ステッカー|シール/
const caseType = /放置(?:駐車|車両|違反金)|駐車違反|駐禁/
const money = /いくら|幾ら|何円|金額|料金表|額の一覧|一覧表|額を?(?:確認|計算|調べ|知り)|何万/
const charge =
  /延滞金|手数料|督促料|レッカー|保管料|撤去費|分割|分納|駐車料金|駐車場代|反則金|罰金|損害|違約金|免許更新|年収|所得|税|賠償|慰謝料|給料|家賃|保険料|割引|減額|値引き|還付|返金|返って|返還|払い戻/
const drop =
  /放置(?:駐車)?違反金(?:の話)?(?:ではな|じゃな|でなく|とは関係な|以外|は不要|はいらな)|(?:放置駐車|放置車両|駐車違反|駐禁)(?:違反)?(?:でなく|ではな|じゃな)|(?:金額|回数|返金|返還|還付|使用制限|30日目)(?:の?(?:条件|計算|要件|額|確認))?(?:ではな|じゃな|でなく|は不要|はいらな)/
const excluded =
  /自転車(?!等?以外)|チャリ|駐輪|私有地|自治体の条例|マンション|個人間|無断駐車|私設|海外|韓国|台湾|カリフォルニア|アメリカ|中国の|中国で|駐禁詐欺|偽(?:の|物)|詐欺|フィッシング/
// A conjunction can share a money question with a second, independent subject.
const commonMoney =
  /放置(?:駐車)?違反金(?:(?:と|及び|、)(?:年収[^?。!]{0,15}の)?(?:所得税|住民税|税金|税額|手取り|自動車税|固定資産税|贈与税|相続税|印紙税|反則金)){1,4}(?:の|は|を|って|、|それぞれ|各々|合計|個別に|だと){0,5}(?:いくら|何円|金額|幾ら)/
const power = /(?:使用|運行)(?:の|が)?(?:制限|禁止)|使えなく|使えない|運転できなく/
const limit =
  /回数(?:の)?(?:基準|条件|要件|制限|上限|判定)|何回(?!も|分)|何度(?!も)|最長|上限|何(?:か|カ|ヶ|ケ|箇)?月|前歴(?:は|が)?.{0,5}(?:[0-9一二三四五六七八九]回|がある)|過去(?:の|6か月|半年).{0,9}(?:命令|[0-9一二三四五六七八九]回)/
const returns = /返金|戻って|戻る|戻り|返っ|返してもら|返され|還付|払い?戻|返還|取り?消/
const progress =
  /(?:還付|返還|返金|振込|入金|払戻)(?:手続|の?(?:申請|手続|窓口|時期|状況|日|書類|やり方|方法|口座|期限|期間)|されな)|いつ|何日|どこ|届かな|振り?込|まだ戻|口座番号|かかる時間|もう返|返ってこな/
const period =
  /(?:30|三十)日(?:目|後|間|以内|の期間|ルール|の数え方|経過|はいつ|を計算|がいつ)|(?:納付命令|放置違反金)(?:の)?例外(?:期間|の期間)/
const due = /支払期限|支払い?の?期日|納付期限|弁明期限|出頭期限|納期限|振込期限|いつまでに払/
function amount(q: string) {
  const common = commonMoney.exec(q)
  if (common) return common[0].split(/と|及び|、/)[0]
  const direct = q.match(/放置(?:駐車)?違反金(?:の?(?:本体|違反))?(?:の)?額(?!が違|を間違|の誤)/)
  if (direct) return direct[0]
  // Bound each amount word by the nearest explicit subject. "年収の税金と
  // 放置違反金はいくら" is explicit. "放置違反金の還付額" isn't a fee.
  for (const m of q.matchAll(new RegExp(money.source, 'g'))) {
    const left = q.slice(0, m.index),
      right = q.slice(m.index + m[0].length)
    if (/(?:いくら|何円)(?:ずつ|までなら|以上なら|払ったか)/.test(m[0] + right)) continue
    const named = [...left.matchAll(new RegExp(owner.source, 'g'))].at(-1)
    if (named && left.length - named.index <= 47 && !charge.test(left.slice(named.index + named[0].length)))
      return m[0]
    const next = owner.exec(right)
    if (
      next &&
      next.index <= 9 &&
      !charge.test(right.slice(0, next.index)) &&
      /^(?:か|の|で|になる|ですか|[?、])/.test(right)
    )
      return m[0]
  }
}
export function parkingRequests(text: string) {
  const hints = new Map<string, string>()
  const s = text
    .normalize('NFKC')
    .replace(/\s/g, '')
    .replace(/原動機付(?:き)?自転車/g, '原付')
  if (!caseType.test(s)) return hints
  for (const q of s.split(/別件|ところで|別の質問|話は変わ|[;]|(?:また|ついでに)[、,]/)) {
    if (!caseType.test(q) || drop.test(q) || excluded.test(q)) continue
    if (
      outsideStreet.test(q.replace(/自動車税/g, '')) ||
      /改正|値上げ|値下げ|昔の|以前の(?:金額|放置)|旧法|制度変更|引き上げられ|改定|当時の額/.test(q)
    )
      continue
    const known = owner.test(q)
    if (known && !/反則金と(?:の)?違い|放置違反金と(?:の)?違い|どちらが高い/.test(q)) {
      const hit = amount(q)
      if (hit && !hints.has('parkamount')) hints.set('parkamount', hit)
    }
    const d = period.exec(q)
    if (
      d &&
      (mark.test(q) || /納付命令|放置違反金の例外/.test(q)) &&
      !due.test(q) &&
      !/30日間(?:使え|使用|禁止|免停)|免許停止|免停|違反した日から/.test(q)
    )
      hints.set('parkday', d[0])
    const restriction = power.exec(q)
    if (
      restriction &&
      limit.test(q) &&
      !/異議|不服|審査請求|取消訴訟|申立|免許(?:の)?(?:停止|取消|使用制限)|免停|レンタカー契約|就業規則|何日(?:間)?(?:車|停止|使え)/.test(
        q,
      )
    )
      hints.set('parkuse', restriction[0])
    const refund = returns.exec(q)
    if (
      known &&
      refund &&
      (!progress.test(q) || /条件|要件|対象/.test(q)) &&
      /(?:条件|要件|対象|両方|二重|重複|どちらも|仮納付|反則金|公訴|審判|取消しと|取り消され|返金され|返ってく|返してもら|戻ってく|戻る(?:の|か|[?。]|$))/.test(
        q,
      ) &&
      !/異議|不服|取消訴訟|審査請求|盗難|誤納|過払い|二回|2回払|反則金が戻|反則金を返|反則金の(?:還付|返金)|キャンセル/.test(
        q,
      )
    )
      hints.set('parkcredit', refund[0])
  }
  return hints
}
export function selectedParkingSubject(detail: string, original: string) {
  return (
    (detail === parkingDocuments.provisional || detail === parkingDocuments.order) &&
    parkingRequests(detail + 'について、' + original).size > 0
  )
}
