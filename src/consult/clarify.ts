import { signalClarification } from './manoeuvre-guides.ts'
import { procedureChoice } from './procedure-choice.ts'
import { portalQuestion } from './portal-guides.ts'
import { internationalQuestion } from '../router/international.ts'
import { jobQuestion } from '../router/job-benefits.ts'
import { staffClarify } from './staff-clarify.ts'
import { unclearGarage } from '../router/garage.ts'
import { streetClarify } from './street-requests.ts'
import { pensionPeriod } from '../router/collection.ts'
import { moveInquiry } from '../router/resident-notice.ts'
import { mobilityClarify, separateMotor } from '../router/mobility.ts'
import { careClarify } from './care-clarify.ts'
import { cityNotice, noticeMail, taxMail, taxTypes } from './plan/case-context.ts'
import { changedShift } from './plan/work-questions.ts'
import { confirmBicycleGear, vehicleQuestion } from '../router/cycle-practice.ts'
import { askVehicle } from '../router/traffic-inquiry.ts'
import { roadScope } from './plan/road-context.ts'

export type VehicleIcon = 'cycle' | 'car' | 'motor' | 'moped' | 'scooter'
export type ProcedureSymbol =
  | 'id'
  | 'home'
  | 'city'
  | 'desk'
  | 'car'
  | 'files'
  | 'map'
  | 'globe'
  | 'clock'
  | 'person'
export type ContextOption = {
  symbol?: ProcedureSymbol
  label: string
  hint: string
  question: string
  vehicle?: VehicleIcon
}
export type Clarification = {
  subject:
    | 'road'
    | 'renewal'
    | 'shift'
    | 'tax-notice'
    | 'support'
    | 'resident'
    | 'tax-collection'
    | 'pension-period'
    | 'slip'
    | 'care-work'
    | 'child-office'
    | 'staff'
    | 'occupation'
    | 'employer'
    | 'certificate'
  prompt: string
  detail: string
  options: ContextOption[]
}

function paymentClarify(q: string): Clarification | undefined {
  if (moveInquiry(q)?.kind === 'ask')
    return {
      subject: 'tax-notice',
      prompt: '転居後に届いた通知書の税目はどれですか？',
      detail:
        '転居前の市区町村から届いても、税目によって理由が異なります。通知書に書かれた税目だけ確認してください。氏名、住所や通知書番号の入力は不要です。',
      options: [
        {
          label: '個人住民税',
          hint: '市区町村民税・道府県民税など',
          question: '個人住民税の通知書です。' + q,
        },
        {
          label: '固定資産税',
          hint: '土地・家屋がある自治体を確認（横浜市の例）',
          question: '固定資産税の納税通知書はいつ届くの？',
        },
        {
          label: '税目が分からない',
          hint: '書類の確認箇所を見る',
          question: '納付書の税目が分かりません。どこを確認しますか？',
        },
      ],
    }
  if (
    /^(?:その|この|具体的な|主な)?(?:計算(?:の)?方法|計算の仕方|どうやって計算する|どう計算すればいい)(?:は|を|について|が)?(?:知りたい|教えて(?:ください)?|どう(?:なっている|なりますか)|何)?(?:ですか?)?[。!?]*$/.test(
      q,
    )
  )
    return {
      subject: 'resident',
      prompt: '何を計算したいですか？',
      detail:
        '同じ「所得」でも、年収と控除後の金額では計算が異なります。別の内容なら下の欄で対象を教えてください。',
      options: [
        {
          label: '年収から税金と手取り',
          hint: '給与の総額が分かる',
          question: '給与年収から所得税と住民税、手取りを計算したい',
        },
        {
          label: '所得税の速算',
          hint: '控除後の課税所得が分かる',
          question: '課税所得から所得税を計算したい',
        },
        {
          label: '住民税の分割額',
          hint: '納税通知書の年税額が分かる',
          question: '住民税を普通徴収で4回に分けると各期の金額はいくら？',
        },
        {
          label: '勤務時間と休憩',
          hint: '1日の実働時間が分かる',
          question: '実働時間から休憩の最低時間を計算したい',
        },
      ],
    }
  if (
    /^(?:税金の|市役所から|区役所から|役所から|自治体から|自宅に)?(?:納税通知書|納付書)(?:が|は|を)?(?:届い(?:た|てる|ています)|届きました|来た|きた|送られてきた|受け取った)(?:[。!?、])?(?:けど|けれど|のは|が|んですが|のですが)?(?:なぜ|理由は|どうして|どうすれば|どうしたら|どうしよう|金額が分からない)?(?:ですか?|いいですか)?[。!?]*$/.test(
      q,
    )
  )
    return {
      subject: 'tax-notice',
      prompt: '書類の税目や状況を確認できますか？',
      detail: '書類の名前だけでは税金の種類や金額を確認できません。通知書の番号や氏名の入力は不要です。',
      options: [
        { label: '住民税の支払い', hint: '普通徴収の納付書がある', question: '個人住民税の普通徴収とは？' },
        {
          label: '住民税が給与天引きと重なった',
          hint: '自宅にも納付書が届いた',
          question: '住民税は給与天引きですが、自宅にも納付書が届いた',
        },
        {
          label: '退職後に住民税が届いた',
          hint: '何年の所得が対象か',
          question: '退職したのに住民税の通知書が届いたのはなぜ？',
        },
        {
          label: '税目が分からない',
          hint: '書類の確認箇所を知る',
          question: '納付書の税目が分かりません。どこを確認しますか？',
        },
      ],
    }
  if (
    /^(?:給与と)?(?:副業|副収入|ダブルワーク)(?:の|分の)?(?:住民税|給与の税金)(?:は|の払い方|を自分で払う方法)?[。!?]*$/.test(
      q,
    ) ||
    /^(?:副業|副収入|ダブルワーク)(?:の|は|では|分の|を始めたら|がある時に|があるとき)?(?:どうやって)?(?:税金|申告|税金の申告|税金の手続き?|税金の払い方)(?:を|は|が|の)?(?:払う|納める|必要|どうする|どうなる|どうしたらいい|どうすれば|知りたい|教えて)?(?:の|ですか|なの|なのか)?[。!?]*$/.test(
      q,
    )
  )
    return {
      subject: 'resident',
      prompt: '副業について何を確認したいですか？',
      detail: '所得税の確定申告と住民税の手続、勤務先での天引きを分けて考えます。',
      options: [
        {
          label: '申告が必要か',
          hint: '副業の20万円の目安を確認',
          question: '副業の所得が20万円以下でも申告は必要？',
        },
        {
          label: '副業の住民税を自分で払う',
          hint: '給与か、それ以外の所得かを確認',
          question: '副業分の住民税を自分で納めたい',
        },
        {
          label: '所得税の申告先',
          hint: '住所地と管轄の税務署',
          question: '所得税の確定申告書の提出先はどこですか？',
        },
      ],
    }
}

// A short copied question often loses the section heading. Never infer
// its subject from a source, a previous question or a neighbouring case.
export function clarify(text: string): Clarification | undefined {
  const q = text.trim().normalize('NFKC').replace(/\s/g, '')
  if (!q || text.length > 280) return
  const movement = signalClarification(text, q)
  if (movement) return movement
  if (
    /^(?:(?:この|その)?[「『"]?)?(?:生計(?:を|が|は|の)?(?:一(?:にする|とする|にしている|である)?|同じ|同一)|同一生計)[」』"]?(?:とは|って|の意味|について|のこと|というのは)?(?:どういう意味|何|なに|どういうこと|どういう事|何のこと|どういう状態|どんな場合|詳しく|教えて|の意味を教えて)?(?:ですか|でしょうか|ください)?[?。!]*$/.test(
      q,
    )
  ) {
    return {
      subject: 'resident',
      prompt: 'どの制度の「生計」について知りたいですか？',
      detail: '税の控除と健康保険では、確認する条件が違います。氏名や住所を入力する必要はありません。',
      options: [
        {
          label: '所得税の扶養控除',
          hint: '同居・別居や送金の考え方',
          question: '所得税の扶養控除で生計を一にするとは？',
        },
        {
          label: '住民税の扶養控除',
          hint: '別居している家族と生活費の負担',
          question: '別居の家族を住民税の扶養控除に入れられますか',
        },
        {
          label: '医療費控除',
          hint: '家族の医療費を含める条件',
          question: '生計を一にする家族の医療費控除について知りたい',
        },
        {
          label: '健康保険の扶養',
          hint: '被扶養者になる収入・家計の条件',
          question: '健康保険上の扶養に入る条件は？',
        },
      ],
    }
  }
  const international = internationalQuestion(q)
  if (international) return international
  const benefit = jobQuestion(q)
  if (benefit) return benefit
  const portal = portalQuestion(q)
  if (portal) return portal
  if (
    /^(?:(?:今週|先週|この週|[1一]週間)(?:分|の分)?の?(?:残業(?:時間|代)?|時間外(?:労働|手当)?|法定時間外)|残業時間)(?:の|は|を|が)?(?:いくら|金額|について|計算方法|計算|合計)?(?:を|は|が)?(?:計算して|して|したい|知りたい|教えて|出して|ですか)?(?:ください|ほしい)?[?!。]*$/.test(
      q,
    )
  )
    return {
      subject: 'staff',
      prompt: '残業の時間と賃金、どれを確認しますか？',
      detail: '週の計算では日ごとの実働を確認します。賃金の計算には月全体の法定時間外や深夜勤務も必要です。',
      options: [
        {
          label: 'この週の残業時間',
          hint: '曜日別に実働を入力。日と週の重複を除きます',
          question: '今週の法定時間外を勤務表から集計したい',
        },
        {
          label: '月給で金額を試算',
          hint: 'その月の時間外・法定休日・深夜',
          question: '月給制の割増賃金の金額を試算して',
        },
        {
          label: '割増率を調べる',
          hint: '時間外や法定休日ごとの最低率',
          question: '時間外・休日・深夜の割増率は？',
        },
        {
          label: '残業の上限',
          hint: '時間外労働の原則と36協定',
          question: '36協定による時間外労働の上限は？',
        },
      ],
    }
  if (
    /^(?:(?:今月(?:分)?|今回|私)の)?(?:残業代|残業手当|割増賃金|休日出勤手当|深夜手当)(?:が|は|を|の)?(?:いくら(?:払われる|になる)?(?:か|の)?|何円|金額|計算方法)?(?:を|が|の)?(?:計算して|計算したい|試算して|計算|知りたい|教えて|出して|もらえますか)?(?:ほしい|ください|ですか|ますか)?[?!。]*$/.test(
      q,
    )
  )
    return {
      subject: 'staff',
      prompt: '残業代や割増賃金のどこを確かめますか？',
      detail:
        '月給制の試算では割増の基礎になる金額と、所定時間・実際の時間を確認します。給与明細や会社名の入力は不要です。',
      options: [
        {
          label: '月給で試算する',
          hint: '残業・法定休日・深夜の金額',
          question: '月給制の割増賃金の金額を試算して',
        },
        {
          label: '割増率を調べる',
          hint: '時給制などでも確認できます',
          question: '時間外・休日・深夜の割増率は？',
        },
        {
          label: '月給に入れる手当',
          hint: '基礎から除く手当と一律支給の違い',
          question: '残業代の算定基礎に入る手当は？',
        },
        {
          label: '固定残業代がある',
          hint: '含まれている時間を超えた場合',
          question: '固定残業代に含まれる時間を超えても追加が出ない',
        },
      ],
    }
  const staff = staffClarify(q)
  if (staff) return staff
  if (
    /^(?:(?:職場|勤務先|会社|事業場|従業員|社員)(?:での|の|で)?)?(?:一般)?(?:健康診断|健診)(?:について(?:教えて)?|を教えて|のこと)?[。?]*$/.test(
      q,
    )
  )
    return {
      subject: 'occupation',
      prompt: '職場の健診について、どれを確かめますか？',
      detail: '事業者が行う健康診断が対象です。氏名、病名、検査数値は入力しないでください。',
      options: [
        { label: '時期と回数', hint: '通常・特定業務・歯科', question: '職場の健康診断はいつ実施する？' },
        { label: 'パートや契約社員', hint: '勤務時間と雇用期間', question: 'パートの健康診断は義務ですか？' },
        {
          label: '入社前の健診',
          hint: '前の結果を証明できる場合',
          question: '雇入れ時健診は前の結果があれば省略できる？',
        },
        {
          label: '費用と受診中の賃金',
          hint: '費用負担と受診時間の扱い',
          question: '会社の健康診断の費用と受診中の賃金は？',
        },
        {
          label: '結果の記録と通知',
          hint: '保存期間と医師の意見',
          question: '会社の健診結果の保管と本人通知は？',
        },
        {
          label: '監督署への報告',
          hint: '対象の種類と人数',
          question: '職場の健診結果を労基署に報告する義務は？',
        },
      ],
    }
  if (
    /^(?:(?:職場|勤務先|会社|工場)(?:での|の|で|に)?)?(?:休む場所|休める場所|休憩の場所|休憩場所|休むための設備|休憩施設|休憩と休養)(?:の設置|がない|を設ける|について|は必要|の決まり|の義務)?(?:は義務|ですか)?[。?]*$/.test(
      q,
    )
  )
    return {
      subject: 'occupation',
      prompt: 'どんなときに使う場所ですか？',
      detail: '使い道によって設置の条件が変わります。休憩の長さも別に確認できます。',
      options: [
        { label: '普段の休憩', hint: '実際に休める席や場所', question: '職場の休憩室の設置は義務？' },
        {
          label: '体調不良で横になる',
          hint: '休養室・休養所の人数基準',
          question: '職場に横になれる休養室は必要？',
        },
        { label: '勤務中の仮眠', hint: '仮眠の機会や寝具', question: '勤務中の仮眠場所の設置義務は？' },
        {
          label: '休憩の長さ',
          hint: '1日の労働時間ごとの最低時間',
          question: '会社で必要な休憩時間は何分？',
        },
      ],
    }
  if (
    /^(?:被保険者)?(?:資格)?(?:取得|喪失)届(?:の提出先|の期限|の提出期限|はいつまで|について|について教えて)?[。?]*$/.test(
      q,
    )
  ) {
    const end = q.includes('喪失'),
      subject = end ? '資格喪失届' : '資格取得届'
    const aim = q.includes('提出先') ? 'の提出先を知りたい' : 'の提出期限を知りたい'
    return {
      subject: 'employer',
      prompt: subject + 'はどの保険についてですか？',
      detail: '会社が提出する届出を確認します。個人番号や被保険者番号は不要です。',
      options: [
        { label: '雇用保険', hint: 'ハローワークに出す届出', question: '雇用保険の' + subject + aim },
        {
          label: '健康保険・厚生年金',
          hint: '年金事務所などに出す届出',
          question: '健康保険と厚生年金の' + subject + aim,
        },
      ],
    }
  }
  if (
    /^(?:雇用保険の?)?(?:離職票|離職証明書)(?:のこと|の手続き?|について|の相談|を教えて|について教えて)?[。?]*$/.test(
      q,
    )
  )
    return {
      subject: 'employer',
      prompt: '離職票について何を確認しますか？',
      detail: '会社側の手続と、退職した方の相談を分けます。',
      options: [
        { label: '離職票が届かない', hint: '本人からの確認先', question: '離職票が届かないときはどうする？' },
        {
          label: '書類の違い',
          hint: '離職票・離職証明書・退職証明書',
          question: '離職票と離職証明書、退職証明書の違いは？',
        },
        {
          label: '会社が添付する条件',
          hint: '本人の希望と離職時の年齢',
          question: '離職証明書を添付しなければならない条件は？',
        },
        {
          label: '後から必要になった',
          hint: '提出済みかどうかを確認',
          question: '離職票が後から必要になったので離職証明書を請求したい',
        },
      ],
    }
  if (
    /^(?:住民票(?:の写し)?|除票(?:の写し)?|戸籍(?:謄本)?|広域交付|住民票と戸籍)(?:のこと|の手続き?|を取る|の取り方)?(?:について|の相談|を教えて|を知りたい|が必要|について知りたい|について教えて)?[。?]*$/.test(
      q,
    )
  )
    return {
      subject: 'certificate',
      prompt: '何を確認したいですか？',
      detail: '必要な証明や手続を選んでください。住所や番号の入力は不要です。',
      options: [
        {
          label: '住民票・除票を請求できる人',
          hint: '本人・同一世帯・代理人・第三者',
          question: '住民票の写しを請求できるか確認したい',
        },
        {
          label: '写しに載る項目',
          hint: '続柄・本籍・個人番号など',
          question: '住民票に本籍や続柄、個人番号を記載できるか確認したい',
        },
        {
          label: '住所地以外で住民票を取る',
          hint: '広域交付で必要な条件',
          question: '住民票の広域交付の条件を確認したい',
        },
        {
          label: '本籍地以外で戸籍謄本を取る',
          hint: '請求者と本人確認',
          question: '戸籍謄本の広域交付の条件を確認したい',
        },
        {
          label: '以前の住所を証明する',
          hint: '転出前の記録や戸籍の附票',
          question: '住所の履歴を証明する方法を知りたい',
        },
        {
          label: '引っ越しの届出',
          hint: '住所を移したときの手続',
          question: '転入届は何日以内に出せばいいですか',
        },
      ],
    }
  const procedure = procedureChoice(q)
  if (procedure) return procedure
  if (unclearGarage(q))
    return {
      subject: 'road',
      prompt: 'どの車の保管場所について確認しますか？',
      detail:
        '登録車と四輪の軽自動車で、必要な手続や適用地域が異なります。住所やナンバーは入力せず、車の区分を選んでください。',
      options: [
        { label: '普通車・登録車', hint: '証明と変更届', question: '登録車の' + text },
        { label: '四輪の軽自動車', hint: '保管場所の届出', question: '軽四輪の' + text },
        { label: '場所の条件を確認', hint: '距離や広さ', question: '車庫の距離と保管場所の要件を教えて' },
      ],
    }
  const street = streetClarify(q)
  if (street) return street
  if (pensionPeriod(q))
    return {
      subject: 'pension-period',
      prompt: '年金から引かれる住民税のどの時期を調べますか？',
      detail: '初年度は納付書と天引きに分かれ、継続中は前半と後半で計算に使う年税額が変わります。',
      options: [
        {
          label: '初めて・再開した年',
          hint: '6月と8月の普通徴収、10月以降の3回',
          question: '住民税の年金天引き初年度は各回いくら？',
        },
        {
          label: '継続中の4・6・8月',
          hint: '前年の年税額から仮徴収を試算',
          question: '年金からの住民税の仮徴収はいくら？',
        },
        {
          label: '継続中の10・12・翌2月',
          hint: '今年の年税額と実際の仮徴収額を使用',
          question: '年金からの住民税の10月以降の本徴収額は？',
        },
        {
          label: '税額が変更された後',
          hint: '変更日で調整できる回が変わります',
          question: '住民税の年金天引きの税額変更後の本徴収は何月から反映？',
        },
        {
          label: '対象かどうか',
          hint: '4月1日時点の年齢・年金の種類など',
          question: '住民税の年金天引きの対象者の条件は？',
        },
      ],
    }
  if (
    /^(?:更新(?:の?(?:手続き?|方法|期間|やり方|仕方|期限))?|更新したい|更新するには|更新はどうする)(?:の?方法|は?(?:いつから|いつまで|どこで|どこ|どうする)|を?(?:教えて(?:ください)?|知りたい)|ですか)?[。?!]*$/.test(
      q,
    )
  )
    return {
      subject: 'renewal',
      prompt: '何を更新するご相談ですか？',
      detail: '手続や期限が変わります。候補にない場合は、更新したいものの名前を質問に加えてください。',
      options: [
        { label: '運転免許', hint: '更新期間・窓口・必要な手続', question: '運転免許の' + text },
        {
          label: '仕事の契約',
          hint: '有期契約の更新・雇止め',
          question: '契約社員の雇止めと契約の更新の条件は？',
        },
        {
          label: '賃貸住宅の契約',
          hint: '普通借家の更新後の期間',
          question: '普通借家の更新後の契約期間は何年？',
        },
      ],
    }
  const tax = paymentClarify(q)
  if (tax) return tax
  const mobility = mobilityClarify(q, text)
  if (mobility) return mobility
  if (separateMotor(q)) return
  if (
    /^(?:(?:運転(?:中|時)?|走行中)(?:の|に)?(?:スマホ|スマートフォン|携帯電話|ケータイ)(?:の)?(?:操作|使用|使用等)?|ながら(?:スマホ|スマートフォン|携帯)(?:運転)?|携帯電話使用等(?:の違反)?|スマホ運転)(?:のこと|って|の|は|について|の件|についての質問)?(?:違反|どうなるの|どうなの|を?教えて(?:ほしい|ください)?|知りたい|相談(?:です|したい)?|どんな違反)?(?:ですか|です|なの|でしょうか)?[?。!]*$/.test(
      q,
    )
  )
    return {
      subject: 'road',
      prompt: '運転中のスマホについて、何を確認しますか？',
      detail:
        '通話や画面の見方によって判断が変わります。違反の区分と車種が分かると、反則金の表も確認できます。',
      options: [
        {
          label: '禁止される使い方',
          hint: '画面の注視・通話・停止中',
          question: '運転中のスマホの画面や通話の禁止事項を知りたい',
        },
        {
          label: '反則金と点数',
          hint: '違反名と車種から確認',
          question: '携帯電話使用等の反則金と基礎点数を教えて',
        },
        {
          label: '2区分の違い',
          hint: '保持と交通の危険を比較',
          question: '携帯電話使用等の保持と交通の危険で反則金と罰則を比較したい',
        },
      ],
    }
  const requestedVehicle = askVehicle(q, text)
  if (requestedVehicle) return requestedVehicle
  const vehicle = vehicleQuestion(q)
  if (vehicle) {
    return {
      subject: 'road',
      prompt: 'どの乗り物での質問ですか？',
      detail:
        vehicle === 'lamp'
          ? '点灯する灯火の種類や、ほかに確認する装備が変わります。'
          : '交差点で右折するときの通行位置や曲がり方が変わります。',
      options: [
        { label: '自転車', hint: '一般のペダル式自転車', question: '自転車で、' + text },
        {
          label: '普通乗用車',
          hint: vehicle === 'lamp' ? 'ほかの車を引いていない普通乗用車' : '一般道を走る普通乗用車',
          question: '普通乗用車で、' + text,
        },
      ],
    }
  }
  const gear = confirmBicycleGear(q)
  if (gear)
    return {
      subject: 'road',
      prompt: gear === 'helmet' ? '自転車用ヘルメットのことですか？' : '自転車のライトのことですか？',
      detail: '自転車については安全な使い方を案内できます。ほかの用途なら、使用場面を書き加えてください。',
      options: [
        { label: '自転車', hint: '自転車に乗るときの装備', question: '自転車の運転について。' + text },
      ],
    }
  const care = careClarify(q)
  if (care) return care
  if (
    /^源泉徴収票/.test(q) &&
    /再発行|交付|なくし|紛失|発行|入手|どこでもら/.test(q) &&
    !/給与|給料|年金|退職|義務|死亡|法定調書|書面|提出|しない|されない|くれない|もらえない|拒否|期限|いつまで/.test(
      q,
    )
  ) {
    return {
      subject: 'slip',
      prompt: '何の源泉徴収票が必要ですか？',
      detail: '支払ったところが交付します。受け取ったお金の種類を選ぶと、発行元と手続を確認できます。',
      options: [
        {
          label: '給与',
          hint: '勤務先に依頼する場合',
          question: '給与の源泉徴収票の再発行はどこでできますか',
        },
        {
          label: '退職金',
          hint: '退職所得の証明が必要な場合',
          question: '退職所得の源泉徴収票はどこで発行しますか',
        },
        {
          label: '公的年金',
          hint: '日本年金機構が支払った老齢年金',
          question: '公的年金の源泉徴収票を紛失しました。再交付できますか',
        },
      ],
    }
  }
  if (
    /^(?:個人の?)?(?:住民税|市県民税|[市区町村]民税)(?:について|のこと|のことについて|に関して|の相談|に関する相談|って)(?:が|を)?(?:知りたい|教えて|教えてください|聞きたい|相談したい|相談|質問)?(?:ですか?|のですが)?[。!?]*$/.test(
      q,
    )
  ) {
    return {
      subject: 'resident',
      prompt: '住民税の何を知りたいですか？',
      detail: '給与から税額を試算するときだけ金額をお聞きします。制度や手続はそのまま確認できます。',
      options: [
        {
          label: '税額を試算したい',
          hint: '給与の所得税と住民税の内訳',
          question: '給与年収から所得税と住民税を試算したい',
        },
        {
          label: '自分にかかるか知りたい',
          hint: 'どの年の所得と住所を見るか',
          question: '個人住民税の納税義務者は誰ですか？',
        },
        {
          label: '申告が必要か確認したい',
          hint: '確定申告や勤務先の報告との関係',
          question: '住民税の申告はどんな場合に必要ですか？',
        },
        {
          label: '払い方を知りたい',
          hint: '納付書、給与や年金からの天引き',
          question: '住民税の納付方法は？',
        },
        {
          label: '問い合わせ先を探したい',
          hint: '通知を受け取ったときの確認先',
          question: '住民税の問い合わせ先を教えて',
        },
      ],
    }
  }
  if (
    /^(?:個人の?)?(?:住民税の?)?(?:特別徴収|天引き)(?:って|とは|について|の仕組み)(?:何|なに|教えて|教えてください|知りたい)?(?:ですか?)?[。!?]*$/.test(
      q,
    )
  ) {
    return {
      subject: 'tax-collection',
      prompt: '住民税を何から差し引く場合ですか？',
      detail:
        '給与と公的年金では対象や納め方が変わります。住民税以外なら「別の状況」で税や保険料の名前を補ってください。',
      options: [
        { label: '給与から', hint: '勤務先が毎月差し引く場合', question: '給与からの住民税の特別徴収とは？' },
        {
          label: '公的年金から',
          hint: '年齢などの対象条件',
          question: '住民税は公的年金から特別徴収される？',
        },
        { label: '自分で支払う場合', hint: '納付書などを使う普通徴収', question: '住民税の普通徴収とは？' },
      ],
    }
  }
  if (
    noticeMail.test(q) &&
    taxMail.test(q) &&
    /納税通知書/.test(q) &&
    !cityNotice.test(q) &&
    !taxTypes.test(q) &&
    !/過去|昨年|来年|退職|転職|(?:19|20)(?!26)\d\d年度|令和(?!8年|八年)\d+年度/.test(q)
  )
    return {
      subject: 'tax-notice',
      prompt: 'どの税金の納税通知書ですか？',
      detail:
        '税目と自治体、年度で発送時期が変わります。選択すると、確認先と横浜市または神奈川県の例を表示します。',
      options: [
        ['個人住民税（普通徴収）', '自分で納付する場合'],
        ['個人住民税（給与の特別徴収）', '勤務先で通知を受け取る場合'],
        ['固定資産税・都市計画税', '土地や家屋などのある自治体'],
        ['自動車税', '軽自動車を除く、都道府県の通知'],
        ['軽自動車税', '原付や軽自動車など、市区町村の通知'],
      ].map(([label, hint]) => ({ label, hint, question: label + 'の' + text })),
    }
  if (
    /養育費/.test(q) &&
    /いくら|何円|何万|どのくらい|どれくらい|金額|月額|上限|計算|^養育費[?。]*$/.test(q) &&
    !/法定|先取|通常の養育費|増額|減額|決め方|調停|請求方法|差押|児童扶養手当|所得税|住民税|婚姻費用|相場|必要書類|いつまで|何歳|慰謝料|財産分与|年金分割|税金/.test(
      q,
    )
  )
    return {
      subject: 'support',
      prompt: 'どの養育費について確認しますか？',
      detail: '取決めの有無と、支払う額・回収できる範囲のどちらを知りたいかで使う制度が変わります。',
      options: [
        {
          label: '通常の養育費の決め方',
          hint: '合意や家裁の手続を確認',
          question: '通常の養育費の決め方について。' + text,
        },
        {
          label: 'まだ取決めがない',
          hint: '離婚後の法定養育費の月額',
          question: '法定養育費の月額について。' + text,
        },
        {
          label: '取決め後の未払い',
          hint: '先取特権の上限を確認',
          question: '養育費の先取特権の上限について。' + text,
        },
      ],
    }
  if (changedShift(q) === 'ask')
    return {
      subject: 'shift',
      prompt: 'どんなシフト変更でしたか？',
      detail: '勤務が確定していたかと、休みになった時間を確認します。会社の責任については別に伺います。',
      options: [
        {
          label: '確定後に丸1日休み',
          hint: '休業手当の条件を確認する',
          question: '確定済みの勤務日が丸1日休み。' + text,
        },
        {
          label: '確定後に一部だけ短縮',
          hint: '部分休業の確認事項を見る',
          question: '確定後に一部の時間だけ休み。' + text,
        },
        {
          label: '確定する前・わからない',
          hint: '契約とシフトの確認事項を見る',
          question: '勤務日は確定前または確定か不明。' + text,
        },
      ],
    }
  const context = roadScope(q)
  if (
    context.riding ||
    (/(?:スマホ|スマートフォン|携帯電話)/.test(q) &&
      /賠償|故障|修理|電池|料金|充電|破損|盗難|見ないのに|(?:罰金|反則金)(?:ではなく|じゃなく)|(?:そもそも)?し(?:てい)?ない|取締りはどこ|聞いてない|いらない|経費|学校|身に覚え|免停|免許停止|何点で|についての統計|青切符を受けたら|英語で/.test(
        q,
      )) ||
    /勤務先|職場|勤務中|会議中|教室|オフィス|職務|就業規則|校則|労働|助手席|スポーツ|小説|英訳|和訳|翻訳/.test(
      q,
    ) ||
    /(?:自動車|(?<!転)車|クルマ|人)(?:が|は|の|だと|も)(?:右|左)(?:側|を|端)|対面交通|右側通行の国|左側通行の国|なぜ.{0,30}右側通行.{0,16}国/.test(
      q,
    ) ||
    context.earlier ||
    /キック|原付|オートバイ|自動二輪|バイク|電動車|自動車|クルマ|トラック|軽車両|乗用車|二輪|普通車|徒歩|歩いて|歩行者|歩く|車いす|車椅子|車(?:を運転|で|の運転)|海外|外国の|事故|過失|違反金額|工事|通行止め|補助|駐車|自転車|踏切|高速道路|罰金額|電車|鉄道/.test(
      q,
    )
  )
    return
  if (
    /取[り]?締|検挙/.test(q) &&
    /目的|理由|何故|どうして|なぜ|統計|件数|実績/.test(q) &&
    !/本人確認|身分証|危険行為|警告/.test(q)
  )
    return
  const path = context.path && /通れ|通行|通って|走れ|走って|走行|歩道は|歩道を/.test(q)
  const riding =
    /指導警告|指導取締|逆走|右側通行|二段階右折|路側帯|取[り]?締.{0,26}(?:身分証|本人確認)|(?:身分証|本人確認).{0,26}取[り]?締/.test(
      q,
    )
  const device =
    /運転|走行|運転中|違反|取[り]?締/.test(q) &&
    /イヤホン|イヤフォン|ヘッドホン|骨伝導|ハンドル.{0,10}(?:荷物|バッグ|袋)|傘差し|スマホ|スマートフォン/.test(
      q,
    )
  if (!path && !riding && !device) return
  const bike = {
    label: '自転車',
    hint: '自転車に乗って通行する場合',
    question: '自転車の運転について。' + text,
  }
  const walk = { label: '徒歩', hint: '歩行者として通る場合', question: '徒歩での通行について。' + text }
  return {
    subject: 'road',
    prompt: path ? 'どのように通る場合ですか？' : '自転車についての質問ですか？',
    detail: path
      ? '歩く場合と乗って走る場合で、確認する規定が変わります。'
      : '乗り物によってルールが変わります。別の乗り物なら質問に車種を加えてください。',
    options: path ? [bike, walk] : [bike],
  }
}
