import {
  ceremonial,
  ceremonialNotice,
  familyTransfer,
  familyLoan,
  loanTaxTrigger,
  loanNotice,
} from './family-transfer.ts'
import { differentRecipient, differentRecipientNotice, giftWithIncome, grantLanguage } from './shared.ts'
import { inStorePurchase, otherTransfer } from '../../router/language.ts'

export const deductionNotice =
  '相続税の基礎控除を候補にしました。控除の種類を確認してください。ここでの税額は相続税の総額で、各人の納付額は計算しません。'
export const membershipNotice =
  '消費者契約に当たるかを先に確認してください。退会・解約に伴う費用と、料金の支払いが遅れたときの費用は別々に扱います。'
export const minorNotice =
  '未成年者の契約では法定代理人の同意の要否を確認できます。取消しや返金が実際に認められるかは個別確認が必要です。'
export const debtNotice =
  '貸付の条件が複数あるか、別の支払いも含まれています。1件ずつ元本と年率を確認してください。'
export const annualRateNotice = '月利や日歩を年率に換算していません。契約上の年率を確認してください。'

export const giftNotice =
  '親族から受け取ったお金は贈与の候補にしました。贈与の有無、課税方式と財産の区分を確認してください。'

export function loanLanguage(s: string) {
  return /金銭消費貸借|借金|借入|元本|貸付|貸金|年利|[万億円]を?(?:借り|貸した)|(?:借りた|貸した)(?:金|お金|[0-9]+[万億円])|ローン|返済/.test(
    s,
  )
}

export const membership = /ジム|フィットネス|スポーツクラブ|習い事|英会話|学習塾|サブスク|月会費|会員契約/
export const separateDebt =
  /(?:家賃|会費|配達|納品|荷物)(?:の支払[い]?)?(?:が|に|を|は)?(?:遅れ|遅延|滞納).{0,10}[0-9]+(?:%|パーセント)|返済済み|完済済み|(?:別に|他に|ほかに)[^。!?]{0,16}(?:借り|貸し|借金|融資)|(?:%|パーセント)(?:か|あるいは|または|又は)年(?:率|利)?[0-9]/
export function shortLateFee(s: string) {
  return (
    /借金|借入|元本|貸付|[万億円]を?借り|ローン|返済/.test(s) &&
    !/家賃|会費|納品|配達|配送|電車|出勤|遅刻|遅配/.test(s) &&
    s.match(
      /(?:[、,。]|(?<=%)で)(?:もし)?遅れ(?:たら|ると|た場合)(?:は|に)?(?:年(?:率|利)?|月利|日歩)[0-9]+(?:[.][0-9]+)?(?:%|パーセント)/,
    )?.[0]
  )
}

// A future grant and a past obligation refer to different periods.
export function distinctLeavePeriods(text: string) {
  const s = text.normalize('NFKC').replace(/\s/g, '')
  return (
    /(?:取得|取った|消化|使った|付与|付い|つい)/.test(s) &&
    /(?:次回|来年(?:度)?|翌年(?:度)?)(?:の付与|は何日|に付く|分の年休|の有給)/.test(s)
  )
}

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
      match('leave', grantLanguage)
      // A stated five-day schedule or a personal plan to take leave is not
      // the employer's annual obligation. Require words that express a duty.
      match(
        'designation',
        /(?:年に|毎年|年間に?)(?:5|五)日(?:は|を)?(?:休む|取る|取得する|消化する)(?:こと)?(?:は|が|の)?(?:必要|義務|決まり|ルール)|(?:会社|雇用主|勤務先|社長)(?:が|から|に).{0,10}?(?:年に|毎年|年間に?)(?:5|五)日(?:は|を)?(?:取れ|とれ|休め|取得しろ|消化しろ)(?:と|って)/,
      )
      if (/(?:取得|取った|消化|使った|付与|付い|つい)/.test(s)) {
        match(
          'designation',
          /(?:会社|勤務先|使用者|雇用主)(?:から|が|に).{0,12}あと何日|あと何日(?:は|を)?(?:取らないと|取る義務|取らせ)/,
        )
        if (distinctLeavePeriods(s)) {
          match('leave', /有給|年休|有休/)
          if (topics.has('designation'))
            notices.push('今回の取得義務と次回の付与は別の期間です。日数はそれぞれの期間で確認してください。')
        }
      }
      match(
        'designation',
        /何日(?:は|を)?(?:取ら|とら|使わ|消化し|取得し|休ま)な(?:いと|きゃ|ければ)|何日(?:の)?取得(?:が|は)?(?:義務|必要)/,
      )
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
  if (
    /(?:5|五)日(?:は|を)?(?:出勤|勤務|働|休みたい|休む予定|欠勤|希望)/.test(s) &&
    !/時季指定|義務|必要|取らないと|取らせ|取得しないと/.test(s)
  )
    topics.delete('designation')
  if (/産後|出産|赤ちゃんが生まれ/.test(s) && !/育児休業|育休|夫の休み|父親の休み/.test(s)) {
    match(
      'postpartum',
      /いつまで(?:仕事を|会社を|働くのを)?休|(?:職場|仕事|勤務)に?(?:復帰|戻)|(?:いつ|何週|何日)(?:から|後に)(?:仕事|働|勤務|出勤)/,
    )
    if (topics.has('postpartum') && /出産手当金|育児休業給付/.test(s))
      notices.push('出産手当金や育児休業給付の金額は対象外です。')
  }
  if (topics.has('registry') && /どこに|どこで|届出先|提出先/.test(s))
    notices.push('届出の期限のみを扱います。提出先や必要書類は市区町村に確認してください。')
  // A transfer from family can be a gift, loan or inheritance. Offer the topic,
  // but never assign general / special treatment from the relationship alone.
  if (!s.includes('贈与') && (otherTransfer(s) || /返金|立替分|立て替えた分|貸してた分/.test(s)))
    topics.delete('gift')
  if (
    (/税|納める/.test(s) || (/手取り/.test(s) && /年収|給与|年俸/.test(s))) &&
    !/相続時精算課税|贈与税の申告書/.test(s)
  ) {
    const explicit = giftWithIncome(s)
    if (explicit) add('gift', explicit)
    const moneyFromFamily = familyTransfer(s)
    if (moneyFromFamily) {
      add('gift', moneyFromFamily.text)
      if (!s.includes('贈与')) notices.push(giftNotice)
    }
    if (
      (s.includes('贈与') || topics.has('gift')) &&
      /相続もある|(?:生前)?贈与と相続(?:、|の|で|が|を)|相続と贈与/.test(s)
    ) {
      match('gift', /贈与/)
      match('estate', /相続/)
    }
  }
  if (topics.has('gift') && differentRecipient(s)) notices.push(differentRecipientNotice)
  const loanTax = loanTaxTrigger(s)
  if (loanTax) add('gift', loanTax)
  if (familyLoan(s) && topics.has('gift')) notices.push(loanNotice)
  // An event named as the reason for a gift is not an eligibility question.
  if (ceremonial.test(s)) {
    if (!/結婚(?!の?お?祝|式|資金)|婚姻(?!届|費用)/.test(s)) topics.delete('marriage')
    if (!/成人(?!の?お?祝|式|の日)|成年年齢|何歳で大人/.test(s)) topics.delete('adult')
    if (
      /贈与税|課税(?:対象|され)|税金/.test(s) &&
      /(?:もらった|もらう|受け取|いただい|貰った|贈与)/.test(s) &&
      !otherTransfer(s)
    )
      match('gift', ceremonial)
    if (topics.has('gift')) notices.push(ceremonialNotice)
  }
  if (/相続|遺産|亡くな|死亡届/.test(s)) {
    if (
      /(?:生前)?贈与/.test(s) &&
      /相続(?!時精算課税)/.test(s) &&
      /どっち|どちら|得[か?]|比べ|有利|差額|節税|比較/.test(s) &&
      !/相続時精算課税/.test(s)
    ) {
      match('gift', /(?:生前)?贈与/)
      match('estate', /相続/)
      notices.push(
        '贈与税と相続税は条件を分けて試算します。生前贈与を相続財産に加算する扱いや、どちらが有利かの判断は対象外です。',
      )
    }
    if (/遺産|相続人|相続分/.test(s) && !/贈与|保険金|遺族年金|相続放棄|所得税|給与|売上/.test(s)) {
      match('inheritance', /(?:いくら|どのくらい|どれくらい)(?:ずつ)?(?:を)?相続(?:でき|する|します|になる)/)
      match('inheritance', /(?:誰|だれ)がいくら(?=で[、,]|[?、。]|ずつ|の取り分|になる)/)
      if (
        !/配偶者(?:の)?控除|障害者控除|未成年者控除|外国税額控除|債務控除|税額控除|寄附金控除/.test(s) &&
        /控除した後の(?:税額|税金)/.test(s)
      ) {
        match('allowance', /控除した後/)
        match('estate', /控除した後の(?:税額|税金)/)
        notices.push(deductionNotice)
      }
    }
    if (/遺産|相続人|相続分/.test(s) && !/贈与|保険金|遺族年金/.test(s))
      match('inheritance', /(?:それぞれ|ひとり|一人|各自)(?:が|は)?いくら(?:ずつ)?(?:もら|受け取|相続)/)
    match(
      'inheritance',
      /誰が(?:法定)?相続|相続人(?:は|って|が)(?:誰|だれ)|誰がいくら(?:もら|受け取)|どう分配|誰と分け|遺産分割の割合|相続(?:する|できる|できた|した)割合|(?:兄弟|きょうだい|姉妹|子供|子ども|相続人)でいくらずつ(?:もら|受け取)/,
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
  if (/土地を借り|借地契約/.test(s) && /期間|何年|違い|違う/.test(s))
    match('building', /(?:家|建物|住宅|部屋|アパート|マンション)を借り/)
  const loan = loanLanguage(s)
  if (!loan && membership.test(s) && !/法人契約|事業用|雇用契約|業務委託/.test(s)) {
    match(
      'cancellation',
      /(?:退会|解約|中途解除|キャンセル)[^。!?、]{0,12}(?:違約金|解約料|手数料|キャンセル料)/,
    )
    match(
      'consumer-delay',
      /(?:支払い?|代金|料金|会費)(?:を|が|に|の)?(?:遅れ|遅延|延滞)[^。!?、]{0,9}(?:違約金|延滞金|利息|損害金|賠償)/,
    )
    // "退会します。違約金と会費の延滞金…" continues the same transaction.
    // Do not use a loan's interest cap for overdue membership fees.
    if (!/家賃|税金|公共料金|携帯料金|別の|他の|別件|ローン|遅刻|予約/.test(s)) {
      match(
        'cancellation',
        /(?:退会|解約|中途解除|キャンセル)(?:し(?:ます|たい|ました)|する|を希望)?[。!?、,](?:その(?:際の|時の)?)?(?:違約金|解約料|キャンセル料)/,
      )
      if (topics.has('cancellation')) {
        const fee = s.match(
          /(?:会費|月謝|料金|代金)(?:の)?(?:滞納|延滞)金|(?:違約金|解約料|キャンセル料)(?:と|や|、)(?:会費の)?(?:滞納|延滞)(?:時|した場合)?の(?:利息|延滞金|損害金)/,
        )?.[0]
        if (fee) {
          add('consumer-delay', fee)
          if (fee.includes('利息') && !/利息|利子|利率|金利/.test(s.replace(fee, '')))
            topics.delete('interest')
        }
      }
    }
    if (topics.has('consumer-delay') || topics.has('cancellation')) notices.push(membershipNotice)
  }
  if (!loan && /消費者契約|購入代金|商品代金|通販代金|サービス料金/.test(s))
    match(
      'consumer-delay',
      /(?:支払い?|代金|料金)(?:を|が|に)?(?:遅れた|遅れ|延滞).{0,12}(?:違約金|延滞金|利息|遅延損害金)/,
    )
  if (
    /ネット(?:で|購入)|オンラインで/.test(s) &&
    /買った|購入|注文/.test(s) &&
    !/店舗で購入|個人間|フリマ/.test(s)
  )
    match('mail-return', /返品|返せる/)
  if (/(?:[0-9一二三四五六七八九十]+歳|成年|成人)/.test(s)) match('adult', /大人(?:に|扱い|なの|です|[?。])/)
  if (
    topics.has('marriage') &&
    /親の(?:許可|同意)|保護者の同意/.test(s) &&
    !/未成年|契約|通販|購入|注文|買い物|取消|取り消|ローン|借入|買った/.test(s)
  )
    topics.delete('minor')
  if (
    !loan &&
    topics.has('consumer-delay') &&
    /(?:代金|料金|買い物|消費者契約)/.test(s) &&
    /(?:遅れ|遅延|延滞).{0,10}利息/.test(s)
  ) {
    topics.delete('interest')
  }
  if (loan) {
    const late = shortLateFee(s)
    if (late) add('damages', late)
    if (separateDebt.test(s) && /[%％]|パーセント|利息|金利|損害金/.test(s)) notices.push(debtNotice)
    if (late && /月利|日歩/.test(late)) notices.push(annualRateNotice)
    match(
      'damages',
      /(?:返済|支払[い]?)(?:が|に|を)?遅れ(?:た|る|て)|延滞(?:時|した|すると|すれば|の場合|は)/,
    )
    match('interest', /(?<!遅延|延滞|遅延時の)(?:金利|利子)|通常(?:は|時は)(?:年率?|年利)?\d+(?:\.\d+)?%/)
  }
  // 無利子だけでは、利息制限法上の上限を尋ねているとは言えない。
  if (
    loanTax &&
    /無利子|無利息/.test(s) &&
    !/利息制限|上限|限度|年利|金利|利率|(?<!無)利息|(?<!無)利子/.test(s)
  )
    topics.delete('interest')
  if (
    /通販|ネットで|買い物|ネット購入|注文|契約(?:を|は|も|が|でき|した|しました|して)|(?:自分|一人|ひとり)で契約/.test(
      s,
    ) &&
    /同意|勝手に|取[り]?消|保護者|親に|親の|返品/.test(s)
  )
    match('minor', /未成年|中学生|小学生|(?<!\d)(?:1[0-7]|[5-9])歳(?!以上|未満|から)/)
  if (/契約|訪問販売|購入|通販|申込/.test(s) && /未成年(?:者)?(?:の|による)?取(?:り)?消/.test(s)) {
    match('minor', /未成年(?:者)?(?:の|による)?取(?:り)?消/)
  }
  if (
    /未成年者?(?:ではな|じゃな|でな)/.test(s) &&
    !/(?<!\d)(?:1[0-7]|[5-9])歳|中学生|小学生|(?:親|保護者)の(?:許可|同意)/.test(s)
  )
    topics.delete('minor')
  if (topics.has('minor') && /取(?:り)?消|取消し/.test(s)) notices.push(minorNotice)
  if (inStorePurchase(s) && /返品/.test(s)) {
    topics.delete('mail-return')
    if (topics.size)
      notices.push('店舗で購入した商品の返品は対象外です。通信販売の返品とは区別してください。')
  }
  if (/役所|行政処分|不服申し?立て|審査請求/.test(s) && !/民事訴訟|刑事訴訟|弁護士|費用/.test(s)) {
    if (/処分を争|処分に不服|行政処分|処分の取消/.test(s)) {
      match('appeal', /(?:役所|行政庁|行政機関)(?:へ|に)の?申し?立て/)
      match('suit', /裁判所に(?:訴え|提訴)|裁判所へ(?:の)?提訴/)
      if (topics.has('appeal') && topics.has('suit') && !/審査請求|不服申し?立て/.test(s))
        notices.push(
          '行政処分について、審査請求と取消訴訟のどちらに当たるかを確認してください。別の申立てや訴訟の期限には使えません。',
        )
    }
    match('suit', /(?<!取消|行政)訴訟(?:と|の|は|を|も|が|に|[、・])|裁判(?:は|の期限|を起こ|で争|に訴)/)
    if (topics.has('suit') && !/訴訟の期間と休日|休日|土日|年末年始|裁判所の休|末日/.test(s))
      topics.delete('court-day')
  }
  if (
    /祝日|休日|土日/.test(s) &&
    /裁判(?:所)?(?:や|と)役所|役所(?:や|と)裁判(?:所)?/.test(s) &&
    /期限|締切|締め切り/.test(s)
  ) {
    match('court-day', /裁判(?:所)?/)
    notices.push(
      '裁判所の休日は民事訴訟での期間の末日について確認します。役所への一般の提出期限には当てはめられません。',
    )
  }
  if (/祝日|休日|土日/.test(s))
    match('court-day', /(?:裁判|訴訟)(?:の|手続の)(?:期間の)?(?:末日|最終日|締切|締め切り|期限)/)
  if (/国会|衆議院|参議院/.test(s) && /再可決|再議決/.test(s) && !/株主総会/.test(s)) {
    match('quorum', /(?:院|国会)で(?:議事を開く|議決する)(?:の|に)は何人/)
    if (topics.has('quorum') && !/出席|定足数/.test(s))
      notices.push('議事に必要な出席議員の数と、再可決に必要な賛成数を区別します。')
  }
  if (/再可決|再議決/.test(s)) match('quorum', /何人(?:が|の)?出席|議事を開|出席者(?:は|が)何人/)
  if (/(?:議会|議員)/.test(s) && topics.has('repass') && !/国会|衆議院|参議院/.test(s))
    notices.push('再可決は衆議院での法律案を扱います。地方議会の議決は扱えません。')
  if (
    /(?:1[89]|2[0-9])歳|成人|成年にな/.test(s) &&
    /契約.{0,8}(?:一人|ひとり|親の同意|単独)|(?:一人|ひとり|単独)で契約/.test(s)
  ) {
    if (!/未成年/.test(s))
      notices.push(
        '契約については未成年者の同意の要否を扱います。個別の契約が有効かはこの判定では確認できません。',
      )
    match('adult', /(?:1[89]|2[0-9])歳|成人|成年にな/)
  }
}
