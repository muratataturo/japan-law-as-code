import type { AnswerView } from './resident-letters.ts'
import { localTaxName } from './resident-notice.ts'

const compare =
  /違[いうっ]|ちが[いう]|異な|同じ|一緒|いっしょ|別(?:物|々|の税|です|なの)|区別|差は|比較|含(?:ま|む)|含め|のこと|関係|にあた|一部|合計|二つの税|2種類|二種類|どういう|どうちが|とは何|イコール|[=＝]/
const collection = /普通徴収|特別徴収|天引|差し?引|ひかれる|引かれ|徴収方法|引き?落とし/
const switchTo =
  /切り?替|切り?かえ|変えた|変更(?:し|でき|す|方法|手続|の|したい|したら|を|$)|してもら|にしたい|から引いて|に変え|替えられ/
const changingToSalary = /給与|給料|会社|勤務先|勤め先|職場/
const jobEnd = /退職(?!所得|金|手当)|退社|辞め|やめた/
const income =
  /給与年収|年収|額面|年俸|給与収入.{0,7}万|(?:給料|給与).{0,7}(?:万円|の税金|の手取り)|課税所得.{0,5}万|手取り.{0,6}(?:いくら|計算|試算)|税額.{0,5}(?:計算|試算|いくら)|税金の内訳/
const other =
  /法人|相続税|固定資産税|自動車税|介護保険|後期高齢者|保険料|保険税|社会保険|保険の|国民健康保険|企業年金|改正前|以前の制度|旧制度|改正案|法案|消費税|固定資産|国保|事業所税|海外|租税条約|所得税の源泉|外国税|英訳|翻訳|株式|配当|購入|詐欺|償却資産/
const filing = /申告(?:書|する|を|し|が|の|に|な|は|自体|時|不要|義務|必要|、|について|$)/
const medical = /医療費控除/
const question =
  /知りたい|教え|何[?か]|何です|なんです|って|どういう|どんな|とは|いくら|金額|足りな|使え|できる|対象にな|でしょうか|ですか|だろうか|でしょう|[?]/
const pension =
  /公的年金|老齢(?:基礎|厚生)?年金|年金(?:のみ|だけ|収入|所得|にも|も|で暮|です|生活|をもら|受給|には|に税|で生活|に住民税)/
const noOwnPension =
  /個人年金|企業年金|遺族年金の支給|年金保険料|厚生年金保険料|国民年金保険料|未支給年金|外国|海外|遺族年金以外|相続|申告|生命保険|非課税世帯|住民税世帯|給付金|定額減税|免除申請|寡婦控除|減免|保険料/
const reason =
  /どうして|なぜ|なんで|どういう|理由|かか|掛か|課税|対象|きた|来た|届[きい]|払う|いるの|取られ|税.*来る|税が来|税がきま/

// A procedure, payroll issue, or document in a tax question is not evidence
// of an annual income. A separate explicit request for a calculation wins.
export function residentExplanationsFor(q: string) {
  const chosen = new Map<string, AnswerView>()
  const avoid = new Set<string>()
  const withhold = new Set<string>()
  const keep = (id: string, view: AnswerView = 'standard') => chosen.set(id, view)
  const omit = (...ids: string[]) => ids.forEach((x) => avoid.add(x))
  const salary = () => {
    if (!income.test(q)) withhold.add('salary')
  }
  const parts = q.split(/[。!?;\n]+/).filter(Boolean)
  const namedTax = localTaxName.test(q)
  if (
    namedTax &&
    /住民税の?(?:申告|郵送)|民税(?:を|の)?申告/.test(q) &&
    /(?:郵送|申告)(?:を|をする|する)?(?:話|こと|質問)?(?:では|じゃ)な/.test(q) &&
    !/申告義務|申告の要否|副業|給与収入|確定申告の必要/.test(q)
  )
    withhold.add('townfile')
  if (
    namedTax &&
    /年収[0-9,.万千百億円]+の(?:会社(?!員)|職場|勤め先)|(?:父|母|友人|同僚|妻|夫|配偶者)の年収.{0,10}。私の住民税/.test(
      q,
    ) &&
    !/(?:私|本人|自分)の(?:給与)?年収|年収[0-9,.万千百億円]+の(?:税金|税額|所得税|手取り)|住民税は(?:いくら|何円)/.test(
      q,
    )
  )
    withhold.add('salary')
  if (
    namedTax &&
    /給与|給料/.test(q) &&
    /差し?引|引かれ|天引/.test(q) &&
    /残り|残額|会社を(?:やめ|辞め)|退職/.test(q) &&
    !/給与に|給与の税金|税金を知りたい|所得税.{0,6}試算|月給|年収|収入|税額|試算|手取り|いくら|何円|税率|年俸|税金は|内訳|給与所得控除/.test(
      q,
    )
  )
    salary()
  if (
    namedTax &&
    /申告(?:書)?(?:の|欄|に記入).{0,12}(?:記入|書き方|欄に)|申告欄の記入/.test(q) &&
    !/申告が必要|申告義務|申告の要否|副業|申告しなくて/.test(q)
  )
    withhold.add('townfile')
  for (const [i, part] of parts.entries()) {
    const prior = parts[i - 1] ?? ''
    const related =
      localTaxName.test(prior) &&
      prior.length < 78 &&
      !/別件|別の|話は変わ|ところで|それとは|妻|夫|同僚|知人|父|母|親族|家族/.test(prior + part) &&
      /^(?:また[、,]?|それでは|その場合|この場合|残り|残額|郵送|何を|手続き?|必要書類|その年|同封|年の途中|年度途中|なぜ|どうして|申告書|切り?替|証明書)/.test(
        part,
      ) &&
      !localTaxName.test(part)
    // A change of jobs can be in the immediately preceding sentence.
    // Do not attach it to another taxpayer's bill or an independent question.
    const sameWorker =
      prior.length <= 85 &&
      localTaxName.test(part) &&
      (jobEnd.test(prior) || /転職|再就職/.test(prior)) &&
      /^(?:その後|その分|同じ年|その年|今年|しかし|市|町|県|住民税|区民税|個人住民税|残り|残額|翌月)/.test(
        part,
      ) &&
      /残り|残額|給与|勤務先|転職|退職|徴収|前年/.test(part) &&
      !/妻|夫|父|母|家族|友人|同僚|別の|別件|他人|新入社員|兄|姉|弟|妹|国保|固定資産|給与年収/.test(
        prior + part,
      )
    const staffIntro =
      /給与(?:計算|事務)?担当|税務担当|経理担当|人事担当|特別徴収義務者|総務担当/.test(prior) &&
      !/住宅|父|母|家族|妻|夫|友人|転職|別件|退職|問い合わせた|確認した|所得税/.test(prior) &&
      /特別徴収/.test(part) &&
      !/別件|保険|年金/.test(part)
    const s = related || sameWorker || staffIntro ? prior + '、' + part : part
    if (!s || other.test(s)) continue
    const named = localTaxName.test(s)
    if (/住民税非課税世帯/.test(s) && /給付|助成|保育料|支援/.test(s)) omit('taito-person')
    if (named) {
      const postalRequest =
        /(?:郵送|発送|送付)して(?:ほしい|欲しい|もら|ください|くれ|もらえ)|送って(?:ほしい|欲しい|もら|くれ|ください)|取り?寄せ|取り?よせ/.test(
          s,
        )
      const noMail =
        /郵送(?:で)?(?:は|を)?(?:しない|したくな|しません|不要|以外|せず|する話では|じゃな|ではな)|郵送申告(?:は|を)?し(?:な|ません)/.test(
          s,
        )
      if (
        filing.test(s) &&
        (postalRequest || noMail) &&
        !/確定申告|国税|証明書|控除|申告義務|通知書|督促|副業|納付書|期限/.test(s)
      ) {
        if (postalRequest) keep('resident-form')
        else omit('resident-post', 'resident-form')
        omit('resident-filing', 'resident-return')
        if (!income.test(q)) withhold.add('townfile')
      }
      if (
        /生計(?:を|が|は|の)?(?:一|同じ|同一)|同一生計/.test(s) &&
        /扶養|配偶者控除/.test(s) &&
        !/控除額|年収|いくら|海外|離婚/.test(s)
      )
        keep('resident-separate')
      if (
        /年金/.test(s) &&
        /給与|給料/.test(s) &&
        /両方|両方とも|どちらから|複数|それぞれ|両方の収入/.test(s) &&
        /徴収|納付方法|納め方|どう納め/.test(s) &&
        !/個人年金|保険料|退職|控除|どちらかを選|選択|申告/.test(s)
      ) {
        keep('resident-pension', 'tax-annuity-share')
        keep('resident-salary', 'tax-payroll-share')
        salary()
      }
      const pair =
        (/[市区町村][・、]?[都道府県]民税|[市区町村]民税|[都道府県]民税/.test(s) && /住民税/.test(s)) ||
        (/[市区町村]民税/.test(s) && /[都道府県]民税/.test(s))
      if (
        pair &&
        compare.test(s) &&
        !/所得税|所得割|均等割|違いがあ|通知|証明|控除|手続|扶養|非課税|退職|申告|外国|税率|計算方法|納付方法|徴収|納め先/.test(
          s,
        )
      ) {
        keep('resident-parts', 'resident-groups')
        salary()
      }
      if (
        /所得税/.test(s) &&
        compare.test(s) &&
        !/計算|税率|いくら|何円|何年|天引|時期|何月|いつ|申告|どの年|年度|控除|税額|手取り|納め|前[年度]|翌年|納付|徴収|給与|年金|実例|年収|通知|扶養/.test(
          q,
        )
      ) {
        keep('resident-parts', 'tax-compare')
        omit('tax-year-local')
        salary()
      }
      if (
        /死亡|亡くな|他界|故人|死去/.test(s) &&
        /納付|どうな|扱い|かか|必要|誰が|支払|どうす|どのよう|納め/.test(s) &&
        !/死亡保険金|納税管理人|相続放棄|証明|退職|還付|控除|期限|扶養/.test(s)
      )
        keep('resident-death', 'tax-deceased')
      if (
        !noOwnPension.test(s) &&
        (pension.test(s) || /遺族年金|障害年金/.test(s)) &&
        reason.test(s) &&
        !/年金の他|徴収|滞納|給与|退職|天引|差し?引|納付書|支給停止|年金にかかる所得税|いくら|方法|何歳|非課税証明書|非課税所得|どんなもの|失業/.test(
          s,
        )
      ) {
        keep(
          'resident-exempt-income',
          /遺族年金|障害年金/.test(s) && !/老齢|年金のみ|年金だけ|受給者|納税通知|年金の種類/.test(s)
            ? 'standard'
            : 'tax-pension-income',
        )
        if (
          !/いつの|前の年|どの年|前年分|何年|時期|来年|いつ払|退職|退社|離職|支払月|転職|年収|年末調整/.test(
            q,
          )
        )
          omit('tax-year-local')
        salary()
      }
      if (
        /年金/.test(s) &&
        collection.test(s) &&
        /全部|すべて|全て|全額|どこまで|どの分|範囲|年金以外|どの所得|他の所得|給与と年金|年金と給与/.test(
          s,
        ) &&
        !/申告|遺族|障害|保険料|控除|切替|切り替|選択|中止|停止|変更|仮徴収|本徴収|増額|何月|いつから|企業|個人年金/.test(
          s,
        )
      )
        keep('resident-pension', 'tax-annuity-share')
      if (
        jobEnd.test(s) &&
        /残り|残額|残った|徴収されていない/.test(s) &&
        /給与|給料|会社|天引|徴収/.test(s) &&
        !/退職金|異動届|納税管理|年金|海外|非課税/.test(s)
      ) {
        keep('resident-retirement', /再就職|転職/.test(s) ? 'tax-job-change' : 'standard')
        if (!/普通徴収の納期|残り.{0,6}(?:いつ|期限)|支払方法は|納付場所|コンビニ/.test(q))
          omit('resident-direct')
        salary()
      }
      if (
        /再就職|転職/.test(s) &&
        /納税通知|通知(?:書)?が|届き|来た/.test(s) &&
        /退職|徴収済/.test(s) &&
        !/できる|要件|一括徴収.{0,6}(?:必要|条件|義務|しなければ|本人)|いつまで|未徴収税額/.test(q)
      ) {
        keep('resident-retirement', 'tax-job-change')
        withhold.add('resexit')
        salary()
      }
      if (
        filing.test(s) &&
        /所得(?:証明|金額証明)|非課税証明|課税証明/.test(s) &&
        /申告(?:の)?義務|申告(?:が|は)?不要|必要がなく|申告(?:は|が)?必要な[いく]|申告していな|申告がなく|申告をしなくても|申告の必要|未申告/.test(
          s,
        ) &&
        !/副業|申告の期限|提出先|死亡|扶養控除|代理|譲渡|申告済/.test(s)
      ) {
        keep('resident-filing', 'no-income-filing')
        if (!/どこで|証明書の意味|とは|いつから|発行日|入手方法|手数料|何が必要|どこに/.test(s))
          omit('resident-certificate', 'resident-certificate-place')
        if (!income.test(q) && !/副業|給与所得者|申告が必要な人|申告の対象|医療費/.test(q))
          withhold.add('townfile')
      }
      if (
        filing.test(s) &&
        !postalRequest &&
        !noMail &&
        /郵送|送付先|送るとき|必要(?:な)?書類|添付書類|同封|何を(?:用意|準備|持って|送)|持ち物|何が必要/.test(
          s,
        ) &&
        !/所得税の?申告|郵送され|確定申告(?!ではなく)|医療費|申告書の書き方|通知書|申告書が届か|入手|交付|証明書|海外|未申告|取寄|取り寄せ|何の申告|書類の保管|何年|届かない|原本返|申告書用紙|郵送してもら/.test(
          s,
        )
      ) {
        keep('resident-post')
        if (/申告(?:の)?期限|いつまで|何月|締切/.test(s)) keep('resident-return')
        if (!/様式|配布|入手|ダウンロード|書式/.test(q)) omit('resident-form')
        if (
          !/申告(?:の)?期限|いつまで|申告先|どこに提出|誰が|どんな人|電子|オンライン|様式|ダウンロード|申告義務|要否|確定申告も|申告.{0,8}(?:いる|要る|すべき|しないと)|副業|申告(?:が|は|をする)?必要(?:か|です)/.test(
            q,
          )
        ) {
          omit('resident-return', 'resident-form', 'resident-filing')
          if (!income.test(q)) withhold.add('townfile')
        }
        salary()
      }
    }
    if (
      /年金/.test(s) &&
      /年金から|年金生活|受給|年金だけ|年金の特別徴収|年金天引/.test(s) &&
      /全額|すべて|全部|全て|他の所得/.test(s) &&
      /特別徴収/.test(s) &&
      !/保険|国保|介護|譲渡|所得税|個人年金|企業年金|遺族|障害|退職|滞納/.test(s)
    )
      keep('resident-pension', 'tax-annuity-share')
    if (
      named &&
      /年金から/.test(s) &&
      /引かれ|取られ/.test(s) &&
      !/所得税|遺族|障害|個人年金|企業年金|全部|保険料|なぜ|決定|何月|給与|納付書|住民税以外/.test(s)
    )
      keep('resident-pension')
    const workplace =
      /給与事務|給与計算担当|会社に入った人|新入社員|会社に入社した|給与担当|人事担当|総務担当|経理担当|会社側|勤務先として|事業主|雇用主|特別徴収義務者|従業員の|従業員に|従業員が|社員の|従業員分/.test(
        s,
      )
    if (
      workplace &&
      /特別徴収/.test(s) &&
      /手順|変更|手続|提出|いつ|期限|方法|流れ|納入|何を|異動届|何が|切り?替え/.test(s) &&
      !/年金|退職所得|退職金|所得税の源泉|源泉徴収票|指定番号|納入書|電子申告|納付書の書|特例|給与から引かれる私/.test(
        s,
      )
    ) {
      keep('resident-salary', 'tax-employer')
      salary()
    }
    const both = /普通徴収/.test(s) && /特別徴収/.test(s)
    if (
      !workplace &&
      !/副業|年金|退職|転職|住民税以外|無断|バレ|ばれ|なぜ|勝手に|二重|滞納|住民税でなく|給与以外|譲渡|申告書|年末調整|変えない|変更しない|切り?替えたくな/.test(
        s,
      )
    ) {
      if (both && compare.test(s) && !switchTo.test(q) && !/給与|本人が選|希望|選択|選べ/.test(s)) {
        keep('resident-direct')
        salary()
      }
      if (
        (both ||
          (named && /普通徴収|特別徴収|納付書|自分で払/.test(s) && changingToSalary.test(s)) ||
          (/普通徴収/.test(s) && changingToSalary.test(s) && /天引|引いて/.test(s))) &&
        switchTo.test(q) &&
        !/特別徴収(?:を|から).{0,12}普通徴収(?:に|へ)|普通徴収(?:に|へ)(?:切|きり|変|変更|替)|給与天引き(?:を|から)(?:やめ|止|普通)|普通徴収にしたい|就職が決ま|転職|再就職/.test(
          q,
        )
      ) {
        keep('resident-direct', 'tax-switch')
        if (!/何月|給与の(?:分|額|月)|特別徴収の時期|何回|納付方法と|天引きされる額/.test(q))
          omit('resident-salary')
        salary()
      }
    }
    if (
      /収入|給料の額面|給与の額面|額面と所得|手取り/.test(s) &&
      /所得(?!税|証明|割|者|制限|保障|補償)/.test(s) &&
      (compare.test(s) ||
        /収入から所得.{0,7}(?:計算|求め|出す|出し)|所得から収入の違/.test(s) ||
        /収入.{0,8}所得.{0,6}(?:の意味|とは|って何)|所得.{0,8}収入.{0,6}(?:の意味|とは|って何)/.test(s)) &&
      !/非課税|収入印紙|保険|証明|申告|譲渡|所得税と|課税所得と|世帯|手当|年収の壁|配偶者|扶養|所得制限|税法上の所得と|事業収入と給与|いつから|比率|経費|退職|変更|計算方法|通知|源泉徴収票の|所得割|違[っう]ている|書き方|合計所得と総所得/.test(
        s,
      )
    ) {
      keep('resident-income-words')
      salary()
    }
    if (
      /生計(?:が|を|は|の)?(?:一(?!人)|同じ|同一)|同一生計/.test(s) &&
      /所得税|扶養控除|税法上|税金/.test(s) &&
      !/相続|企業|健康保険|社会保険|生命保険|住民税の扶養|年金の|遺族|医療費|被扶養者|所得制限|いくら/.test(s)
    )
      keep('resident-common-life')
    if (
      medical.test(s) &&
      !/コンタクト|インプラント|サプリ|費用|通院|予防接種|入院|マッサージ|市販薬|治療費|ワクチン|領収|申告後|控除の対象品|人間ドック|改正|税制|転院|ガソリン|付き添い|保険外|通院費|は不要|ではなく/.test(
        s,
      ) &&
      !named &&
      !/住民税|所得税の確定申告.{0,14}必要|セルフ|薬局|レーシック|特定|美容|眼鏡|矯正|整形|治療|歯科|対象の費目|対象外|何が|どんな費用|人間ドック|交通費|申告時期|申告期限|申告書の|添付|保管|領収書|レシート|証明|保険証|いつまで|高額療養|出産|控除とふるさと|確定申告し|ワンストップ|会社員の申告|申告が必要|申告しなく|対象になる費用/.test(
        s,
      ) &&
      (/(?:家族|親族|親|子ども|妻|夫|同居|別居|生計).{0,12}医療費控除.{0,12}(?:使え|でき|利用|認め|含め)|医療費控除.{0,8}(?:家族|別居|同居|親族)/.test(
        s,
      ) ||
        /(?:医療費控除)(?:について)?(?:知りたい|教え|詳しく|とは|って|の概要|の意味|の仕組|を教|はいくら|の金額|を知|は何|の最低|の対象額|の下限|を受けるには|はどこから|も教|を確認|$)/.test(
          s,
        ) ||
        (/(?:[0-9〇零一二三四五六七八九十百千万,.]+円?|少額|合計).{0,12}(?:円|万|以下|未満|届か|超え|いかない|もない)|いくらから|いくら以上|年間医療費|下限|基準額/.test(
          s,
        ) &&
          question.test(q)))
    ) {
      keep('resident-medical', 'resident-medical-overview')
    }
  }
  if (
    namedTax &&
    /転職|再就職/.test(q) &&
    chosen.get('resident-retirement') === 'tax-job-change' &&
    /納税通知書|通知書が/.test(q) &&
    !/退職金/.test(q)
  )
    keep('tax-year-local')
  return { chosen, avoid, withhold }
}
