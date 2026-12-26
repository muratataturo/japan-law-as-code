import { basicRequest, basicInfo } from '../../router/basic-benefit.ts'
import { rejobRequest } from '../../router/reemployment.ts'

// Pension contributions, eligibility, accrual and deposit are different intents.
// Keep the stated benefit in scope even when only the second clause has a verb.
export function insuranceTopics(
  s: string,
  topics: Map<string, string>,
  notices: string[],
  withheld: string[],
) {
  const drop = (key: string) => {
    if (topics.delete(key)) withheld.push(key)
  }
  const add = (key: string, word: string) => {
    if (!topics.has(key)) topics.set(key, word)
  }
  if (
    /(?:国民年金|老齢基礎年金|老齢年金|年金は|年金の|年金が)/.test(s) &&
    /(?:振り?込(?:み|日)?|入金)(?:は|って|が|日)(?:いつ|何日|何月|も|と|[、。!?])/.test(s) &&
    !/口座|年金保険料|年金基金|企業年金|障害年金|遺族年金/.test(s)
  )
    add('pensionpay', '振')
  if (
    /国民年金(?:の?保険料)?(?:の)?(?:支払い?|納付)?(?:はいくら|は何円|どのくらい払|の額)|(?:第1号|国民年金)(?:の)?(?:月額|保険料額)(?:は|と|を|いくら)|国民年金の(?:年額|月額)(?:[、・とやは?]|$)|国民年金の?(?:納付方法|支払い方法|納め方)(?:と|や|・|、)(?:金額|月額|年額|保険料|掛け金)/.test(
      s,
    )
  )
    add('pensionfee', '国民年金')
  if (
    /(?:国民年金|老齢年金|基礎年金|加入期間|受給資格期間)[^。!?;]{0,45}年金(?:は|を|って)?(?:いつ|何歳)から(?:受け|もら|貰|受給)/.test(
      s,
    ) &&
    !/障害|遺族|企業年金|年金基金|私的年金/.test(s)
  ) {
    add('pensionbase', '年金')
    if (/厚生年金/.test(s)) add('pensionwork', '厚生年金')
  }
  if (/失業(?:給付|保険|手当)(?:と|や|・)休業手当|休業手当(?:と|や|・)失業(?:給付|保険|手当)/.test(s)) {
    add('jobqual', '失業')
    add('suspension', '休業手当')
  }
  const inclusion =
    /(?:国民年金|厚生年金)(?:と|や|・|、|及び)(?:国民年金|厚生年金)(?:保険)?(?:は|の|って|に)?(?:何歳まで入|何歳から入|加入(?!期間|履歴|記録|年数)|入[られるっ]|対象)/
  if (inclusion.test(s)) {
    add('national', '国民年金')
    add('kosei', '厚生年金')
  }
  if (
    /(?:国民年金|老齢基礎年金|基礎年金)(?:と|や|・|、|及び)(?:老齢)?厚生年金.{0,15}(?:受給|もら|貰|受け取|要件|条件|必要期間|何歳から)|(?:老齢)?厚生年金(?:と|や|・|、|及び)(?:国民年金|老齢基礎年金|基礎年金).{0,15}(?:受給|もら|貰|受け取|要件|条件|何歳から)/.test(
      s,
    )
  ) {
    add('pensionbase', s.includes('基礎年金') ? '基礎年金' : '国民年金')
    add('pensionwork', '厚生年金')
  }
  if (
    /(?:^|[。、!?])(?:私は|現在|今)?(?:満)?\d{1,3}歳(?:で|です|、|。).{0,16}(?:国民年金|厚生年金)(?:には|に)(?:入|加)/.test(
      s,
    ) &&
    /老齢/.test(s) === false
  ) {
    if (/厚生年金(?:には|に)(?:入|加)/.test(s)) add('kosei', '厚生年金')
  }
  if (
    /(?:国民年金|年金).{0,10}保険料.{0,12}(?:月額|年額|いくら|金額|何円|料金|月いくら|令和[89]年度はいくら)/.test(
      s,
    ) &&
    /国民年金/.test(s)
  )
    add('pensionfee', '国民年金')
  if (/国民年金(?:の?保険料)?.{0,15}(?:納期限|納付期限|いつまでに納|いつまでに払|支払期限)/.test(s))
    add('pensiondue', '国民年金')
  if (
    /国民年金の?保険料(?:を|も)(?:知りたい|教え|試算|計算|確認)/.test(s) &&
    !/免除|猶予|納付方法|加入手続/.test(s)
  )
    add('pensionfee', '国民年金')
  if (/(?:失業(?:保険|手当|給付)|基本手当|雇用保険)/.test(s)) {
    if (
      /(?:被保険者期間|加入期間)(?:は|の|を|で|に)?.{0,8}1[ヶカか箇]月(?:分)?(?:と|として|に)(?:数え|カウント|含|算入|扱)/.test(
        s,
      )
    )
      add('jobmonth', '被保険者期間')
    if (
      /所定給付日数|給付日数|受給日数|支給日数|何日(?:分|間)(?:くらい|ぐらい)?(?:受け|出る|もらえ|貰え)/.test(
        s,
      ) &&
      !topics.has('jobsenior')
    )
      add('jobdays', s.match(/給付日数|受給日数|支給日数|何日/)![0])
    if (
      /雇用保険.{0,6}(?:支給日数|給付日数|受給日数).{0,6}受給(?:資格|条件|要件)/.test(s) ||
      /(?:失業(?:保険|手当|給付)|基本手当).{0,20}(?:受給資格(?!者証)|加入期間は何|受給(?:条件|要件)|何か月必要|何ヶ月必要)|失業(?:手当|給付|保険)(?:は|って)?(?:もらえ|対象に)/.test(
        s,
      )
    )
      add('jobqual', s.match(/失業(?:保険|手当|給付)|基本手当|雇用保険/)![0])
    if (
      /(?:基本手当|雇用保険|失業(?:手当|保険|給付)).{0,27}待[期機](?:期間|は|と|が|も|の|[。!?、]|$)/.test(s)
    )
      add('jobwait', s.includes('待期') ? '待期' : '待機')
    if (topics.has('jobsenior') && !/65歳未満|一般の基本手当|別件で/.test(s)) {
      drop('jobdays')
      drop('jobqual')
    }
    if (
      topics.has('jobwait') &&
      !/所定給付日数|給付日数|受給日数|受け取|何日分|何日もら|失業(?:保険|手当|給付)は何日/.test(s) &&
      /待[期機](?:期間)?(?:は|って|が|も)?(?:それぞれ)?何日/.test(s)
    )
      drop('jobdays')
    if (
      (topics.has('jobqual') || topics.has('jobdays')) &&
      !/加入(?:対象|要件|条件|義務)|(?:週|所定).{0,5}時間|31日(?:間)?(?:雇用|以上)|雇用保険に入れ|加入でき/.test(
        s,
      ) &&
      /加入期間|雇用保険に入って|雇用保険に加入して/.test(s)
    )
      drop('jobcover')
  }
  if (
    /加入(?:期間|履歴|記録|年数)/.test(s) &&
    !/加入(?:対象|年齢|義務)|何歳から入|何歳まで入|加入でき/.test(s)
  ) {
    drop('national')
    drop('kosei')
  }
  if (
    topics.has('pensionwork') &&
    !/(?<!老齢)厚生年金(?:保険)?(?:に|の|は|って)?(?:加入(?:でき|対象|要件)|何歳まで|入れ)|厚生年金の加入年齢/.test(
      s,
    ) &&
    /老齢厚生年金/.test(s)
  )
    drop('kosei')
  if (
    topics.has('pensionbase') &&
    !/国民年金(?:保険)?(?:に|の)?(?:加入(?:でき|対象|要件)|何歳まで|入れ)|国民年金の加入区分/.test(s) &&
    /国民年金(?:の|に)?加入期間/.test(s)
  )
    drop('national')
  if (
    topics.has('pensionstart') &&
    /誕生日|何月分から|65歳になる月/.test(s) &&
    !/受給資格|要件|何歳から/.test(s)
  )
    drop('pensionbase')
  if (
    topics.has('pensiondue') &&
    topics.has('pensionfee') &&
    !/月額|いくら|何円|金額|付加|年額|保険料[とや、]|保険料[をも](?:教|知)|保険料の計算/.test(s)
  )
    drop('pensionfee')
  if (
    /年金.{0,5}保険料.{0,13}(?:納付|支払|振り?込|口座)/.test(s) &&
    !/定期振|年金の?(?:振込日|入金日|支給日)/.test(s)
  )
    drop('pensionpay')
  if (
    topics.has('jobcover') &&
    /給付日数|受給資格|失業(?:保険|手当|給付)/.test(s) &&
    !/雇用保険(?:に入|の?加入(?:でき|条件|対象)|の?適用|の対象|は何時間)|週.{0,8}時間/.test(s)
  )
    drop('jobcover')
  // Prefer the part identifying the requested quantity to a shared long prefix.
  const markers: Record<string, RegExp> = {
    pensionfee: /月額|年額|いくら|保険料[とや、]|保険料の金額/,
    pensiondue: /納付期限|納期限|支払期限|いつまでに/,
    pensionstart: /支給開始月|何月分から|受給開始月/,
    pensionpay: /振り?込|入金|支給日|支払日/,
    jobqual: /受給資格|受給条件|受給要件|基本手当の条件/,
    jobdays: /給付日数|何日分|所定給付日数/,
    jobwait: /待期|待機/,
  }
  for (const [id, re] of Object.entries(markers)) {
    const m = s.match(re)
    if (m && topics.has(id) && topics.size > 1) topics.set(id, m[0])
  }
  // A narrow amount question is outside the day-count and qualification tests.
  if (topics.has('pensionfee')) {
    // A month is a fiscal-year signal only next to this contribution.
    const affected =
      s.match(/(?:(\d{4})|令和(\d{1,2}))年(?:(度)|(\d{1,2})月分)(?:の)?国民年金/) ??
      s.match(/国民年金(?:の?保険料)?(?:は|の)?(?:(\d{4})|令和(\d{1,2}))年(?:(度)|(\d{1,2})月分)/)
    if (affected) {
      const year = Number(affected[1] ?? 2018 + Number(affected[2]))
      const month = affected[3] ? 4 : Number(affected[4])
      const fy = year - Number(month <= 3)
      if (month < 1 || month > 12 || fy < 2026 || fy > 2027) {
        drop('pensionfee')
        notices.push('通常の国民年金保険料は2026年度と2027年度の月分だけを収録しています。')
      }
    }
  }
  if (
    /(?:失業(?:保険|手当|給付)|基本手当|高年齢求職者給付金).{0,9}(?:日額|いくら|何円|金額)/.test(s) &&
    !/何日分|給付日数|所定給付日数|受給資格|受給要件|受給条件/.test(s) &&
    !rejobRequest(s) &&
    !basicRequest(s) &&
    !basicInfo(s)
  ) {
    drop('jobqual')
    drop('jobsenior')
    if (!notices.some((n) => n.includes('基本手当の日額')))
      notices.push('失業給付の金額は算定できません。受給資格の期間と給付日数を確認できます。')
  }
}
