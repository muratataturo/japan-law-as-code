import { pensionReliefRequest } from '../../router/pension-relief.ts'
import { enrollmentGuides } from '../../router/enrollment.ts'
import { pensionClauses, pensionPurposes } from './pension-purposes.ts'

// A present or past insurance affiliation is often given to explain who is
// claiming a benefit. Keep its tense and subject separate from the question.
const askEntry =
  /(?:加入|入)(?:しな|れ(?:る|ま)|らな|る(?:必要|義務|べき)|義務|すべき|するべき|対象|要件|条件|した方|する(?:の|か|必要|ことにな|義務)|でき|が必要|しなきゃ)|何歳(?:まで|から)|何号|加入区分|適用(?:され|対象|条件)/
const national =
  /国民年金(?:保険)?(?!基金)(?:に[もは]?|も|は|って|の|へ[もの]?)?(?:加入|入[るれら]|適用|何歳|何号)/
const employment =
  /(?<!老齢|障害|遺族)厚生年金(?:保険)?(?!基金)(?:に[もは]?|も|は|って|の|へ[もの]?)?(?:加入|入[るれら]|適用|何歳)/
function asks(text: string, subject: RegExp) {
  return text.split(/[。!?;、]/).some((clause) => {
    const m = clause.match(subject)
    if (!m) return false
    const local = clause.slice(m.index)
    const request = local.slice(m[0].length - (m[0].match(/加入|入[るれら]|適用|何歳|何号/)?.[0].length ?? 0))
    return askEntry.exec(request)?.index === 0
  })
}

function pensionSegment(q: string) {
  // Bind one shared predicate to the named schemes, in either order.
  const group =
    q.match(
      /(?<!遺族|障害|老齢)((?:(?:国民年金|雇用保険|厚生年金(?:保険)?|健康保険|健保)(?:[、,とやも・]|及び)){1,3}(?:国民年金|雇用保険|厚生年金(?:保険)?|健康保険|健保))(?:って|は|の)?(?:両方|どっち|どちら|それぞれ|全部)?(?:も|に|に[もは]|は|の)?(?:適用(?:され|条件|対象)|加入(?:条件|要件|対象|でき|義務|しな|する必要|するの)|入る(?:の|必要|か|[?。!]|$)|入れ[るま]|入らな|何歳(?:まで|から))/,
    )?.[1] ?? ''
  const goals = pensionPurposes(q)
  const askNational =
    goals.household || goals.nationalPeople || group.includes('国民年金') || asks(q, national)
  const askEmployee =
    goals.employeePeople || goals.employeeDuty || group.includes('厚生年金') || asks(q, employment)
  const change = /離職|退職|辞め|退社|やめ|失職|脱退(?!一時金)|再就職|切替|切り替|退いた/.test(q)
  const active =
    /(?<!老齢|遺族|障害)厚生年金(?:保険)?(?:に[はも]?|は|へ)?(?:加入(?:して(?:いる|います|る)|中|しました|した(?:後|ら))|入って(?:いる|います|る)|被保険者)/.test(
      q,
    )
  const future =
    /(?:来月|予定|これから|入社予定|入社する).{0,19}厚生年金(?:保険)?(?:に|へ)?(?:加入(?:し|する)|入る)/.test(
      q,
    )
  const passed = /亡くな|亡[きい]|死去|死亡|他界|死んだ|死んで|先立たれ/.test(q)
  const survivor = /遺族(?:基礎|厚生)?年金/.test(q)
  const disability = /障害(?:基礎|厚生)?年金/.test(q)
  const claim =
    passed &&
    /年金.{0,16}(?:受け|受給|もら|貰|請求|出ま|出る)|遺族(?:厚生|基礎)?年金/.test(q) &&
    !/未支給|相続税|確定申告/.test(q)
  const ownNational = /国民年金/.test(q) && !/(?:年金基金|個人年金)/.test(q)
  const agePension = /老齢(?:厚生|基礎|の)?年金|退職年金/.test(q)
  const leavingJob =
    !/年金基金|退職年金|企業年金|脱退一時金|遺族|税|年金額|障害|死亡|亡くな/.test(q) &&
    /退職|会社.{0,3}(?:辞め|やめ)|離職|退社/.test(q) &&
    /年金.{0,12}(?:手続|どうす|どうな|どうし|切り?替|何をす|いつまでに(?!もら))/.test(q)
  const changeSpouse =
    ownNational &&
    /結婚|配偶者|妻|夫(?:は|が|の|に)|第3号|被扶養配偶者|扶養に/.test(q) &&
    /加入|入る|払|納め|手続|区分|何号|保険料/.test(q) &&
    !passed &&
    !/控除|申告|年末調整|証明|離婚|分割|年金額/.test(q)
  const filingSlip = ownNational && /納付書/.test(q) && /届|送|就職|入社|加入/.test(q)
  const separate =
    ownNational &&
    !change &&
    !changeSpouse &&
    !passed &&
    (active || future || /会社員|正社員|公務員|厚生年金に入りました/.test(q)) &&
    /国民年金(?:にも?|も|は|の|には|って|へ[のも]?)?(?:別に|同時に|重ねて|自分で)?(?:加入|入[るられ]|保険料|必要|払|納|別|どう|手続)/.test(
      q,
    ) &&
    !/加入期間|適用事業所|何歳まで|履歴|記録|納付期限|何円|いくら|未加入|加入していな|入っていな|控除|年末調整|計算|申告|扶養外|第1号/.test(
      q,
    )
  const first = ownNational && (askNational || /保険料.{0,12}(?:納め|払|免除|負担)/.test(q)) && !passed
  const willing = /任意加入|任意に|資格期間.{0,6}(?:足り|不足|満たし)|年金額.{0,5}(?:増や|増額)|満額に/.test(
    q,
  )
  const sixty =
    ownNational &&
    (willing || /6[0-9]歳(?:を?(?:超|過ぎ|すぎ|越え)|以降|からも|以上|になっても|ですが|でも)/.test(q)) &&
    /加入(?:でき|し|する|を)|加入の?条件|任意加入|入れ(?:ま|る)|入るには/.test(q)
  const seventy =
    /厚生年金/.test(q) &&
    (/高齢任意加入/.test(q) ||
      (/(?:7\d|8\d|9\d)歳(?:を?(?:過ぎ|超|すぎ|越え)|以上|から|以降|になっても|でも|ですが)/.test(q) &&
        /加入でき|入れ(?:る|ま)|任意|増や|続けられ|延長/.test(q)))
  const special =
    /特別支給.{0,7}老齢厚生年金|老齢厚生年金.{0,8}特別支給/.test(q) ||
    (/老齢厚生年金/.test(q) &&
      /長期加入|44年|昭和(?:[1-3]\d|4[01])年.{0,10}生まれ/.test(q) &&
      /いつから|何歳|受け|もら|貰/.test(q))
  const stop =
    /(?:老齢|厚生|基礎|国民)年金/.test(q) &&
    /(?:支給|支払)停止|受給を止め/.test(q) &&
    /希望|申[し出]|自分|撤回|取り消/.test(q) &&
    !/在職|給与|報酬|失業/.test(q)
  const abroad =
    /脱退一時金/.test(q) ||
    (/日本を離れ|出国|本国に?帰|帰国/.test(q) &&
      /外国|日本国籍を[持有]していない/.test(q) &&
      /年金/.test(q) &&
      /保険料|払い戻|返[還金]|一時金/.test(q))
  const tags = {
    ...pensionReliefRequest(q).tags,
    'pension-household': goals.household,
    'pension-coverage': goals.nationalPeople && !goals.overseas,
    'pension-expat': goals.overseas,
    'pension-payment': goals.payment,
    'pension-revision': goals.revision,
    'pension-division': goals.division,
    'pension-employed': separate && !filingSlip,
    'pension-slip': filingSlip,
    'pension-transition':
      (leavingJob || (change && first)) &&
      !changeSpouse &&
      !goals.household &&
      !disability &&
      !survivor &&
      !agePension &&
      !sixty,
    'pension-spouse': changeSpouse && !goals.household,
    'pension-disabled': first && disability,
    'pension-widowed': first && survivor,
    'pension-old':
      first && agePension && /受けて|受け取って|受給中|受給して|もらって|貰って/.test(q) && !sixty,
    'pension-survivors': claim,
    'pension-stop': stop,
    'pension-voluntary': sixty && !goals.overseas,
    'pension-extension': seventy,
    'pension-special': special,
    'pension-notification':
      /国民年金(?:の)?加入(?:の)?(?:お知らせ|ご案内|通知)|届出はお済みですか.{0,15}国民年金/.test(q),
    'pension-leaving': abroad,
    'pension-workplace':
      goals.shortHours ||
      goals.employeeDuty ||
      goals.employeePeople ||
      (/厚生年金/.test(q) &&
        /短時間労働者|(?<!ア)パート|アルバイト|牧師|住職|僧侶|聖職者|宗教法人|家族従業員|代表取締役/.test(
          q,
        ) &&
        (askEmployee || /雇用保険.{0,12}厚生年金.{0,10}(?:加入|適用|入れ)/.test(q))),
  }
  return { askNational, askEmployee, future, active, group, tags, goals }
}
export type PensionGuideKey = keyof ReturnType<typeof pensionSegment>['tags']

// Keep an explicit topic break between e.g. a first spouse's benefit and the
// speaker's new enrolment. Do not let one benefit suppress the other guide.
export function pensionContext(q: string) {
  const context = pensionSegment(q)
  const parts = pensionClauses(q)
  if (parts.length > 1) {
    const local = parts.map(pensionSegment)
    for (const key of Object.keys(context.tags) as PensionGuideKey[]) {
      context.tags[key] = local.some((x) => x.tags[key])
    }
  }
  const relief = pensionReliefRequest(q)
  if (relief.active) {
    for (const [key, shown] of Object.entries(relief.tags))
      if (shown) context.tags[key as PensionGuideKey] = true
    if (
      /退職|離職|失業|辞め|退社|厚生年金を抜/.test(q) &&
      /(?:国民)?年金(?:の|に|への?)?(?:加入方法|加入手続き?|切り?替え?(?:期限|手続き?)?)/.test(q) &&
      !/遺族|障害|死亡|厚生年金の加入|第3号|年金基金|海外|配偶者|任意加入/.test(q)
    )
      context.tags['pension-transition'] = true
    if (!/切り?替|第1号に|届出|加入手続|加入方法|国民年金に入|厚生年金を抜/.test(q))
      context.tags['pension-transition'] = false
  }
  return context
}

export function pensionQuestions(
  q: string,
  topics: Map<string, string>,
  notices: string[],
  withheld: string[],
) {
  if (!/年金/.test(q)) return
  const { askNational, askEmployee, active, future, group, tags, goals } = pensionContext(q)
  const drop = (...ids: string[]) => {
    for (const id of ids) if (topics.delete(id) && !withheld.includes(id)) withheld.push(id)
  }
  const keep = (id: string, word: string) => {
    const i = withheld.indexOf(id)
    if (i !== -1) withheld.splice(i, 1)
    if (!topics.has(id)) topics.set(id, word)
  }
  // "加入していますが …" is a premise. Never turn an answer about tax,
  // a family member or an application into a new coverage calculation.
  const premise =
    /^(?:保険)?(?:に[もは]?|へ|は)?(?:加入(?:し(?:た|まし(?:た|て)|て(?:い(?:た|る|ます)|る))|中)|入(?:った|って(?:い(?:た|る|ます)|る)|りました))(?:です)?(?:で|[、。]|後|が|けど|けれど|から|ので|のに|人|夫|妻|子|親|会社|場合|間|とき|おり|の?学生)/
  if (
    !askNational &&
    q
      .split('国民年金')
      .slice(1)
      .some((x) => premise.test(x)) &&
    !/国民年金の?(?:加入年齢|区分|加入条件|何号)/.test(q)
  )
    drop('national')
  if (
    !askEmployee &&
    q
      .split('厚生年金')
      .slice(1)
      .some((x) => premise.test(x)) &&
    !/厚生年金の?(?:加入年齢|対象年齢|加入条件)/.test(q)
  )
    drop('kosei')
  if (askNational) keep('national', /国民年金/.test(q) ? '国民年金' : '年金')
  if (askEmployee) keep('kosei', '厚生年金')
  const received = /(?:何歳|いつ)から.{0,6}(?:受給|もら|受け|貰)|受給資格|いつもら|受給の?条件/.test(q)
  if (received && !askNational && /国民年金に(?:加入(?:中|して(?:いる|います|いた))|入って)/.test(q))
    drop('national')
  if (
    !askNational &&
    /国民年金(?:に|には)加入してい(?:な|ま)/.test(q) &&
    (received || /もらえ|貰え|受け取れ|受給でき/.test(q))
  )
    drop('national')
  if (received && !askEmployee && active) drop('kosei')
  if (
    /老齢基礎年金/.test(q) &&
    /老齢厚生年金/.test(q) &&
    /違い|違う|異な|比較|どうちがう/.test(q) &&
    !/保険料|振込|年金額|手続/.test(q)
  ) {
    keep('pensionbase', '老齢基礎年金')
    keep('pensionwork', '老齢厚生年金')
    if (!askEmployee) drop('kosei')
  }
  if (group.includes('雇用保険')) keep('jobcover', '雇用保険')
  if (/健康保険|健保/.test(group))
    notices.push('勤務先の健康保険の適用は別に確認が必要です。加入の要件は制度ごとに異なります。')
  if (tags['pension-spouse'] && /国民年金(?:の)?保険料.{0,12}(?:払[いうわ]|納め|負担|必要|どうなる)/.test(q))
    keep('national', '国民年金')
  if (
    (active || future || /会社員|正社員|公務員|厚生年金に入りました/.test(q)) &&
    !askEmployee &&
    /国民年金/.test(q) &&
    !/国民年金(?:と|・)厚生年金/.test(q)
  )
    drop('kosei')
  if (tags['pension-spouse'] || tags['pension-employed'] || tags['pension-slip']) {
    if (
      !/第1号.{0,16}(?:月額|いくら|年額|金額)|国民年金(?:の?保険料)?.{0,8}(?:月額|いくら|年額|何円)/.test(q)
    )
      drop('pensionfee')
    if (!askEmployee) drop('kosei')
  }
  if (
    (tags['pension-employed'] && !future) ||
    tags['pension-slip'] ||
    tags['pension-old'] ||
    tags['pension-notification'] ||
    tags['pension-voluntary']
  ) {
    if (!/強制加入|第1号.{0,12}(?:対象|何歳|区分)|退職後の加入年齢/.test(q)) drop('national')
  }
  if ((tags['pension-workplace'] && !/パート|アルバイト/.test(q)) || tags['pension-extension']) {
    const ordinary =
      /常用|フルタイム|正社員|通常の従業員/.test(q) && !/増や|増額|任意|不足|満た[さし]/.test(q)
    if (!ordinary && !goals.employeeDuty && !goals.employeePeople && !/強制加入|加入年齢|何歳まで/.test(q))
      drop('kosei')
  }
  // A calculation for a regular employee cannot resolve part-time coverage.
  if (goals.shortHours && !goals.normalHours && !/通常の加入年齢|加入年齢|何歳まで/.test(q)) drop('kosei')
  if (goals.overseas && !/国内.{0,8}(?:強制加入|第1号|何歳|加入年齢)/.test(q)) drop('national')
  if ((goals.payment || goals.revision) && !goals.hasAmount) drop('pensionfee')
  if (goals.division && !goals.ownBenefit) drop('pensionwork')
  if (tags['pension-disabled'] || tags['pension-widowed']) {
    if (!askEmployee) drop('kosei')
    if (!/第1号の?通常の?保険料/.test(q)) drop('pensionfee')
  }
  if (
    tags['pension-leaving'] ||
    tags['pension-survivors'] ||
    tags['pension-stop'] ||
    tags['pension-special']
  ) {
    if (!askNational) drop('national')
    if (!askEmployee) drop('kosei')
    drop('pensionfee', 'pensiondue', 'pensionpay', 'pensionstart', 'pensionbase', 'pensionwork')
    if (!/何歳から成人|成人年齢|成年年齢|いつ成人/.test(q)) drop('adult')
  }
  if (
    /加入月数|加入記録|納付(?:した|済み?の)月.{0,7}確認|納付済月数|未納期間|年金定期便|ねんきん(?:定期|特別)便|年金の?(?:決定|裁定)請求/.test(
      q,
    )
  ) {
    if (!askEmployee) drop('kosei')
    if (!askNational) drop('national')
    if (
      !askEmployee &&
      !askNational &&
      (!enrollmentGuides(q).size ||
        /未納期間|納付済|年金定期便|ねんきん|決定請求|裁定請求|受給手続|国民年金/.test(q))
    )
      notices.push('加入記録の照合や受給の請求手続は年金事務所でご確認ください。')
  }
  if (/変遷|過去の.{0,28}保険料|歴代の?保険料|保険料の?推移/.test(q) && !/202[67]年度|令和[89]年度/.test(q)) {
    drop('pensionfee')
    notices.push(
      '過去の保険料の推移は扱いません。通常の国民年金保険料は2026年度と2027年度の月分を確認できます。',
    )
  }
}
