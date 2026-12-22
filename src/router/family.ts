// A mention of divorce is not a request to calculate all of its effects.
// Look for the requested dimension near its own subject. A shared deadline
// can govern two adjacent subjects, but an amount and a deadline cannot.
export const familyIds = new Set(['legalcare', 'carepriority', 'assetlimit', 'splitlimit', 'jointcare'])
const assets = /財産(?:の)?分与/
const pension = /(?:厚生)?年金(?:の)?分割|(?:厚生)?年金(?:を|の記録を)分け|3号分割|第?三号分割|合意分割/
const time =
  /いつまで|期限|時効|何年(?:間)?(?:以[内上]|まで|で|後まで|経つと|経過|だっ|です|間|[?、。]|$)|何年以内|申立期間|請求期間|申請期間|まだ(?:間に合|請求|申立)|間に合|何年経って|(?:離婚|別れ).{0,10}\d+年(?:後|経)|[25]年[かとや]|[25]年(?:以内|にな|に延|に変)/
const unrelatedPeriod =
  /対象期間|被保険者期間|婚姻期間|受給資格|加入期間|時効の中断|年金の支給|(?:審判|判決)の確定まで|不服申立|即時抗告/
const money =
  /金額|いくら|なんぼ|何万円?|上限|限度|月額|月に|どのくらい|どれくらい|何円|額は|計算|対象額|どっち|何が違|違い|比べ|比較|何人分|いかほど/
const agreement =
  /定め(?:が|の|を)?(?:な[いし]|ず)|決め(?:て(?:い)?な|ず|なかっ|て(?:い)?ません)|取り?決め(?:が|を|の|は)?(?:まだ)?(?:な[いしか]|て(?:い)?な|てません|ず|して(?:い)?な|がありません|無し|ありません|なく)|合意(?:が|は)?(?:ない|なし|なく|して(?:い)?な)|未合意|未決定|未定/
const statutory = /法定(?:の)?養育費|養育費(?:の)?法定(?:額|養育費)/
const security = /先取(?:特権|り?特権|り?権)|優先(?:弁済|して回収|権)/
const reject =
  /^(?:について|の話|の?こと)?(?:は|を|に)?(?:不要|ではなく|でなく|じゃなく|いらない|聞いていない|除[くい]|抜き|以外|なら結構|関係ない)/
export const supportLimit =
  /支払(?:い)?(?:能力|えな|ができ|を拒|の拒|の免除|の猶予|(?:が|は|も)?困難)|払え(?:ない|ません)|困窮|窮迫|収入(?:が|は)(?:乏|な[くい]|少な|低い)|失業中/
export const supportIntro =
  /法定(?:の)?養育費(?:制度)?(?:とは|って何|(?:の)?(?:意味|仕組み|趣旨|対象者|支払期間|対象期間)|.{0,8}(?:発生|適用|いつから|いつまで|何歳まで|日割))|(?:施行前|改正前|以前|より前|施行後)に離婚/
export const jointIntro =
  /どのような|どういう|どんな|具体(?:例|的に)|とは何|とはどの|の意味|単独行使の(?:範囲|条件)|場合を教|例を教|ケースを教/
const thirdParty =
  /親権行使者の?指定|口座(?:の|を)?開設|(?:氏|名前?|苗字|名字|振り?仮名)の?変更|戸籍|養子縁組|個人情報|開示請求|監護者の指定の申立|親権の喪失|親権停止|親権者変更/
const action =
  /単独(?:で|行使|に|決定)|1人で|一人で|片[方親]|一方(?:の親|だけ|で|が)|(?:父|母|自分|私|親)だけ|両親の同意|双方の同意|同意(?:が|は|を)?(?:いる|必要|なし|不要|なく)|共同(?:して|で|の決定)|[決き]められ|決めていい|決める|行使|日常(?:の)?行為|急迫|緊急|話[し合]いがまとまら|意見が(?:違|割|合わ)/
const process =
  /必要書類|提出書類|管轄|申立先|申請先|申立て?の方法|手数料|申立書|郵送|添付|届出先|どこで|どこに|書き方|どこの|税金|非課税|課税|確定申告|扶養控除|生活保護|児童扶養手当/
function periodQuestion(line: string, subject: RegExp, other: RegExp) {
  const m = subject.exec(line)
  if (!m) return
  const head = line.slice(0, m.index)
  const tail = line.slice(m.index + m[0].length)
  if (reject.test(tail) || /(?:請求|申立て?)?期限(?:が|は|も)?(?:あ(?:る|ります)|な[いし])/.test(tail)) return
  // An explicit value or eligibility request about this topic stays separate.
  const own = tail
    .replace(/^(?:には|は|の|って|について(?:は)?)[、,]/, '')
    .split(other)[0]
    .split(/[、,]|(?:と|及び|や|それと)(?=法定|共同|未払|養育費|離婚|親権|相続|年収|所得税)/)[0]
  if (/額|何割|割合|いくら|対象財産|税金|受給資格|必要書類|分け方|算定方法/.test(own) && !time.test(own))
    return
  if (unrelatedPeriod.test(own) && !/(?:請求|申立て?|申請)(?:の)?(?:期限|期間)/.test(own)) return
  if (time.test(own) || /(?:いつまでに|何年以内に|期限.{0,6}の|何年で時効の)$/.test(head)) return m[0]
  if (time.test(line) && other.test(line)) {
    const a = other.exec(line)!
    const bridge = line.slice(
      Math.min(m.index + m[0].length, a.index + a[0].length),
      Math.max(m.index, a.index),
    )
    if (
      /^(?:の)?(?:申立て?|請求|申請)?(?:期限|期間)?(?:と|も|及び|や|それと|あと|それぞれ|の|[・、,/]|それから|並びに)+$/.test(
        bridge,
      )
    )
      return m[0]
  }
}
export function familyRequests(text: string) {
  const out = new Map<string, string>()
  const q = text.normalize('NFKC').replace(/\s/g, '')
  if (!/養育費|親権|財産(?:の)?分与|年金|号分割|合意分割/.test(q)) return out
  const lines = q.split(/[。!?;]+/).filter(Boolean)
  function add(id: string, trigger: string | undefined) {
    if (trigger && !out.has(id)) out.set(id, trigger)
  }
  for (const [i, line] of lines.entries()) {
    const next = lines[i + 1]
    const clause =
      next &&
      /^(?:(?:子(?:供|ども)?(?:が|は)?[0-9一二三四五六七八九十]+人(?:で|の|なら|だと|の場合)?)|(?:月|月額|1人当たり))?(?:(?:どちら|両方|それぞれ)(?:も|の|は)?)?(?:いくら|いつまで|何年以内|上限は|期限は|月いくら|何円)/.test(
        next,
      )
        ? line + next
        : line
    const other = lines[i - 1] ?? ''
    add('assetlimit', periodQuestion(clause, assets, pension))
    add('splitlimit', periodQuestion(clause, pension, assets))
    const mentions =
      /養育費/.test(clause) ||
      (/養育費/.test(other) &&
        /^(?:この分の|その|この場合の|その場合の|このときの)?(?:先取特権|優先弁済)/.test(clause))
    const stat = statutory.exec(clause)
    const secured = security.exec(clause)
    if (mentions) {
      const compare = !!stat && !!secured
      const amount = money.test(clause)
      const payment = /差し?押さ?え|未払|滞納|未入金|回収|督促|強制執行/.test(clause)
      const named =
        stat &&
        !reject.test(clause.slice(stat.index + stat[0].length)) &&
        !/(?:算定表|口座|遡及|時効|手続|請求方法|何歳まで|いつまで|日割|申立|振込)/.test(
          clause.slice(stat.index + stat[0].length).split(/(?:財産分与|年金分割|先取特権)/)[0],
        )
      if (
        (named &&
          !supportLimit.test(clause) &&
          (!supportIntro.test(clause) || amount || compare) &&
          !/(?:非?課税|税金|生活保護|確定申告|児童扶養手当|住民税|所得税)/.test(
            clause.split(/[、,]/).find((a) => statutory.test(a)) ?? clause,
          ) &&
          (amount || compare || (!process.test(clause) && !payment))) ||
        (!stat &&
          !secured &&
          !payment &&
          !process.test(clause) &&
          amount &&
          agreement.test(clause + other) &&
          !/別居中|婚姻中|離婚前|認知|合意済|決めた|相場|算定表|標準額/.test(clause))
      )
        add('legalcare', stat?.[0] ?? '養育費')
      if (
        secured &&
        !/婚姻費用/.test(clause) &&
        !reject.test(clause.slice(secured.index + secured[0].length)) &&
        (compare || amount || !/手続|いつまで|方法|書類|どこに|必要な|申立|時効|婚姻費用/.test(clause))
      )
        add('carepriority', secured[0])
      else if (
        !secured &&
        payment &&
        /上限|限度|優先され|優先的|どこまで優先/.test(clause) &&
        !/給与|給料|預金|差押禁止|給付金/.test(clause)
      )
        add('carepriority', '養育費')
    }
    const joint =
      /(?:共同親権|親権(?:を|の)?共同(?:で)?(?:行使)?|父母(?:の)?双方が親権者|親権(?:の)?単独行使)/.exec(
        clause,
      )
    if (
      joint &&
      !reject.test(clause.slice(joint.index + joint[0].length)) &&
      !thirdParty.test(clause) &&
      !jointIntro.test(clause) &&
      !process.test(clause) &&
      action.test(clause) &&
      !/共同親権(?:から|を|と)(?:単独|解消|変更)|単独親権(?:から|と)|共同親権(?:に|を)(?:する|変え|変更|でき|求め)|共同親権と単独親権/.test(
        clause,
      )
    )
      add('jointcare', joint[0])
  }
  return out
}
