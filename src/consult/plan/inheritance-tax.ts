import {
  taxConflict,
  differentAdditions,
  increaseTax,
  shares,
  shareGoal,
  taxPeople,
} from '../provision-questions.ts'

export const estateNotices = {
  life: '保険料を負担した人などで税目が変わります。相続税の対象となる金額を確認した後の非課税枠だけを扱います。',
  paid: '被相続人が負担した保険料に対応する部分だけを集計してください。',
  credit:
    '制限納税義務者や過去の適用、控除しきれない額の振分けは個別の確認が必要です。通常の控除枠からは判定できません。',
  spouse:
    '未分割財産は原則対象外で、分割見込書の添付等により後で適用できる場合があります。内縁・隠蔽など特別な事情を含むときは税務署等で確認してください。',
  order:
    '控除の計算順は未成年者控除、次に障害者控除です。ここで表示するのは別々の枠で、併用の可否や控除後の納付額は個別確認です。',
}

// A specific tax question often contains the name of a broader tax.
// Keep both only when the user separately asks for the broader calculation.
const estateContext = /相続|遺産|亡くな|被相続人|死亡|他界|遺贈/
const giftContext = /(?:生前|暦年)贈与|暦年課税|贈与財産|相続開始前.{0,14}贈与|贈与.{0,12}相続/
const expenses = /葬式費用|葬儀費用|葬式代|葬儀代|通夜|香典返し|読経|火葬|初七日|埋葬|納骨|葬祭費用|法事/
const worship = /墓地|墓石|仏壇|仏具|祭祀財産|神棚/
const relief = /非課税|課税対象|課税され|控除|相続税|差し引|引け|含め|税金|算入/
const period = /何年|いつから|いつまで遡|遡|さかのぼ|加算(?:対象)?期間|持ち戻し期間|加算対象はいつ|何年前/
const amount =
  /加算(?:する金)?額|いくら.{0,6}(?:足す|加算|持ち戻)|(?:足す|加算|持ち戻).{0,8}(?:いくら|金額)|100万|百万円|持ち戻し額|加算の?計算/
const extra =
  /請求方法|相場|再発行|取り寄せ|申請書|証明方法|納税猶予|延納|申告書|記載例|記入|添付|提出先|必要な?書類|手続き|必要ですか|どこで|いつまでに|どう申請|更正の請求|修正申告|再申告|相談窓口|書き方|証明書|領収書|取得費加算/
const numbers = /限度額|上限|いくら|何円|何万|金額|算出|計算|どのくらい|何歳|何年分|何人まで/
const headings =
  /(?:相続したら|相続するなら|遺産総額).{0,13}税金は|相続税の?総額|相続税額を?(?:計算|知り|試算)|相続税(?:額)?[がはをも]?(?:計算|試算|何円|いくら(?!まで))|(?:税金|税額)(?:の総額|も計算|はいくら)|(?:と|、|や|。)相続税(?:は|も|を|[?。]|$)/
const separateAllowance =
  /基礎控除(?:額)?(?:と|、|や|も|それぞれ|いくら|は|を計算)|法定相続人の数を(?:教|知|計算)|養子.{0,12}(?:何人|数え|人数)/
export function inheritanceTaxTopics(
  s: string,
  topics: Map<string, string>,
  notices: string[],
  withheld: string[],
) {
  const drop = (id: string) => {
    if (topics.delete(id) && !withheld.includes(id)) withheld.push(id)
  }
  const note = (message: string) => {
    if (!notices.includes(message)) notices.push(message)
  }
  const selected = new Set<string>()
  const ask = (id: string, trigger: RegExp, ok: boolean) => {
    const m = trigger.exec(s)
    if (!m || !ok) {
      drop(id)
      return
    }
    selected.add(id)
    topics.set(id, m[0])
  }
  if (
    !/相続|贈与|遺産|遺贈|死亡|葬|税額軽減|未成年者?控除|非課税|課税価格|課税遺産|暦年課税|配偶者控除|保険金|障[害がい]{1,2}者|扶養控除/.test(
      s,
    )
  )
    return
  const estate = estateContext.test(s)
  // A cutoff or an exemption in a different tax question says nothing
  // about the amount of an estate. Some lexical triggers span punctuation.
  const parts = s.split(/[。!?;]/).filter(Boolean)
  if (
    /非課税所得|住民税.{0,6}非課税/.test(s) &&
    !/基礎控除|人数|数え方|何人|相続税の?非課税|非課税枠/.test(s)
  )
    drop('allowance')
  const threshold = s.match(
    /相続税(?:って|は|が|の)?(?:かか(?:る|らない)のは)?(?:遺産(?:総額)?(?:が|は)?)?(?:いくら|何万|何円|どのくらい)(?:から|まで)|(?:遺産額?|相続額?)?(?:いくら|何万円?)(?:から|まで)(?:なら|で|が|は)?相続税/,
  )
  if (threshold && !/死亡[退保]|保険金|未成年|障[害がい]|配偶者|贈与税|非課税枠|納税猶予/.test(s)) {
    topics.set('allowance', threshold[0])
    if (!/相続税の?総額|別に相続税額|税金も|税額も/.test(s)) drop('estate')
  }
  const creditException =
    /(?:制限納税義務者|控除不足(?:額)?|既に.{0,16}控除|以前に?.{0,16}控除|控除.{0,8}(?:以前|前に|過去)|過去に.{0,14}使|扶養義務者|残額を誰|引き切れ|国外転出|海外に住)/.test(
      s,
    ) && /(?:障[害がい]{1,2}者|未成年)/.test(s)
  const procedural =
    extra.test(s) &&
    !numbers.test(s) &&
    !/(?:控除|非課税|含め|対象|何年).{0,6}(?:か|もの|費用|は|[?。])/.test(s)
  const taxQuestion = relief.test(s) && !procedural
  const life =
    /(?:死亡|生命|生命保険の死亡)保険金|死亡時の保険金|生命保険の(?:死亡|受取)金|死亡保険(?:の|は|で)/
  const pay = /死亡退職金|死亡退職手当|退職手当金|遺族が(?:もらう|受け取る)退職金/
  const deathCover = life.test(s) || pay.test(s)
  const targeted =
    /(?:課税|非課税|限度額|控除|税金|相続税)/.test(s) ||
    /死亡(?:保険金|退職金).{0,20}(?:枠|税|いくらまで)/.test(s)
  const validBenefit =
    targeted &&
    !procedural &&
    !/満期保険金|満期返戻|解約返戻|保険料控除|所得税.{0,8}(?:控除|確定申告)/.test(s)
  ask('lifeallowance', life, validBenefit && (estate || /非課税/.test(s)))
  ask('deathpay', pay, validBenefit && (estate || /非課税/.test(s)))
  if (deathCover && /何税|税金の種類|所得税か|誰が払|贈与税|保険料負担者/.test(s)) {
    note(estateNotices.life)
    if (!/非課税|限度額|控除枠/.test(s)) {
      drop('lifeallowance')
      drop('deathpay')
      const separateAmounts = parts.filter((p) => !life.test(p) && !pay.test(p))
      if (!separateAmounts.some((p) => /相続税/.test(p) && headings.test(p))) drop('estate')
      if (!separateAmounts.some((p) => /贈与税(?:額|の)?[がはをも]?(?:いくら|何円|計算|試算|税率)/.test(p)))
        drop('gift')
      if (!/課税所得|所得税(?:の税率|の計算)/.test(s)) drop('income')
    }
  }
  const base = /課税遺産総額|課税価格の?合計(?:額)?|基礎控除.{0,5}(?:引[くい]|差し引|残り)/
  const after =
    /課税遺産総額(?:と|、|や|も)|引[いく]|残[るり]|控除後の(?:遺産|金額|額)|課税遺産総額(?:を(?:求|計算|教|知)|は?(?:いくら|何円|どう))|課税価格の?合計.{0,22}基礎控除/
  ask(
    'estateprice',
    base,
    !procedural &&
      after.test(s) &&
      !/給与|所得税|贈与税の基礎控除/.test(s) &&
      (estate || /課税遺産総額|課税価格の?合計/.test(s)) &&
      !/課税遺産総額(?:が|は|:)?[0-9一二三四五六七八九]+/.test(s),
  )
  ask(
    'minorcredit',
    /未成年者?控除|未成年(?:者|の|で|が|なら|だ|は)|未成年.{0,6}相続人/,
    !procedural &&
      !creditException &&
      (/未成年者?控除/.test(s) || (estate && /控除/.test(s))) &&
      (!/所得税|住民税|扶養控除/.test(s) || /相続(?:税|人)?の?未成年者?控除/.test(s)),
  )
  ask(
    'disabilitycredit',
    /(?:特別)?障[害がい]{1,2}者/,
    !procedural &&
      !creditException &&
      estate &&
      /控除/.test(s) &&
      !/年末調整|所得税の障害|住民税の障害/.test(s),
  )
  if (creditException && estate && /控除/.test(s)) {
    if (!headings.test(s)) drop('estate')
    if (!separateAllowance.test(s)) drop('allowance')
    note(estateNotices.credit)
  }
  if (
    /障[害がい]{1,2}者(?:の所得税の?)?控除|扶養控除|未成年者?控除/.test(s) &&
    /所得税/.test(s) &&
    !/課税所得|所得税(?:の税率|の計算|はいくら|を計算)/.test(s)
  ) {
    drop('income')
    note('所得税の扶養・障害者控除等の判定は対象外です。相続税の控除とは分けて確認してください。')
  }
  const spouse = /(?:配偶者|夫|妻)(?:の|に|は|が|を|と|へ|なら|だけ|控除|軽減|特例|非課税)/
  const spouseRelief =
    /配偶者の?税額軽減|(?:配偶者|妻|夫)の?(?:税額)?(?:控除|軽減|非課税|特例)|配偶者.{0,6}相続税.{0,9}(?:非課税|軽減)|相続税.{0,8}(?:配偶者|妻|夫).{0,5}(?:軽減|非課税)|1億6[千0]|一億六千/
  const specialSpouse =
    /未分割|内縁|仮装|隠蔽|隠ぺい|分割(?:していない|が.{0,8}(?:まとまら|間に合わ|未了|できな))/.test(s) &&
    spouseRelief.test(s) &&
    estate
  if (specialSpouse) {
    if (!headings.test(s)) drop('estate')
    if (!separateAllowance.test(s)) drop('allowance')
    note(estateNotices.spouse)
  }
  ask(
    'spousecap',
    spouse,
    !procedural &&
      !specialSpouse &&
      spouseRelief.test(s) &&
      (estate || /配偶者の?税額軽減/.test(s)) &&
      !/贈与税の配偶者|年末調整|配偶者特別控除/.test(s),
  )
  ask(
    'surcharge',
    increaseTax,
    !differentAdditions.test(s) && !procedural && (estate || /孫養子|代襲/.test(s)),
  )
  const funeral = expenses.test(s) || /葬儀|葬式/.test(s)
  const bought = /(?:墓地|墓石|仏壇|仏具)代|買[っう]|購入|代金|代を|代は|費用|支出|葬式|葬儀/.test(s)
  ask(
    'funeral',
    funeral ? (expenses.test(s) ? expenses : /葬儀|葬式/) : worship,
    (funeral || (worship.test(s) && bought)) &&
      (taxQuestion || (!procedural && /葬式費用|葬儀費用/.test(s) && /含|範囲/.test(s))) &&
      !/給付|補助金|いくらかかる|申請先/.test(s),
  )
  ask(
    'ritualasset',
    worship,
    taxQuestion &&
      (estate || /非課税/.test(s)) &&
      (!bought ||
        (/(?:引き継|相続した|非課税|祭祀財産)/.test(s) &&
          !/(?:墓地|墓石|仏壇|仏具)(?:代|の?(?:購入|代金))/.test(s))),
  )
  const gifts = giftContext.test(s) && !/相続時精算課税|遺留分|特別受益|遺産分割|申告書の保存/.test(s)
  const addBack = /加算(?!税)|持ち戻|持戻|さかのぼ|遡|課税価格に|相続税.{0,16}足す|相続開始前/.test(s)
  ask(
    'giftperiod',
    /加算対象期間|持ち戻し期間|何年|いつから|遡|さかのぼ|加算期間/,
    gifts && addBack && period.test(s) && !procedural,
  )
  ask(
    'giftadd',
    /加算額|持ち戻し額|いくら|(?:100万|百万円)|加算の?計算|加算する金額|足す金額/,
    gifts && addBack && amount.test(s.replace(/贈与税(?:額)?[がはもを]?いくら/g, '')) && !procedural,
  )
  const international = parts.some(
    (p) => taxConflict.test(p) && (estateContext.test(p) || !/給与|所得税|雇用|源泉徴収/.test(p)),
  )
  if (estate && international && /相続人|相続分|総額|どう分け/.test(s)) {
    for (const id of ['allowance', 'estate', 'inheritance']) drop(id)
    note('国境をまたぐ相続で適用する法律や相続人の範囲は、国籍・居住地なども含めて個別にご確認ください。')
    return
  }
  if (
    /相続税(?:額)?(?:にかかる|に係る|の)?(?:加算税|加算金|延滞税)|(?:加算税|延滞税).{0,12}相続税/.test(s) &&
    !/相続税の?総額/.test(s)
  ) {
    drop('estate')
    note('加算税や延滞税は相続税額の2割加算とは別の制度です。加算税や延滞税の金額は計算できません。')
  }
  const pair = taxPeople.test(s) && shares.test(s) && shareGoal.test(s)
  if (pair) {
    topics.set('allowance', s.match(shares)![0])
    topics.set('inheritance', s.match(/(?:法定)?相続分/)![0])
    if (!headings.test(s)) drop('estate')
    note(
      '相続税の人数は放棄がなかったものとして数え、養子の算入には制限があります。法定相続分の確認は民法上の目安です。税額計算の仮定と実際の遺産分割を区別してください。',
    )
  }
  const newTopic = selected.size > 0
  if (gifts && addBack && !/贈与税(?:額|の計算|[はいもがを](?:何円|いくら|計算))/.test(s)) drop('gift')
  if (!newTopic) {
    if (
      (deathCover ||
        funeral ||
        worship.test(s) ||
        spouseRelief.test(s) ||
        /(?:未成年者?|障害者)控除/.test(s)) &&
      estate &&
      procedural
    ) {
      drop('estate')
      drop('allowance')
      note('控除の申告方法や必要書類、証明の可否は計算とは別に確認してください。')
    }
    return
  }
  if (!pair && !separateAllowance.test(s)) drop('allowance')
  else if (/基礎控除/.test(s)) topics.set('allowance', '基礎控除')
  if (
    headings.test(s) &&
    !topics.has('estate') &&
    /(?:相続したら|相続するなら|遺産総額).{0,13}税金は/.test(s)
  )
    topics.set('estate', '税金')
  if (!headings.test(s) || /相続税(?:は|が)?いくらまで/.test(s)) drop('estate')
  if (topics.has('estate') && /相続税の?総額/.test(s)) topics.set('estate', s.match(/相続税の?総額/)![0])
  if (!pair && !/法定相続分(?:の|と|を|は|、)|割合|取り分|どう分け/.test(s)) drop('inheritance')
  if (!/放棄.{0,12}(?:期限|何[ヶか]月|熟慮|いつまで)/.test(s) && /放棄(?:した|する|して)/.test(s))
    drop('renounce')
  if (/併用|どちらが先|順番/.test(s) && selected.has('minorcredit') && selected.has('disabilitycredit'))
    note(estateNotices.order)
  if (/(?:被相続人|亡くなった人|故人)以外.{0,12}(?:負担|払)/.test(s) && selected.has('lifeallowance'))
    note(estateNotices.paid)
}

export function inheritanceExemptionChoices(question: string) {
  const q = question.normalize('NFKC').replace(/[\s。、?!]/g, '')
  if (
    question.length > 300 ||
    !/^(?:相続(?:税)?(?:するとき|のとき|の時|時|で|には|における|について)?の?)?非課税(?:枠|限度額)(?:は|を|が|って|について)?(?:いくら|どれくらい|いくらまで|何円|何万|いくらですか|いくらなの|教えて|知りたい|教えてください)?$/.test(
      q,
    )
  )
    return
  const typed = /相続/.test(q)
  const choices = typed
    ? ['allowance', 'lifeallowance', 'deathpay', 'spousecap']
    : ['allowance', 'lifeallowance', 'deathpay', 'gift']
  return {
    kind: 'choose' as const,
    question,
    matches: choices.map((id) => ({ id, score: 0, terms: [], direct: false })),
    notices: [
      typed
        ? '遺産全体の基礎控除と、個々の財産に使える枠、配偶者の軽減は別々に確認します。'
        : '何についての非課税枠か教えてください。相続や贈与の相談なら下から選べます。NISAなどは対象外です。',
    ],
  }
}
