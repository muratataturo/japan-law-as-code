// Separate requests for a calendar result from requests for a form or
// an office. In particular, the day on a certificate need not be the last
// day worked. Never reuse a retirement date as a loss date.
import { pensionReliefIds } from './pension-relief.ts'
import { billingIds } from './billing.ts'
export const householdIds = new Set([
  ...billingIds,
  ...pensionReliefIds,
  'careturn',
  'nhistart',
  'nhiexit',
  'volend',
  'childmore',
  'childrank',
  'childdrop',
])
const dateWord =
  /14日|何日|何月|いつ|期[限間]|何か月|[0-9]か月|何ヶ?月|[0-9]{4}[年/-]|(?:昭和|平成|令和)[元0-9一二三四五六七八九十]+年|前月|翌月|翌日|当日|生年月日|[0-9]+月[0-9]+日|月割|月分/
const fiscal = /児童手当|子(?:供|ども)手当|こども手当/
const second =
  /第[2-9二三四五六七八九]子|次の子|[2-9二三四五六七八九]人目|下の子|すでに受給|既に受給|受給中|上の子.{0,8}もらって|増額|額改定/
const leaving =
  /扶養(?:から|を|が|の)?(?:外|はず|抜|ぬ|削除|取消|喪失|解除)|被扶養者(?:で|では)?なく|資格(?:を失|喪失)|任意継続(?:が|を|の|の期間が)?(?:[2二]年(?:の|で)?)?(?:終|おわ|切れ|満了|やめ|終了)/
const atWork = /就職|職場|会社|勤務先|被扶養者にな|扶養(?:に入|にな)|健保|社保|社会保険|協会けんぽ|資格取得/
const care = /介護保険(?:料|の保険料|の?第[一1]号)/
const national = /国保(?!組合|連)|国民健康保険(?!組合)/
const amount = /月額|いくら|何円|金額|総額|合計|年額|支給額の計算|額も計算/
const no = /以外|は不要|ではなく|じゃなく|はいいので|を除く/
export function householdDates(s: string, hints: Map<string, string>, stop: Set<string>) {
  if (!/介護保険|国保|国民健康保険|任意継続|手当|多子加算/.test(s)) return
  const add = (id: string, re: RegExp, omit: string[]) => {
    const cue = s.match(re)?.[0]
    if (!cue) return
    hints.set(id, cue)
    for (const k of omit) {
      hints.delete(k)
      stop.add(k)
    }
  }
  if (
    care.test(s) &&
    /(?:65|六十五)歳|第[一1]号|生年月日|[0-9]日生まれ/.test(s) &&
    /何月|いつから|開始月|月割|対象月|算定月|月から|月分|誕生月|何か月|開始日|前の月/.test(s) &&
    !/年金.{0,8}(?:天引き|徴収|引落|引き落)|特別徴収|普通徴収|支払期|納期限|納付書|納期|届く|発送|還付|所得控除|保険料控除|減免|滞納|40歳|免除|介護保険料.{0,6}(?:不要|以外|ではなく)/.test(
      s,
    )
  )
    add('careturn', care, /何号|第2号か|第2号と|加入区分/.test(s) ? [] : ['carecover'])
  if (
    national.test(s) &&
    !/後期高齢|75歳|マル学|生活保護|生命保険|雇用保険の扶養|医療費控除|転[出居入]|国保組合|国民健康保険組合|返還|返納|返金|治療用|労災|交通事故|療養費|国保(?:は|が|の)?(?:要ら|不要|以外|ではなく)/.test(
      s,
    )
  ) {
    const started =
      leaving.test(s) &&
      /入る|加入|いつから(?:国保|国民健康保険)|国保は|国民健康保険は|切り?替|手続|届|国保にする|資格取得/.test(
        s,
      )
    const known =
      /資格喪失日|扶養(?:の)?削除日?|扶養(?:から|を)(?:外|はず|ぬ|抜)|任意継続|被扶養者ではなく/.test(s)
    if (
      started &&
      known &&
      dateWord.test(s) &&
      !/保険料|国保税|資格喪失証明書.{0,12}(?:発行|いつ届|もら)|扶養に入る|国保(?:の)?(?:脱退|資格喪失日)|国保をやめ/.test(
        s,
      )
    )
      add('nhistart', national, ['nhi'])
    if (
      atWork.test(s) &&
      !/調べる方法|調べ方|証明書.{0,5}(?:なくし|紛失|無くし)|発行して|両方使|両方の保険|両方とも|学校で(?:けが|怪我)|どちらも使|保険の併用/.test(
        s,
      ) &&
      /就職|資格取得|加入|切り?替|なった|にな[るっ]|扶養に入|入っ|入る|切替|移る|会社の保険に変|脱退|資格喪失日/.test(
        s,
      ) &&
      /受診|医療機関|使え|使って|使える|利用でき|診察|適用され|診療|国保(?:の)?資格喪失日/.test(s) &&
      /最終日|何日|いつ|どっち|どちら|どの保険|何の保険|使え|使って|受診でき|受診は|加入(?:初)?日|加入した日|資格取得日|就職日|切替日|前日|当日|以降|加入後|喪失日/.test(
        s,
      ) &&
      !/退職|脱退後に|国保加入後|新しい職場の健康保険.{0,3}やめ|保険証をなく|忘れ|扶養から外|資格喪失後の受診|使ってしま|受診してしま|返し|払った|支払い済/.test(
        s,
      ) &&
      !hints.has('nhistart')
    )
      add('nhiexit', national, ['nhi'])
  }
  if (
    /任意継続/.test(s) &&
    /やめ|辞め|止め|終了|切れ|資格(?:喪失|を失|がな)|喪失日|脱退|[二2]年|再就職|終わ|満了|退会|解約|いつまで使え/.test(
      s,
    ) &&
    /いつ|何日|何月|満了日|終了日|資格喪失日|資格を失う日|終わる日|最終日|翌日|同日|当日|翌月|[0-9]+年[0-9]+月|受理日|使える日/.test(
      s,
    ) &&
    !/任意継続(?:を|は|に)?(?:しな|しませ|しない|不要|ではなく|以外)|保険料の計算|資格喪失証明書.{0,8}届く|保険料.{0,4}いくら/.test(
      s,
    ) &&
    (!hints.has('nhistart') ||
      /任意継続(?:(?!国保|国民健康保険|[。!?、]).){0,12}(?:いつまで|満了日|喪失日と|終わる日|喪失日は|やめる|やめたい|申出の受理日)|任意継続の資格取得日/.test(
        s,
      ))
  )
    add('volend', /任意継続/, /加入(?:の)?期限|申込期限|加入(?:の)?申請/.test(s) ? [] : ['voluntary'])
  if (hints.has('volend') && !/民法|何日後|起算日|初日算入|期間計算/.test(s)) stop.add('period')
  if (
    !(fiscal.test(s) || /多子加算/.test(s)) ||
    (!fiscal.test(s) &&
      /保育料|児童扶養手当|生活保護|教育費|幼稚園|給食費|障害児|入学金|自治体独自/.test(s)) ||
    /児童扶養手当|特別児童扶養|児童育成手当|大学無償|授業料|児童手当(?:は|が|を)?(?:不要|ではなく|除く|以外)|公務員|国外|海外|施設入所|里親|離婚|調停|教職員/.test(
      s,
    )
  )
    return
  const anchor = fiscal.test(s) ? fiscal : /多子加算/
  const avoid = no.test(s) && !/(?:年齢|就職|誕生日|もらう|進学)以外/.test(s)
  if (avoid) return
  const notAsked = [
    'childrequest',
    ...(/何歳まで|対象年齢|3歳の誕生|年齢の区切り/.test(s) ? [] : ['childage']),
    ...(amount.test(s) ? [] : ['childamount']),
  ]
  const down =
    /自立|独立|生計費|生活費|仕送り|監護|世話/.test(s) &&
    /減[る額っり]|加算がなく|減少|対象外|加算が終/.test(s) &&
    dateWord.test(s) &&
    !/3歳|卒業.{0,4}(?:する|した)|年度末|22歳になる/.test(s)
  if (down) add('childdrop', anchor, notAsked)
  if (
    fiscal.test(s) &&
    second.test(s) &&
    /(?:出生|生まれ|産まれ|うまれ|出産|誕生|産んだ|第[2-9二三四]子|[2-9二三四]人目|下の子)/.test(s) &&
    /何月|いつから|何日以内|15日|何日まで|いつまで|翌月|月末|増額月|開始月|年[0-9]+月|何か月|今月分|来月分/.test(
      s,
    ) &&
    /増[額え]|申請|額改定|請求|手続|支給|もらえ|受け取れ|期限/.test(s) &&
    !/(?:生まれたら|出産予定|生まれる予定).{0,12}いつまでに手続|書類だけ|振り?込まれ|入金はいつ|転入|受給者の変更|年齢で|所得制限/.test(
      s,
    )
  )
    add('childmore', anchor, notAsked)
  if (
    !down &&
    /多子加算|数え|含め|順位|カウント|第[三3]子/.test(s) &&
    /上の子|長[男女]|年長|兄|姉|大学生|就職|監護相当|生計費|仕送り|[0-9]{4}年[0-9]+月[0-9]+日生/.test(s) &&
    /(?:今|来|先|この|[0-9]+)月|生年月日|生計費|監護相当|仕送り|日常の世話|生活費|[0-9]+日生|判定|該当するか確認|負担して|加算がなくなるのはいつ|就職.{0,16}(?:加算|人数).{0,6}(?:いつ|何月)|上の子.{0,14}順位に/.test(
      s,
    ) &&
    !/申請先|書類|いつ届|公的年金|雇用保険|確認書の(?:書き方|用紙)|提出先/.test(s)
  )
    add('childrank', anchor, notAsked)
  if (
    (hints.has('childmore') || hints.has('childdrop') || hints.has('childrank')) &&
    /(?:月額|いくら|何円|支給額|金額)/.test(s) &&
    !/(?:所得税|住民税|給与|年金|保険料)(?:の)?(?:月額|金額|はいくら)/.test(s)
  )
    add('childamount', /月額|いくら|何円|支給額|金額/, [])
}
