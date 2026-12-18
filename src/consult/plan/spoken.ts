import { otherTransfer } from '../../router/language.ts'

// Treat a second everyday expression as a request only in a matching context.
// "5日" alone is neither the leave obligation nor the date of an administrative act.
export function spokenTopics(
  s: string,
  topics: Map<string, string>,
  add: (id: string, label: string) => void,
  notices: string[],
) {
  const match = (id: string, re: RegExp) => {
    const label = s.match(re)?.[0]
    if (label) add(id, label)
  }
  const labour = /有休|有給|年休|休憩|休けい|休み時間|最低賃金|最賃|解雇予告|無期転換/.test(s)
  if (labour) {
    if (!/希望時給|求人|時給(?:換算|計算|交渉)|時給の希望|平均時給|手取り時給|最低時給/.test(s))
      match('wage', /(?<!想定|例の|仮の|希望|平均)時給(?:が|は|の|:)?[0-9,一二三四五六七八九十百千]+円/)
    if (/最低賃金|最賃/.test(s)) {
      match('wage-conversion', /(?:月給|日給)(?:は|が|:)?[0-9,一二三四五六七八九十百千万]+円?/)
      match('wage-commission', /歩合給|出来高払い/)
    }
    // A sentence about an actual break at a monthly wage is not a paid holiday.
    if (/月給|日給/.test(s) && /休憩/.test(s) && !/年休|有給|有休|休暇|休み|休ん|付与/.test(s))
      topics.delete('leave')
    if (/有休|有給|年休/.test(s)) {
      match(
        'designation',
        /(?:会社|雇用主|使用者)(?:側)?(?:は|が)何日(?:分)?(?:を)?(?:取らせ|とらせ|取得させ|指定す)|(?:年に?|毎年|年間に?)?(?:5|五)日(?:は|を)?(?:取らな|とらな|使わな|取らせ|休まな|取得しな|消化しな)|(?:会社|社長|雇用主|使用者)(?:側)?(?:が|から|に)(?:休みを|日を|時季を|取得日を)?指定/,
      )
      match(
        'leave',
        /(?:有給|年休|有休)(?:休暇)?(?:が|の)?(?:付く|つく|もらえる)日数|(?:有給|年休|有休)(?:休暇)?(?:は|が|って|を)?何日(?:もらえ|取れ|付く|つく|[?。])|何日(?:の|分の)(?:有給|年休|有休)/,
      )
    }
    if (/勤務|働|バイト|労働|シフト|時給/.test(s))
      match('break', /休けい|休み時間|昼休み(?:は|が|って|なし|\d)/)
  }
  // A transfer from family can be a gift, loan or inheritance. Offer the topic,
  // but never assign general / special treatment from the relationship alone.
  if (!s.includes('贈与') && otherTransfer(s)) topics.delete('gift')
  if (/税|納める/.test(s) && !/相続時精算課税|贈与税の申告書/.test(s)) {
    const moneyFromFamily =
      /(?:親|父親?|母親?|両親|祖父母?|祖母|夫|妻|兄弟|姉妹)から(?:現金|お金)?(?:[0-9,一二三四五六七八九十百千万億]+円?)(?:を|の)?(?:もらった|貰った|もらう|受け取|贈与)/.exec(
        s,
      )
    if (moneyFromFamily && !otherTransfer(s)) {
      add('gift', moneyFromFamily[0])
      if (!s.includes('贈与'))
        notices.push(
          '親族から受け取ったお金は贈与の候補にしました。贈与の有無、課税方式と財産の区分を確認してください。',
        )
    }
    if (
      (s.includes('贈与') || topics.has('gift')) &&
      /相続もある|(?:生前)?贈与と相続(?:、|の|で|が|を)|相続と贈与/.test(s)
    ) {
      match('gift', /贈与/)
      match('estate', /相続/)
    }
  }
  if (/相続|遺産|亡くな|死亡届/.test(s)) {
    match(
      'inheritance',
      /誰が(?:法定)?相続|相続人(?:は|って|が)(?:誰|だれ)|誰がいくら(?:もら|受け取)|どう分配|誰と分け|遺産分割の割合|(?:兄弟|きょうだい|姉妹|子供|子ども|相続人)でいくらずつ(?:もら|受け取)/,
    )
    if (/亡くな/.test(s) && topics.has('inheritance') && !/年収|所得税|贈与/.test(s))
      match('estate', /税金(?:は|が|を|も|いくら)|税額(?:は|が|を|も|いくら)/)
    if (/贈与税/.test(s))
      match('estate', /相続(?:する|した|の)場合との?(?:違い|差|比較)|相続したら(?:税金|いくら)/)
    if (/遺産/.test(s) && !/会社|年収|所得税|給与|贈与|売上/.test(s))
      match('estate', /税金(?:って|は|が|を|も|に|いくら|[?。])|税額(?:は|が|を|も|いくら|[?。])/)
  }
  if (/普通借家|建物賃貸借|借家契約/.test(s) && !/借地借家法/.test(s))
    match('land', /借地(?:は|が|契約は|の期間は)(?:何|[0-9一二三四五六七八九十]+)年/)
  const loan = /借金|借入|元本|貸付|貸金|年利|[万億円]を?借り|借りた(?:金|お金)|ローン|返済/.test(s)
  if (
    !loan &&
    topics.has('consumer-delay') &&
    /(?:代金|料金|買い物|消費者契約)/.test(s) &&
    /(?:遅れ|遅延|延滞).{0,10}利息/.test(s)
  ) {
    topics.delete('interest')
  }
  if (loan) {
    match(
      'damages',
      /(?:返済|支払[い]?)(?:が|に|を)?遅れ(?:た|る|て)|延滞(?:時|した|すると|すれば|の場合|は)/,
    )
    match('interest', /(?<!遅延|延滞|遅延時の)金利|通常(?:は|時は)(?:年率?|年利)?\d+(?:\.\d+)?%/)
  }
  if (
    /通販|ネットで|買い物|ネット購入|注文|契約(?:を|は)|自分で契約/.test(s) &&
    /同意|勝手に|取[り]?消|保護者|親に|親の|返品/.test(s)
  )
    match('minor', /未成年|中学生|小学生|(?<!\d)(?:1[0-7]|[5-9])歳(?!以上|未満|から)/)
  if (/役所|行政処分|不服申し?立て|審査請求/.test(s) && !/民事訴訟|刑事訴訟|弁護士|費用/.test(s)) {
    match('suit', /(?<!取消|行政)訴訟(?:と|の|は|を|も|が|に|[、・])|裁判(?:は|の期限|を起こ|で争|に訴)/)
    if (topics.has('suit') && !/訴訟の期間と休日|休日|土日|年末年始|裁判所の休|末日/.test(s))
      topics.delete('court-day')
  }
  if (/祝日|休日|土日/.test(s))
    match('court-day', /(?:裁判|訴訟)(?:の|手続の)(?:期間の)?(?:末日|最終日|締切|締め切り|期限)/)
  if (/再可決|再議決/.test(s)) match('quorum', /何人(?:が|の)?出席|議事を開|出席者(?:は|が)何人/)
  if (/(?:議会|議員)/.test(s) && topics.has('repass') && !/国会|衆議院|参議院/.test(s))
    notices.push('再可決は衆議院での法律案を扱います。地方議会の議決は扱えません。')
  if (/(?:1[89]|2[0-9])歳|成人|成年にな/.test(s) && /契約.{0,8}(?:一人|ひとり|親の同意|単独)/.test(s)) {
    if (!/未成年/.test(s))
      notices.push(
        '契約については未成年者の同意の要否を扱います。個別の契約が有効かはこの判定では確認できません。',
      )
    match('adult', /(?:1[89]|2[0-9])歳|成人|成年にな/)
  }
}
