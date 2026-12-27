import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { guideViews } from '../src/consult/guide-views.ts'
import { guides, guideLinks, guidesFor } from '../src/consult/guides.ts'
import { guideRecord, verifyGuide } from '../src/guide-record.ts'
import { verifyArticle } from '../src/article-record.ts'
import { parseVolume, volumePath, type VolumeEntry } from '../src/law-volume.ts'
import { observe } from '../checks/external/score.ts'
import { begin } from '../src/consult/plan/index.ts'
import { procedureGuides } from '../src/consult/procedure-guides.ts'
import { taxGuides } from '../src/consult/tax-guides.ts'
import { salaryFacts } from '../src/consult/plan/salary-input.ts'

const examples: Record<string, string> = {
  'job-health': '失業手当と健康保険の傷病手当金を同時にもらえる？',
  'job-bonus-paid': '再就職手当が振り込まれるのはいつですか？',
  'job-card-pay': '賃金日額と基本手当日額の違いは？',
  'swap-start': '外免切替の方法を知りたい',
  'swap-docs': '外免切替の必要書類は？',
  'swap-address': '外国の免許を日本の免許に切り替える方法と住所確認は？',
  'swap-proof': '外免切替で出入国印がない場合の証明方法は？',
  'swap-translation': '外国免許切替に使う日本語訳は誰が作れますか？',
  'swap-photo': '外免切替に使う写真のサイズは？',
  'swap-steps': '外免切替の試験の流れを教えて',
  'swap-retry': '外免切替の技能確認で落ちたら再受験では知識確認を省ける？',
  'swap-idp': '外国で国際免許を取得。日本の運転免許に切り替えたい',
  'swap-local': '外免切替の予約先を知りたい',
  'visitor-nations': '現地の免許と日本語訳で日本を運転できる国の一覧は？',
  'visitor-issuer': '外国の免許で日本を運転する場合、日本語訳はどこに頼めますか？',
  'visitor-treaty': '日本で運転できる国際免許の様式を教えて',
  'visitor-reentry': '国際免許で日本を運転するための3か月ルールとは？',
  'visitor-time': '日本での国際免許の運転可能期間の見方は？',
  'visitor-carry': '国際免許で日本を運転する時の携帯義務と提示について教えて',
  'visitor-bar': '日本で免許停止中に外国の国際免許があれば運転できますか？',
  'idp-arrival': '外国で取得した国際運転免許証で日本で運転するには？',
  'idp-abroad': '日本の免許で海外で運転するには？',
  'idp-docs': '国外運転免許証の本人申請の持ち物は？',
  'idp-picture': '海外用の国際免許の写真のサイズは？',
  'idp-wallet': '海外旅行の前、国際免許にマイナ免許証を使える？',
  'idp-proxy': '東京都の国外運転免許証の代理申請は？',
  'idp-cost': '東京の国外運転免許証の交付手数料は？',
  'idp-term': '国外運転免許証の有効期間は？',
  'idp-giveback': '国外運転免許証を返納するには？',
  'idp-marks': '国外運転免許証のA〜E欄の違いは？',
  'job-daily-limits': '基本手当日額の上限と下限は？',
  'job-bonus-cap': '再就職手当の日額の上限は？',
  'job-bonus-days': '再就職手当の支給残日数の数え方を教えて',
  'job-bonus-file': '再就職手当の申請期限と提出書類は？',
  'apply-job': '離職票が届いたら早めに手続きした方がいい？',
  'apply-papers': '失業保険の申請には何を持参する？',
  'apply-reason': '離職票の離職理由が事実と違うときは？',
  'job-window': '雇用保険の基本手当の受給期間は？',
  'job-await': '失業保険の自己都合による給付制限は何か月？',
  'job-training': '雇用保険の給付制限を教育訓練で解除できますか？',
  'job-prolong': '病気で働けません。失業給付の受給期間を延長できる？',
  'job-files': '妊娠で働けず雇用保険の受給期間を延長。必要書類は？',
  'job-rest': '60歳で定年退職後しばらく休養。雇用保険の受給期間を延長できますか？',
  'job-open': '開業準備に専念すると基本手当の受給期間はどうなる？',
  'job-open-file': '起業時の雇用保険の受給期間の特例の申請書類が知りたい',
  'job-sick': '基本手当の手続後に病気で働けない。傷病手当は？',
  'job-time': 'ハローワークの失業認定日の指定時間に間に合わない',
  'job-move-day': 'ハローワークで認定日を面接のため変更したい',
  'job-missed': '失業認定日に行けなかったらどうなる？',
  'job-find': '求職活動の実績に求人サイトを見るだけでも含まれる？',
  'job-deposit': '失業認定の後に振込はいつ？',
  'job-family': '配偶者の扶養に入ったまま基本手当を受給できますか？',
  'job-pension': '65歳前の老齢厚生年金と基本手当は併給できる？',
  'job-tax': '失業手当をもらったら確定申告は必要ですか？',
  'job-short-work': '失業給付の受給中にバイトしたら申告する？',
  'job-new': '失業給付の受給中だけど再就職先が決まった',
  'job-bonus': '再就職手当の支給条件は？',
  'job-stay': '転職したら就業促進定着手当は対象になりますか？',
  'job-return': '再就職先を退職したら前の基本手当はもらえる？',
  'job-cause': '特定受給資格者と特定理由離職者はどう違うの？',
  'terms-worse': '基本給を会社が一方的に引き下げるのは有効ですか？',
  'award-terms': '会社から賞与が支給されない。請求できる？',
  'staff-move': '会社から出向と転籍を提示された。何が違う？',
  'retire-terms': '退職金を払ってもらえないときは？',
  'injury-start': '労災保険に会社が協力してくれません',
  'temp-injury': '派遣先でけがをしたら労災はどちらに連絡する？',
  'temp-bar': '派遣では働けない業務には何がありますか？',
  'work-competition': '退職後の競業避止義務は有効ですか？',
  'side-work': '副業を始めるのに勤務先の許可が必要？',
  'staff-loss': '仕事のミスで会社に損害を与えた。全額弁償ですか？',
  'exam-fee': '健康診断の費用は会社と本人のどちらが負担する？',
  'exam-pay': '会社の健診を受けている間の賃金は？',
  'exam-refuse': '会社の指定する病院で健診を受けたくない',
  'exam-file': '会社から健診結果を電子申請する方法は？',
  'room-types': '休憩室と休養室の違いは？',
  'room-water': '工場で多量の汗をかく作業場に塩と飲料水は必要？',
  'notice-arrival': '離職票が届かない。会社に言っても送ってくれない',
  'notice-distinction': '離職票と離職証明書の違いは？',
  'notice-job': '雇用保険の資格取得届の提出先と必要書類は？',
  'notice-social-start': '健康保険と厚生年金の資格取得届はどこに提出する？',
  'notice-social-end': '厚生年金の資格喪失届はどこに出す？',
  'copy-compare': '住民票と戸籍の違いを教えて',
  'copy-person': '住民票の写しを取れる人は誰ですか',
  'copy-written': '住民票の続柄とは？',
  'copy-address': '住所の履歴を証明する方法を知りたい',
  'copy-secret': '住民票の記載内容を電話で確認できますか',
  'copy-desk': '休日に住民票の写しを取得するには？',
  'copy-age': '住民票の写しの有効期限は？',
  'copy-number': 'マイナンバーを記載した住民票の写しを請求できる人は誰ですか',
  'copy-central': '広域住民票とは何ですか',
  'copy-counter': '広域住民票はいつ取れますか',
  'copy-network': '住基ネットで戸籍も取れますか',
  'copy-certificate': '住民票記載事項証明書とは何ですか',
  'copy-empty': '不在住証明書とは何ですか',
  'copy-old': '除票の写しとは何ですか',
  'copy-evidence': '住民票の第三者請求に必要な書類を教えて',
  'copy-ancestry': '戸籍謄本の広域交付は誰が請求できますか',
  'expense-insurance': '医療費控除と高額療養費って同じですか',
  'expense-election': '医療費控除とセルフメディケーションは両方使える？',
  'expense-action': 'セルフメディケーション税制とは？',
  'expense-receipts': '通常の医療費控除で領収書を紛失した。添付は必要？',
  'expense-covered': '風邪薬と歯の矯正、どちらも医療費控除の対象ですか',
  'expense-offset': '医療費控除で入院給付金が未確定ならどう計算すればいい？',
  'expense-statement': '医療費通知の額と実際に支払った額が違うけど、医療費控除はどっち？',
  'expense-prevention': 'インフルエンザ予防接種の費用自体が医療費控除になる？',
  'expense-amount': '医療費控除はいくら戻ってきますか？',
  'warden-oversight': '放置車両確認機関の登録が取り消される事由は？',
  'warden-start': '駐車監視員になるにはどうしたらいい？',
  'warden-class': '駐車監視員資格者講習の考査は何問？',
  'warden-public': '駐車監視員は公務員ですか？',
  'warden-commission': '確認事務の委託を受けたい放置車両確認機関です',
  'warden-photo': '駐車監視員資格者証の写真が1枚と2枚とで違うのはなぜ？',
  'warden-application': '駐車監視員資格者証の申請に必要な書類と添付資料は？',
  'cargo-limits': '制限外積載許可の申請先と必要書類は？',
  'cargo-place': '設備外積載の窓口を教えてください',
  'cargo-ride': 'トラックの荷台に作業員を乗せられる？',
  'cargo-secure': 'トラックの荷物の落下防止に必要なことを教えて',
  'garage-certificate': '登録自動車の車庫証明の申請先と必要書類を教えて',
  'garage-filing': '普通車の車庫だけを変えたときの変更届の提出先はどこですか',
  'garage-light': '軽自動車の保管場所届出書の提出先は？',
  'garage-conditions': '車庫として使うための使用承諾証明書と自認書について知りたい',
  'park-meaning': 'どういう状態を放置車両と呼ぶの？',
  'park-mark': '駐車違反の標章が車に貼ってある。どうしたら？',
  'park-user': '放置駐車で車の使用者の責任を問われる理由は？',
  'park-points': '放置違反金を払ったら免許の点数はどうなる？',
  'park-explain': '放置駐車違反で弁明書を送ったら免除されますか？',
  'park-pay': '放置違反金を仮納付する方法は？',
  'park-late': '放置違反金を滞納したらどうなる？',
  'park-refund': '反則金と放置違反金を二重に払いました',
  'park-inspect': '放置違反金で車検はどうなる？',
  'park-limit': '放置車両の使用制限って何回から？',
  'driver-notice': '交通反則通告書が届いたけど出頭しなかったら？',
  'road-register': 'うちの前の道路が市道かどうか確認したい',
  'road-private': '私道を舗装してもらえる？',
  'road-border': '市道と敷地の境界を明らかにしたい',
  'land-border': '隣の土地と自宅の境界はどう調べる？',
  'retirement-slip-office': '退職所得の源泉徴収票はどこで発行しますか',
  'pension-docs': '退職しました。国民年金の失業特例免除の申請に何が必要？',
  'pension-study-docs': '学生納付特例の申し込みに必要な書類を教えて',
  'pension-reapply': '国民年金の免除申請が却下された後、所得を修正申告した。再申請できますか？',
  'pension-repeat': '失業したけど、国民年金の免除申請を毎年しないといけませんか？',
  'pension-retro': '国民年金の免除は何年前までさかのぼれる？',
  'pension-impact': '国民年金の一部免除で残りを払わなかったら？',
  'pension-threshold': '国民年金の免除の所得基準を知りたい',
  'pension-slip-office': '公的年金の源泉徴収票を再交付してほしいです',
  'estate-property': '亡くなった父に固定資産税の納税通知書が届きました',
  'estate-auto': '亡くなった母宛に自動車税の納税通知書が届きました',
  'estate-light': '他界した家族の軽自動車税の納付書はどうすれば？',
  'resident-late': '住民税の納期限を過ぎていました。どうしたら？',
  'resident-hardship': '市民税の支払いが難しい場合はどこに相談？',
  'national-late': '所得税を滞納中です。どうすれば？',
  'pension-late': '国民年金保険料の督促状が届きました。',
  'resident-credit': '市・府民税を払いすぎた。還付金を確認したい',
  'tax-credit-status': '所得税の還付金はいつ入金される？',
  'resident-zero': '無職の証明書を発行してもらえますか',
  'resident-form': '住民税の申告書はどうやって入手すればいい？',
  'resident-commuting': '通勤手当も住民税の課税対象ですか？',
  'resident-revision': '住民税の特別徴収税額の変更通知が届いた。理由はどこを見たらいい？',
  'salary-slip-office': '給与の源泉徴収票を紛失しました。どこで再発行しますか',
  'resident-liability': '個人住民税を納める人は誰ですか？',
  'resident-post': '個人住民税の申告書を郵送する際の提出書類を確認したい',
  'resident-income-words': '収入と所得の違いを教えて',
  'resident-common-life': '所得税の扶養控除で生計を一にするとはどういう意味ですか',
  'resident-parts': '区民税の所得割と均等割はどう違いますか？',
  'resident-threshold': '給与のみです。住民税は年収いくらからかかりますか？',
  'resident-student': '学生でアルバイトですが住民税は課税されますか',
  'resident-exempt-income': '市民税ではどんなものが非課税所得ですか',
  'resident-medical': '住民税でも医療費控除を利用することはできますか？',
  'resident-separate': '別居の家族を住民税の扶養控除に入れられますか',
  'resident-direct': '住民税の普通徴収とは何のことですか？',
  'resident-salary': '給料から引く住民税の特別徴収とは？',
  'resident-retirement': '秋に退職すると勤務先で引かれていた住民税の残額はどう払う？',
  'resident-pension': '住民税を年金から天引きするかは選択可能？',
  'resident-certificate': '所得証明書とは何ですか？',
  'resident-certificate-place': '引っ越した後は所得証明書をどこに請求したらいいですか',
  'resident-certificate-time': '新年度の課税証明書が欲しい。いつから取れる？',
  'resident-dividend': '上場株式の配当は所得税と別の課税方式を選べる？',
  'resident-filing': '副業が20万円以下なら住民税の申告は不要？',
  'resident-return': '個人住民税の申告はいつまで？',
  'resident-location': '引越した後の住民税はどこに納めるの？',
  'resident-temporary': '単身赴任中は住民税がどこで課税されますか',
  'resident-death': '年度途中に亡くなった人の市民税はどうなりますか？',
  'resident-retirement-pay': '退職一時金にも住民税がかかりますか？',
  'resident-enquiry': '区民税のことはどこに相談できますか',
  'income-enquiry': '所得税の相談窓口の連絡先が知りたいです',
  'leave-buy': '退職時、残った年休の買い取りは会社の義務ですか',
  'renewal-notice': '雇止めの予告を受けた',
  'break-freedom': '職場の休憩時間に私用の電話をかけてもいいですか',
  'trial-grounds': '試用期間中に本採用を拒否されたら？',
  'economic-dismissal': '経営悪化を理由に解雇と言われた。辞めなければならない？',
  'dismissal-bans': 'どんな解雇が禁止されていますか',
  'leave-timing': '年休の希望日が同僚と重なったら取れない？',
  'leave-renewal': '定年後に再雇用されたら年休を引き継げますか',
  'work-relation': '業務委託ですが、会社から指揮命令されます。労働者に当たりますか',
  'part-rules': 'パート用の就業規則は必要ですか',
  'work-renewal': '有期契約で雇止めを通告されたら？',
  'employee-record': '勤務先が私を厚生年金に加入させてくれません',
  'office-record': '就職先が適用事業所か調べたい',
  'job-record': '雇用保険に加入しているか確認したい',
  'parent-refusal': '育休を申し出たら会社に制度がないと断られました',
  'care-entry': '介護休業の対象者は？',
  'care-benefit': '介護休業給付の受給資格は？',
  'care-filing': '介護休業給付の申請は誰にする？',
  'care-wages': '介護休暇の日は有給でしょうか',
  'care-employer': '前職の介護休業の日数を通算しますか',
  'care-record': '介護休業の取得実績を保存する義務はあるの？',
  'care-short-entry': '介護休暇の申出書にはどう書く？',
  'care-leave-entry': '介護休業を取りたい。何から準備？',
  'care-purpose': '通院の付き添いに介護休暇を使える？',
  'care-status': '介護休業には要介護認定が必要ですか？',
  'care-balance': '仕事と親の介護を両立したいのですが',
  'care-business': '会社として介護離職を防ぐ方法は？',
  'care-service': '介護保険サービスの利用料と手続は？',
  'labor-hotline': '労働条件相談ほっとラインは匿名で利用できる？',
  'labor-desk': '大阪労働局の総合労働相談コーナーは予約が必要ですか？',
  'sign-stop': '「止まれ」の標識はどういう意味ですか？',
  'sign-slow': '徐行の標識の意味は？',
  'sign-no-entry': '車両進入禁止の標識は何を示す？',
  'care-tokyo': '東京都の介護と仕事の両立相談は匿名で受けられる？',
  'fixed-pay': '有期契約の途中で解雇されたら残りの賃金を請求できる？',
  'work-savings': '会社から社内預金を強制されました。断れますか',
  'parent-change': '離婚後、単独親権から共同親権に変更する手続は？',
  'parent-designation': '親権行使者の指定は婚姻中でも家裁に申し立てられますか',
  'parent-property': '子の預金口座の開設は日常の行為になりますか',
  'parent-name': '子の氏を変えることは日常の行為ですか',
  'parent-activities': '日常の行為には習い事の選択が含まれますか',
  'support-overview': '法定養育費の仕組みとは？',
  'support-hardship': '収入がなく法定養育費を払えない場合は？',
  'parent-routine': '子の転居は日常の行為ですか',
  'parent-urgent': '共同親権で急迫の事情とはどんなこと？',
  'parent-alone': '共同親権で単独行使の範囲を教えて',
  'pension-deadline': '年金分割には期限がありますか',
  'support-agreement': '通常の養育費の決め方を知りたい',
  'support-change': '一度取り決めた養育費は減額できますか',
  'parent-decision': '離婚後は必ず共同親権になりますか',
  'family-adoption': '共同親権で養子縁組の承諾が片方から得られないときは',
  'family-waiver': '相続放棄の申述の方法は？',
  'family-limited': '限定承認は兄弟一人で申し立てられる？',
  'family-division': '遺産分割がまとまらないので調停をしたい',
  'family-parentage': '離婚後に生まれた子の出生届で元夫の子とされる？',
  'family-supervisor': '後見監督人の選任に異議を出せますか',
  'family-missing': '行方不明のまま死亡届を出せない場合の手続は？',
  'family-missing-divorce': '行方不明の配偶者と離婚したい',
  'family-missing-process': '失踪宣告の申立て後の流れは？',
  'family-settlement': '限定承認が受理されたら何をしますか',
  'family-certificate': '相続放棄の受理証明書はどうやって取る？',
  'local-green': '横浜みどり税の目的は？',
  'forest-purpose': '森林環境税の使い道を教えて',
  'local-tax-post': '横浜市の個人住民税の納税通知書が届くのはいつ？',
  'local-tax-pension': '年金からの住民税の天引き額が変わったのはなぜ？',
  'local-tax-salary': '住民税の特別徴収税額通知書はいつ発送される？',
  'car-tax-post': '自動車税の納税通知書の発送日は？',
  'light-tax-post': '軽自動車税の通知書は何月？',
  'property-tax-post': '固定資産税の納税通知書はいつ届くの？',
  'privacy-definition': '個人情報の定義は？',
  'privacy-public': '公立中学校にも個人情報保護法は適用されますか',
  'privacy-purpose': '個人情報を渡す前に確認することは',
  'privacy-directory': 'PTAで名簿を作りたい。何に気をつける？',
  'privacy-delete': '契約終了後、個人データの削除を請求できますか',
  'privacy-dm': '知らない業者からのダイレクトメールを止めたい',
  'privacy-third': '個人情報を同意なく第三者に伝えて良い？',
  'privacy-complaint': '事業者の個人情報の取扱いの相談先はどこ？',
  'road-circle': '環状交差点に入るとき優先するのはどちら？',
  'road-school': '通学路の危険箇所は合同で点検しますか',
  'road-zone': '家の前の生活道路で車の速度を抑える対策は？',
  'road-quiet': '幹線道路の騒音を減らす対策はありますか',
  'road-rural': '里道の管理は国と市町村のどちらですか',
  'road-checks': 'トンネルは何年おきに点検していますか',
  'road-station': '道の駅に地元の野菜を出品したい',
  'road-barrier': '開かずの踏切は何分で該当しますか',
  'road-special': '重さ指定道路と高さ指定道路の違いを教えて',
  'road-maintenance': '県道の草刈りの担当は誰ですか',
  'road-signal': '近所の交差点に信号機を設置してほしい',
  'road-occupation': '道路占用許可の申請に必要な図面は？',
  'road-construction': '車庫に入る際の歩道の切り下げの費用を知りたい',
  'road-use': '商店街の道路に屋台を出すには許可が必要？',
  'road-info': '高速道路の渋滞情報を調べるには？',
  'income-nonresident': '非居住者です。年収5000万円の税金は？',
  'retirement-bill': '一部を手形で支払う退職金の源泉徴収はいつ？',
  'employment-transition': '継続雇用制度の経過措置の対象年齢に男女差はあった？',
  'surcharge-waiver': '代襲する孫が相続放棄して遺贈を受けたら相続税額の加算がある？',
  'birth-income': '健康保険の出産手当金は控除対象配偶者の合計所得金額に含めますか',
  'spouse-year': '年の中途で納税者が死亡したとき、配偶者控除と年末の扶養控除は両方可能？',
  'surcharge-deferred': '相続時精算課税の適用で相続税額の加算はどうなりますか',
  'surcharge-branch': '甥や姪が代襲すると相続税額の2割加算の対象？',
  'income-residence': '海外勤務の予定が変わりました。帰国したとき所得税の納税義務者の区分は？',
  'income-history': '所得税の歴史を教えて',
  'officer-pay': '制度廃止で在職中の役員に支給する役員退職慰労金は給与所得？',
  'minor-bonds': '子どもでも個人向け国債は買えますか',
  'joint-disclosure': '親権者による個人情報の開示請求に父母の連名は必要？',
  'child-data': '子どもの個人情報に親の同意は何歳まで必要？',
  'alcohol-seller': '酒販店の20歳未満への販売と年齢確認のルールは？',
  'practice-expense': '社会保険診療報酬の特例で返らない手付金は必要経費になる？',
  'company-housing': '役員の社宅で家主に払う管理費込みの家賃はどう扱いますか',
  'building-acquired': '完成前に売買契約したマンションの取得日はいつ？',
  'employment-adjustment': '雇用保険に入っていないスタッフの雇用調整助成金の要件は？',
  'pension-household': '妻が退職して厚生年金を出たら、夫の国民年金の届出が必要？',
  'pension-coverage': 'どんな人が国民年金に入るの？',
  'pension-expat': '海外在住でも国民年金に加入できますか',
  'pension-payment': '国民年金保険料の納め方を知りたい',
  'pension-revision': '国民年金の保険料はどうやって決まる？',
  'pension-division': '離婚後の年金分割で老齢厚生年金の受給資格を満たせる？',
  'job-terms': '面接で労働時間と賃金が不明です。通知書は必要ですか？',
  'job-offer': '採用内定を取り消すと会社から通知が来た',
  'manager-hours': '管理監督者でも深夜の手当はありますか',
  'field-hours': '訪問営業の外回りは自動的にみなし労働になりますか',
  'overtime-fixed': '固定残業代に含まれる時間を超えても追加が出ない',
  'own-resignation': '無期雇用で退職を申し出たのに会社が受理しない',
  'work-instruction': '会社から出勤不要と言われた。指示の意味がまだ不明',
  'temp-structure': '派遣で働くと雇用主は誰ですか',
  'fund-desk': '未払賃金立替払の請求に必要な書類は？',
  'temp-stop': '派遣先が契約を途中で打ち切ると雇用も終わりますか',
  'temp-hours': '派遣先から契約外の残業を指示されました',
  'temp-equality': '派遣社員の同一労働同一賃金の仕組みは？',
  'rules-list': '就業規則の記載事項を教えてください',
  'strike-steps': 'ストライキの予告が必要な公益事業とは？',
  'shift-change': '決まったシフトを一方的に変更されました。補償は？',
  'dismissal-validity': '解雇はどんな場合でも認められますか？',
  'dismissal-days': '20日前に予告されて解雇されました。予告期間が足りないときは？',
  'shift-swap': '振替休日と代休はどう違う？',
  'work-access': '上司が就業規則を見せてくれません',
  'pay-method': '給料の支払い方法に決まりはありますか？',
  'yearly-salary': '年俸制だと時間外手当はもらえない？',
  'remote-hours': '在宅勤務中の勤怠の管理はどうする？',
  'leave-wage': '有給休暇を取った日の給与を教えて',
  'leave-count': '半日単位の年休は年5日の取得義務に含める？',
  'break-split': '休憩を分けてもいいですか？',
  'minimum-setting': '最低賃金はどう決まる？',
  'minimum-industry': '産業別最低賃金が適用される業種は？',
  'continued-employment': '継続雇用制度を作らないと60歳の定年は無効？',
  'injury-fare': '労災で病院までの交通費は片道ちょうど2kmだとどうなる？',
  'injury-sick': '労災の休業補償給付と傷病手当金は併給できる？',
  'injury-after': '労災の治療後に後遺障害が残りました。手続きは？',
  'injury-paid': '労災で休業補償給付を受けるとき、有給休暇の扱いは？',
  'fraud-refund': '市役所を名乗る人から医療費の還付があるのでATMに行くよう指示されました。確定申告も必要？',
  'fraud-transfer': '還付金詐欺で口座に30万円振り込みました。どうしよう',
  'fraud-app': 'ネット通販の担当者から欠品でPayPayで返金するのでQRコードを読んでと言われた',
  'fraud-message': '国税庁から還付金とSMSが届いた。URLは本物ですか？',
  'fraud-wallet': '返金のためにと指示されて決済アプリで送金してしまいました',
  'fraud-card': 'カードの利用明細に身に覚えのない請求が載っていた。どうしたらいい？',
  'fraud-loan': 'お金を貸すからと電話で保証金を振り込むよう言われました',
  'consumer-debt': 'カードローンの返済に困っています。相談先は？',
  'consumer-unordered': '注文していない商品が突然届いた。ネット通販の返品は？',
  'fraud-account': 'カード会社を名乗る不審なSMSから偽サイトに誘導されてパスワードを入力してしまった',
  'fraud-stop': '警察を名乗る相手から保護口座にお金を振り込めと電話が来た',
  'consumer-delivery': 'ネットショップで注文した財布が届かず振込先は個人名です。電話もつながりません',
  'consumer-quality': '通販で商品が届いたが一部が壊れている。返品できる？',
  'emergency-119': '通勤中の事故で救急車を呼びたい。今はどうすればいい？',
  'lic-two': 'マイナ免許証と従来の免許証で2枚持ちとは？',
  'lic-pin': '運転免許証の暗証番号を忘れました。どこで照会できますか？',
  'lic-lost': '運転免許証を紛失。再交付の窓口はどこ？',
  'lic-mylost': 'マイナ免許証を落としました。再交付の窓口を知りたい。',
  'lic-together': '更新の時に免許証を紛失した場合は再交付の窓口も同じ？',
  'myna-add': 'マイナ免許証しかないのですが、従来の免許証を追加できますか',
  'myna-start': '運転免許証とマイナンバーカードは更新時以外でも一体化できますか',
  'myna-pin': 'マイナ免許証を読み取る暗証番号は何回間違うとロックされる？',
  'myna-wait': '署名用電子証明書の発行直後に免許の住所変更ワンストップを申し込めますか',
  'myna-consent': '免許の住所変更ワンストップの同意期間は何年？',
  'myna-portal': '免許情報とマイナポータルの連携状況はどこで確かめるの？',
  'myna-origin': '免許の本籍のオンライン変更はどこで手続するの？',
  'myna-switch': '運転免許証とマイナ免許証の2枚持ちから1枚に減らせますか',
  'myna-found': '紛失したマイナ免許証を再交付後に発見しました。どうしますか',
  'myna-issue': '署名用電子証明書の期限が切れていてもマイナ免許証に一体化できますか',
  'myna-history': 'マイナ経歴証明書にはどんな情報が記録されますか',
  'myna-reflect': '免許の住所変更ワンストップで反映まで何日かかる？',
  'myna-domicile': 'マイナ免許証で本籍のオンライン変更をしたら反映にはどのくらいかかる？',
  'myna-optional': 'マイナ免許証を持つなら住所変更ワンストップサービスも必須ですか',
  'myna-link': 'マイナ免許証をマイナポータルと連携する手順は？',
  'myna-data': 'マイナ免許証のカードに違反情報も記録されますか',
  'myna-app': 'マイナ免許証読み取りアプリでは何が確認できますか',
  'course-overview': '運転免許のオンライン講習とは何ですか',
  'course-period': '免許のオンライン講習はいつから受けられるのですか',
  'course-area': '免許のオンライン講習の対象は住んでいる県で違いますか',
  'course-device': '運転免許のオンライン講習をパソコンで見るのに必要なものは？',
  'course-link': 'マイナ免許証はオンライン講習の何日前に作ればいいの？',
  'course-login': '免許更新のオンライン講習で、署名用電子証明書が失効した場合は？',
  'course-start': 'マイナ免許証でオンライン講習を開始する画面はどこ？',
  'course-window': 'マイナ免許証だけで自宅から運転免許の更新が完結しますか',
  'course-result': '免許のオンライン講習の受講結果はどの画面で確認する？',
  'course-pause': '免許更新時のオンライン講習は中断と再開ができますか',
  'course-move': '免許更新のオンライン講習後に県外に引っ越すと再受講ですか',
  'course-payment': '東京で運転免許のオンライン講習の手数料はいつ支払いますか',
  'course-privacy': '運転免許のオンライン講習で撮影された顔画像は保存されますか',
  'lic-address': '運転免許証の住所変更に必要な書類は？',
  'lic-quit': '運転免許の自主返納の受付はどこですか？',
  'lic-part': '運転免許の一部取消しはどこで申請しますか？',
  'lic-record': '運転経歴証明書の新規申請はどこでしますか？',
  'lic-back': '運転免許の失効から6か月以内。再取得の必要書類は？',
  'lic-provisional': '運転免許失効後の仮免許の手続はどこの窓口？',
  'lic-cause': '入院で免許が失効した。再取得の必要書類は？',
  'lic-post': '大阪府では免許の更新はがきの発送はいつですか？',
  'renew-expired': '運転免許が失効した後の再取得の手続を知りたい',
  'renew-card': 'マイナンバーカードの有効期限が切れたら、マイナ免許証も使えないの？',
  'renew-notice': '運転免許の更新はがきを紛失しても手続できる？',
  'renew-early-docs': '海外旅行で運転免許の期間前更新をしたい。どんな証明が必要？',
  'renew-picture': '免許の更新に持っていく写真のサイズは？',
  'renew-papers': '免許証の更新に必要な書類が知りたい',
  'renew-place': '運転免許の更新場所と受付時間を調べたい',
  'renew-basics': '運転免許の更新方法を教えてください',
  'incident-cost': '交通事故証明書のネット申請の手数料はいくら？',
  'incident-window': '交通事故証明書はどこで即日交付してもらえる？',
  'incident-post': '交通事故証明書が入金後になかなか届かない。問い合わせ先は？',
  'cycle-ticket': '自転車の青切符はいつから始まりましたか',
  'cycle-police': '自転車で交通違反をしたらすぐに青切符ですか',
  'vehicle-ticket': '自動車の交通違反はどうなるの？',
  'cycle-head': '自転車でヘルメットをしていないと青切符ですか',
  'motor-head': '自動二輪車でヘルメットなしだと青切符ですか',
  'vehicle-path': '普通乗用車で歩道を走ると青切符ですか',
  'screen-time': '普通乗用車の運転でスマホの注視は何秒からですか',
  'vehicle-audio': '普通乗用車の運転中にイヤホンで音楽を聴くと青切符ですか',
  'road-accident': '自転車と車がぶつかった直後、けが人がいます。警察への報告は？',
  'road-walk': '徒歩のとき、歩道のない道路の右と左のどちらを歩く？',
  'road-damage': '国道の路面に穴が開いている。どこに連絡？',
  'road-office': '通学路の道路が危険です。改善の相談先は？',
  'bike-parking': '買い物中に歩道へ自転車を置いていいですか？',
  'bike-signs': '自転車も交通標識に従いますか？',
  'small-road': '特定小型原付で自転車道を通行できますか？',
  'small-turn': '特定小型原付の右折方法は？',
  'general-turn': '一般原付で二段階右折が必要な交差点は？',
  'pedal-road': 'モペットならヘルメットがなくてもいい？',
  'electric-check': '電動自転車の車両区分は不明です。免許は必要ですか？',
  'assist-rate': '電動アシスト自転車のアシスト比率を教えてください',
  'assist-license': '電動アシスト自転車の運転免許は必要ですか？',
  'pedal-drive': 'モペットはペダルだけで走るときも免許が必要？',
  'kick-check': '特定小型原付ではない電動キックボードは免許が必要？',
  'small-type': '特定小型原付の最高速度や大きさの基準は？',
  'small-age': '特定小型原付は何歳から運転できますか？',
  'small-path': '特定小型原動機付自転車は歩道を通れますか？',
  'small-helmet': '特定小型原付のヘルメットは義務ですか',
  'small-passenger': '特定小型原付で二人乗りできますか',
  'small-prepare': '特定小型原付にも自賠責とナンバーは必要ですか',
  'general-moped': '一般原付で歩道を走れますか？',
  'bike-vehicle': '自転車は法律上の車両ですか？',
  'bike-inspection': '自転車にも車検はありますか？',
  'bike-bell': '自転車にベルの取り付けは必要ですか？',
  'bike-sides': '自転車の側面にも反射板を付けるべきですか？',
  'bike-light-purpose': '自転車のライトは何のために点けますか？',
  'bike-helmet-fit': '自転車用ヘルメットの正しいかぶり方は？',
  'bike-setoff': '自転車で発進するとき後ろも確認しますか？',
  'bike-meet': '歩道で自転車同士がすれ違うときはどうする？',
  'bike-path-definition': '自転車道とは何ですか？',
  'road-green': '青信号でも周囲に注意が必要ですか？',
  'road-turning-vehicle': '左折しそうな前の車の左側をすり抜けていい？',
  'road-sudden': '自転車で急に道路を横断してもいい？',
  'road-signal-period': '普通車のウインカーはいつまで出すの？',
  'road-signal-pair': 'ウインカーで3秒と30mはどう違うんですか',
  'road-lamp-actions': '普通車の徐行・停止・後退の合図の違いは？',
  'road-yellow-centre': '追い越す時に黄色の中央線をまたげる？',
  'road-access': '駐車場から出るとき、歩道の手前で一時停止が必要？',
  'tail-danger': '後ろの車にあおられています。今どうすればいい？',
  'gap-time': '前車と車間距離を2秒あけるのは法律で決まってる？',
  'gap-duty': '車間距離は一般道だと何メートル必要？',
  'gap-book': '高速道路で時速100キロなら車間距離の目安は？',
  'tram-wait': '乗降のため停車中の路面電車の横を通っていい？',
  'tram-side': '路面電車の右から追い抜いていい？',
  'route-bus': '路線バスが停留所から発進するとき後ろの車は必ず譲る？',
  'queue-cut': '信号待ちの列の前方に割り込むのは禁止？',
  'caught-duty': '追い付かれた側は左に寄る義務がある？',
  'pass-speed': '追い越すときだけ制限速度を超えてもいいの？',
  'pass-markers': '追越し禁止と追越しのための右側部分はみ出し通行禁止、どう違う？',
  'pass-along': '進路を変えない追い抜きも交差点の前では違反？',
  'pass-threshold': '追越車線を2km走ると違反になるの？',
  'pass-definition': '追越しと追い抜きはどう違う？',
  'pass-range': '追越しを禁止している場所はどこ？',
  'pass-priority': '幅員が広い道路の交差点なら追い越しはできる？',
  'pass-lane-rule': '高速の追越車線を走り続けてもいい？',
  'pass-bicycle': '黄色のセンターラインを越えて自転車を追い越してもいい？',
  'pass-left': '普通車で前の車をどちら側から追い越す？',
  'pass-wait': '右折待ちの車の左側を追い抜いていい？',
  'pass-double': '二重追い越しは法律で禁止？',
  'road-turn-zone': '交差点の30m手前からは車線変更禁止？',
  'road-line-notice': '進路変更禁止の注意喚起表示はどういう意味？',
  'bike-hand-sign': '自転車の左折の合図を手で出すには？',
  'road-change': '後続車が急ブレーキをかけそうな進路変更はしていいですか？',
  'car-corner': '普通乗用車で交差点を右折するときはどこに寄ればいい？',
  'car-lights': '普通乗用車は昼間のトンネルでライトをつける必要がありますか？',
  'bike-night': '自転車は日没後にライトをつけますか？',
  'bike-signal': '自転車に乗っているときどの信号に従う？',
  'bike-crossing': '自転車横断帯が近くにあると必ず使いますか？',
  'bike-lane': 'ロードバイクは車道の左端を走るもの？',
  'bike-reverse': '自転車の逆走はなぜ危ないの',
  'bike-strip': '自転車で右の路側帯も通行できますか？',
  'bike-walk': '普通自転車が歩道のどこを走るのか、徐行の意味も知りたい',
  'bike-turn': '自転車で交差点を右折する方法を教えて',
  'bike-stop': '自転車も止まれの標識で止まる義務がある？',
  'road-facing': '歩行者が右側通行になった由来が知りたい',
  'road-zebra': '横断歩道の定義を教えてください',
  'road-control': '交通管制センターにはどんな役割がある？',
  'road-signal-origin': '日本の信号機の歴史は？',
  'road-crossing': '横断歩道を渡ろうとする人がいる場合、一時停止は必要？',
  'bike-passing': '車が自転車の右側を通過するときの間隔は？',
  'bike-phone': '自転車のハンドルに固定したスマホの地図を走りながら見てもいい？',
  'bike-audio': '自転車で片耳イヤホンを使うのは違反ですか',
  'bike-umbrella': '自転車に固定する傘は法律違反？',
  'bike-load': '自転車のハンドルに買物袋をかけてもよいですか',
  'bike-capacity': '東京都で自転車に幼児を2人乗せてもよいですか？',
  'bike-passenger': '小学生を自転車の後ろに乗せられますか？',
  'bike-warning': '自転車で何回か指導警告を受けたら処分される？',
  'bike-course': '自転車運転者講習を命じられる条件は',
  'bike-area': '自転車の取締りの重点地区はどこで確認するの',
  'bike-identity': '自転車で警察に止められたら、身分証がなくても本人確認できますか',
  'road-payment': '青切符を渡された日にその場で反則金を支払いますか',
  'bike-points': '自転車の違反で免許に点数が付くの？',
  'appeal-address': '行政処分の審査請求書はどこに提出すればいいですか',
  'appeal-consult': '国の省庁で審査請求すると必ず審査会に諮問されますか',
  'appeal-report': '行政不服審査会の答申書は見られますか',
  'appeal-documents': '審査請求人は審査会に主張書面をメールで出せる？',
  'pension-appeal': '年金の決定に不服です。審査請求の期限は？',
  'tax-appeal': '税務署の課税処分に不服の場合、審査請求の期間は？',
  'claim-recheck': '健保組合がレセプトの再審査請求をすると本人の同意が必要？',
  'public-hospital-data': '市立病院の個人情報開示請求と審査請求はどこにすればいい？',
  'patent-exam': '特許の出願審査請求の期限は何年以内ですか',
  'patent-fast': '特許の出願審査請求と早期審査を同時に申し込めますか',
  'patent-suit': '特許の審決取消訴訟の出訴期間は何日ですか',
  'patent-withdraw': '特許無効審判の取下げには承諾が必要？',
  'mortgage-employer': '勤務先から無利子で借りたら住宅ローン控除の対象？',
  'fiscal-rate': '財政融資資金の金利はどう決まりますか',
  'alcohol-shop': '通信販売酒類小売業免許の申請はどこに出すの',
  'land-value': '借地権の評価はどのようにしますか',
  'land-rights': '土地を貸して権利金を受け取った場合の所得は？',
  'land-stamp': '借地権の譲渡契約書の印紙税を教えてください',
  'building-stamp': '建物の賃貸借契約書に印紙は必要？',
  'rent-restore': 'アパートの退去時の原状回復と敷金の返還について教えて',
  'taito-person': '住民税非課税世帯の基準は？',
  'policy-holder': '生命保険の契約者を変更したら贈与税がかかりますか',
  'gift-threshold': '現金500万の贈与は贈与税の課税対象ですか',
  'estate-threshold': '相続税がかかるのは遺産いくらから？',
  'tax-year-local': '住民税の非課税世帯はいつの所得で判定しますか',
  'untaxed-income': '非課税所得には何がありますか',
  'tax-slip': '納付書の税目の見方が分かりません',
  'tax-return-desk': '所得税の確定申告書の提出先はどこですか',
  'gift-number': '贈与税申告書にマイナンバーを書くのはいつからですか',
  'money-from-firm': '法人から個人への贈与にも贈与税はかかりますか',
  'life-tax': '死亡保険金は相続税と所得税と贈与税のどれがかかりますか',
  'life-maturity': '生命保険の満期保険金には所得税がかかりますか',
  'farewell-money': '会社から弔慰金をもらうと相続税がかかりますか',
  'death-payment': '死亡退職金はいつ確定すると課税される？',
  'tax-liability': '被相続人の借金は相続税から債務控除できますか',
  'real-loss': '土地の売却損を給与所得から差し引ける？',
  'tax-site': '小規模宅地等の特例の特定居住用宅地の面積を知りたい',
  'estate-will': '全遺産を一人に与える遺言書と異なる遺産分割で贈与税はかかる？',
  religion: '自宅の祠や鳥居は相続税の非課税財産に当たりますか',
  'scan-tax': '所得税の帳簿書類のスキャナ保存でどんな検索機能が必要ですか',
  'tax-visitor': '外国人留学生の給与にかかる所得税は居住者と同じですか',
  'premium-credit': '家族の国民年金を払った場合も社会保険料控除の対象ですか',
  'hours-limits': '労働基準法第36条第6項違反の例を教えて',
  'estate-people': '相続税法15条2項の相続人の数と同法16条の相続分はどうなりますか',
  'adopted-grandchild': '孫を養子にしたとき、相続税額の加算の対象になりますか',
  'pension-employed': '現在、厚生年金に加入中ですが、国民年金も払う必要がありますか',
  'pension-transition': '退職後、次の仕事まで国民年金に加入する必要は？',
  'pension-slip': '厚生年金に加入したのに国民年金の納付書が届きました',
  'pension-spouse': '会社員と結婚。今の国民年金保険料を払う必要は？',
  'pension-disabled': '障害年金を受けていますが国民年金にも加入するのですか',
  'pension-widowed': '遺族年金を受けています。国民年金に加入する必要がありますか',
  'pension-old': '60歳未満で老齢年金を受けています。国民年金に加入する必要がありますか',
  'pension-survivors': '厚生年金に加入していた妻が亡くなったら年金をもらえますか',
  'pension-stop': '老齢基礎年金だけ支給停止を申し出たい',
  'pension-voluntary': '63歳でも国民年金に加入できますか',
  'pension-extension': '70歳を過ぎても厚生年金に加入できますか',
  'pension-special': '特別支給の老齢厚生年金はいつから？',
  'pension-notification': '国民年金加入のお知らせが来ました',
  'pension-leaving': '出国後の脱退一時金はいくら？',
  'pension-workplace': '宗教法人の代表は厚生年金に加入する義務がありますか',
  'maternity-credit': '出産手当金は医療費控除のとき引きますか',
  'sick-pay-change': '再雇用で給与が減額されたとき傷病手当金に影響しますか',
  'birth-office': '赤ちゃんの出生届はどこに提出できますか？',
  'birth-reporter': '出生届は父親が提出可能ですか？',
  'birth-papers': '出生の届出に必要なものは？',
  'death-office': '死亡届を出す場所は？',
  'death-reporter': '死亡届はだれが届ける？',
  'death-papers': '死亡届の添付書類は？',
  'leave-hours': '年次有給休暇を時間単位で取りたい',
  'leave-bonus': '年休を取得したら賞与の査定は減りますか',
  'work-rules': '就業規則の意見書の手続を教えてください',
  'dismissal-exception': '解雇予告の除外認定は？',
  'overtime-form': '36協定のチェック欄には何を書く？',
  'moving-wedding': '転入届と婚姻届のどちらを先に出すのですか',
  'nhi-transfer': '引越しで国保の手続きは必要ですか',
  'health-reimburse': '協会けんぽでコルセットの療養費を申請したい',
  'senior-reimburse': '後期高齢者医療に加入しています。病院で全額を払ったら払い戻されますか',
  'moving-early': '新居に住む前に住民票だけを先に移したい',
  'moving-mail': '転出手続きを郵便でできますか',
  'child-work': '本人に収入があっても児童手当はもらえますか',
  'child-count': '就職した大学生年代の子を児童手当の第3子のカウントに入れますか',
  'child-office': '公務員になったら児童手当の申請先は変わりますか',
  'child-separated': '離婚協議中で別居しています。児童手当は誰が受け取りますか',
  'child-place': '里帰り出産の児童手当はどこに申請すればいいですか',
  'cancel-address': 'クーリングオフを通知したいが会社の代表者の氏名を知らない',
  'cancel-details': 'クーリングオフの書面にハンコと電話番号は必要？',
  'cancel-sent': 'クーリングオフは通知が届く日が大事ですか。消印で確認できる？',
  'cancel-next': 'クーリングオフの書面を送った後の流れを知りたい',
  'cancel-missing': '訪問販売で法定書面をもらえず事業者の住所が不明です',
  'cancel-other': '特商法以外の契約でクーリングオフの仕組みがある？',
  'cancel-used': '訪問販売で購入した鍋を使った後でもクーリングオフできる？',
  'cancel-work': '屋根工事の訪問販売で工事が終わった。クーリングオフできる？',
  'cancel-session': 'エステの契約で施術を1回受けてからクーリングオフできますか？',
  'purchase-hold': '出張買取の契約をした時計を業者にすぐ渡す必要がある？',
  'purchase-resale': '訪問購入で売った金を転売されたときはどうする？',
  'purchase-visit': '訪問買取の勧誘を断ってもしつこく来ます',
  'sale-charge': '家を購入した。不動産の売買契約を解除する場合の違約金は高すぎない？',
  'rent-reserve': 'アパートを借りる前にキャンセル。申込金は返してもらえる？',
  'rent-advert': '大家です。仲介会社から広告料も請求されたけど妥当？',
  'condo-notify': 'マンションの部屋を貸すと管理組合にどんな届け出が必要？',
  'switch-health': '退職後の健康保険で家族の扶養も含めた保険料の比較はどうするの',
  'nhi-signup': '会社の健康保険の扶養から外れたとき、国保の加入に必要な書類は何ですか',
  'insurance-issuer': '何の保険料の通知か分かりません。通知書のどこを見ればよいですか？',
  'nhi-call': '国保の還付金があると言われた。口座番号を教えてもいいの？',
  'nhi-loss-paper': '江東区で国保の非自発的失業の軽減に必要な書類は？',
  'nhi-loss-back': '失業後の国保料の軽減、再就職してから国保に再加入したらどうなる？',
  'nhi-loss-amount': '離職で国保料そのものが3割になるの？',
  'nhi-taito': '台東区の国保料の料率と計算方法を知りたい',
  'nhi-basis': '国保料の年額はどう計算するの？',
  'nhi-change': '国保料が急に上がったのはどうして？',
  'nhi-installments': '世田谷区で国保料の納付回数はどう決まる？',
  'nhi-assessment': '国保料をさかのぼって減額できる期限はいつ？',
  'nhi-refund': '国保料を払いすぎたらどうなる？',
  'nhi-waive': '国民健康保険料の減免はありますか？',
  'nhi-employment': '職場の健康保険に加入したら国保の脱退届も必要ですか',
  'nhi-aged': '国保から後期高齢者医療に移るとき脱退届は必要ですか',
  'nhi-relative': '75歳になる夫の健康保険で被扶養者だった妻の保険はどうなりますか',
  'nhi-study': '国保の大学生が進学で市外に転出したらどうすればいいですか',
  'nhi-reimburse': '国保でコルセットを作ったときの手続きは',
  'member-family': '失業手当を受けるとき夫の勤務先の健康保険の扶養に入れますか',
  'care-unpaid': '介護保険料を滞納するとどうなりますか',
  'retirement-card': '退職したら協会けんぽの資格確認書を返却しますか',
  'after-voluntary': '任意継続が2年で満了したらどうすればいいの？',
  'child-add': '児童手当を受給中です。次の子が生まれたらいつまでに手続きが必要？',
  'health-transfer': '協会けんぽ加入後に国保で受診し、国保に医療費を返納しました。どうする？',
  'care-start': '65歳以上で介護保険料が年金天引きにならず、納付書が届いたのはなぜですか',
  'move-online': '転居届をオンラインで出せますか',
  'pay-month': '月給制で働いていますが、割増賃金の計算方法を教えてください。',
  'pay-items': '残業代の基礎賃金に一律の通勤手当も入る？',
  'pay-rounding': '残業時間を毎日15分単位で切り捨ててもいい？',
  'shift-leave': 'シフトが決まった後は有休を使わせないと言われた',
  'portal-status': 'マイナポータルで申請した内容を確認したい',
  'portal-passport': 'マイナポータルでパスポートの申請はできますか？',
  'portal-pension': 'マイナポータルから年金を申請したい',
  'portal-founding': '法人設立ワンストップサービスが利用できない',
  'portal-account': 'マイナポータルの公金受取口座を変更したい',
  'portal-koseki': 'マイナポータルで戸籍電子証明書が利用できない',
  'portal-work': 'マイナポータルの離職票交付はどうなった？',
  'portal-insurance': 'マイナポータルが停止中でもマイナ保険証は使える？',
  'portal-expense': 'マイナポータルの医療費通知情報で医療費控除を受けたい',
  'etax-receipt': 'e-Taxで確定申告の送信結果を確認したい',
  'portal-info': 'マイナポータルで医療費は確認できますか？',
  'portal-contact': 'デジタル庁を名乗る不審なメールについて',
  'child-portal': '児童手当の電子申請について共通の注意点を知りたい',
  'bunkyo-application': '文京区の児童手当は電子申請できますか？',
  'shizuoka-application': '静岡市の児童手当の受付確認メールが届きました',
  'setagaya-application': '世田谷区の児童手当をマイナポータルで電子申請できますか？',
  'child-delay': '児童手当の請求を忘れたのですが',
  'child-deposit': '児童手当が振り込まれませんでした',
  'inheritance-pending': '土地の相続登記をし忘れました。どうするの？',
  'postnatal-care': '産後の育児支援やサービスを知りたい',
}
async function read(v: VolumeEntry) {
  const bytes = readFileSync(volumePath(v))
  assert.equal(createHash('sha256').update(bytes).digest('hex'), v.sha256)
  return parseVolume(bytes.toString('utf8'))
}
test('雇止めの予告を聞いた人への案内と、必要な日数の判定を分ける', () => {
  const q = '雇止めの予告は何日前？'
  assert.deepEqual(guidesFor(q), [])
  assert.deepEqual(observe(q).selected, ['termnotice'])
})

test('手続の案内を再現する。窓口や書類だけなら個別計算を始めず、遅れた申請には開始月・期限の確認を添える', async () => {
  assert.equal(new Set(guides.map((g) => g.id)).size, guides.length)
  assert.deepEqual(
    new Set([...guides, ...Object.values(guideViews)].flatMap((g) => g.sources)),
    new Set(Object.keys(guideLinks)),
  )
  for (const g of guides) {
    const question = examples[g.id]
    assert.ok(question, g.id)
    assert.deepEqual(
      guidesFor(question).map((x) => x.id),
      g.id === 'pass-bicycle'
        ? [g.id, 'road-yellow-centre']
        : ['economic-dismissal', 'dismissal-bans'].includes(g.id)
          ? ['dismissal-validity', g.id]
          : [g.id],
      question,
    )
    const selected: Record<string, string[]> = {
      'car-lights': ['carlamp'],
      'expense-statement': ['mednotice'],
      'park-limit': ['parkuse'],
      'renew-expired': ['licagain'],
      'course-move': ['lessonafter'],
      'renew-early-docs': ['renewearly'],
      'injury-paid': ['accdays'],
      'resident-filing': ['townfile'],
      'dismissal-bans': ['protection'],
      'parent-refusal': ['parententry'],
      'surcharge-branch': ['surcharge'],
      'pension-household': ['national'],
      'pension-coverage': ['national'],
      'road-walk': ['walkedge'],
      'road-lamp-actions': ['siglamp'],
      'road-signal-pair': ['sigscale'],
      'road-yellow-centre': ['passcentre'],
      'gap-time': ['followgap'],
      'gap-duty': ['followgap'],
      'gap-book': ['highgap'],
      'tram-wait': ['tramstop'],
      'route-bus': ['busstart'],
      'queue-cut': ['passcut'],
      'caught-duty': ['yieldpass'],
      'pass-markers': ['passcentre'],
      'pass-threshold': ['passkeep'],
      'pass-definition': ['passkind'],
      'pass-range': ['passzone'],
      'pass-priority': ['passzone'],
      'pass-lane-rule': ['passkeep'],
      'pass-bicycle': ['passcentre'],
      'pass-left': ['passside'],
      'pass-wait': ['passside'],
      'pass-double': ['passdouble'],
      'road-turn-zone': ['lanechange'],
      'road-line-notice': ['lanechange'],
      'pedal-drive': ['pedaluse'],
      'small-type': ['smallmotor'],
      'small-age': ['smallage'],
      'small-path': ['smallwalk'],
      'bike-strip': ['bikestrip'],
      'bike-phone': ['drivephone'],
      'bike-night': ['cyclelamp'],
      'bike-turn': ['cycleturn'],
      'bike-crossing': ['cyclecross'],
      'road-crossing': ['crossyield'],
      'bike-passing': ['bikepass'],
      'fund-desk': ['fundcase'],
      'dismissal-validity': ['protection'],
      'dismissal-days': ['notice'],
      'estate-threshold': ['allowance'],
      'hours-limits': ['workload'],
      'estate-people': ['allowance', 'inheritance'],
      'adopted-grandchild': ['surcharge'],
      'inheritance-pending': ['landheir'],
      'child-delay': ['childrequest'],
      'child-count': ['childage'],
      'resident-location': ['resplace'],
      'resident-retirement': ['resexit'],
      'pension-transition': ['national'],
      'pension-spouse': ['national'],
      'pension-disabled': ['national'],
      'pension-widowed': ['national'],
      'cancel-used': ['cooling'],
      'cancel-work': ['cooling'],
      'cancel-session': ['cooling'],
      'sale-charge': ['cancellation'],
    }
    assert.deepEqual(observe(question).selected, selected[g.id] ?? [], question)
    const record = await guideRecord(g.id, read)
    assert.ok(record.sources.length)
    assert.equal(record.references.length, g.refs.length)
    for (const ref of record.references) assert.equal(await verifyArticle(ref, read), true)
    const value = JSON.parse(JSON.stringify(record))
    assert.equal(await verifyGuide(value, read), true)
    assert.ok(!JSON.stringify(record).includes(question))
  }
})
test('案内や資料、参照位置や法令本文、余分な個人情報を含む記録を拒む。外部URLを読み込まない', async () => {
  const row = await guideRecord('birth-reporter', read)
  const copy = () => structuredClone(row)
  const text = copy()
  text.references[0].paragraphs[0].text = '書き換え'
  const url = copy()
  url.sources[0].url = 'https://example.org/changed'
  const article = copy()
  article.references[0].requestedArticle = '51'
  const changed = copy()
  changed.guidance.answer = '誰でも可能'
  const version = copy()
  assert.ok('sha256' in version.sources[0])
  version.sources[0].sha256 = 'f'.repeat(64)
  for (const bad of [
    null,
    {},
    'text',
    text,
    url,
    article,
    changed,
    version,
    { ...row, id: '__proto__' },
    { ...row, question: '相談本文' },
    { ...row, asOf: '2000-01-01' },
    { ...row, references: [] },
    { ...row, sources: [] },
  ]) {
    assert.equal(await verifyGuide(bad, read), false)
  }
  await assert.rejects(() => guideRecord('unknown', read))
})
test('同じ文章で依頼された範囲だけを案内する。未対応地域への適用、他の制度との結び付けを避ける', () => {
  assert.deepEqual(
    guidesFor('出生届は誰が、どこに出すの？必要な書類は？').map((g) => g.id),
    ['birth-office', 'birth-reporter', 'birth-papers'],
  )
  for (const q of [
    '海外での出生届の提出先は？',
    'アメリカでの死亡届は誰が出す？',
    '年休は何日？別の仕事の賞与は？',
    '児童手当はいくら？住宅補助の申請を忘れた',
    '出生届の期限は？有給休暇の取得に必要な書類は？',
    'あ'.repeat(300) + '出生届の提出先は？',
  ])
    assert.deepEqual(guidesFor(q), [], q)
  for (const [q, id] of [
    ['出生届の期限と窓口は？', 'registry'],
    ['死亡届はいつまでにどこへ？', 'registry'],
    ['年休の付与日数と時間単位での取得は？', 'leave'],
    ['転入した後の手続を知りたい', 'movein'],
    ['転出の手続きは？', 'moveout'],
    ['児童手当がもらえる月を知りたい', 'childmonth'],
  ])
    assert.ok(observe(q).selected.includes(id), q)
})
test('制度名が同じでも、様式・支払状況・職場の運用だけを聞かれたときは保留する', () => {
  for (const q of [
    '児童手当の振り込み先はどの口座になっていますか',
    '児童手当の振込がないので確認してください',
    '児童手当の入金がありません',
    '出生届は土日でも受付可能？',
    '戸籍の届出をどこでする？',
    '国際結婚にはどんな手続が必要ですか',
    '就業規則の変更に労働者代表の意見は必要？',
    '年休取得者の賞与を減らすのは問題ですか',
    '歩合給が変動したら標準報酬はどうなりますか',
    'フレックスタイム制の清算期間は時間外労働の上限にどう影響する？',
    '転入の手続には何の書類が必要ですか',
    '児童手当の申請書をなくしました',
    '支給されていない児童手当はありますか',
    '住民税の申告方法を教えて',
    '産後の家事代行サービスを調べたい',
    '休暇の管理のため、年休取得率を上げたい',
  ])
    assert.deepEqual(observe(q).selected, [], q)
})

function facts(q: string) {
  const r = begin(q)
  return r.kind === 'plan'
    ? r.plan.items.map((e) => e.session.facts)
    : r.kind === 'dialog'
      ? [r.session.facts]
      : []
}
function testCombinations(info: typeof guides, calculations: Record<string, string>) {
  for (const guide of info) {
    const a = examples[guide.id]
    for (const [rule, b] of Object.entries(calculations)) {
      for (const q of [a + '。' + b, b + '。' + a]) {
        assert.deepEqual(observe(q).selected, [rule], q)
        assert.deepEqual(facts(q), facts(b), q)
        assert.ok(
          guidesFor(q).some((g) => g.id === guide.id),
          q,
        )
      }
    }
  }
}
test('国税や特許などの手続と別の計算をどちらの順で聞いても、単独と同じ確認項目を使える', () => {
  const calculations = {
    appeal: '一般の行政処分への審査請求は何か月以内？',
    suit: '役所の処分に対する取消訴訟の期限は？',
    interest: '貸付の元本50万円。年利の上限はいくら？',
    building: '普通借家の契約期間が11ヶ月ならどうなる？',
    land: '普通借地の契約の期間は何年ですか？',
    'mail-return': 'ネット通販の商品は何日以内に返品できますか？',
    salary: '給与年収5000万円の税金を計算して',
    break: '8時間働きました。休憩は何分必要ですか？',
  }
  assert.ok(procedureGuides.length >= 20)
  testCombinations(procedureGuides, calculations)
  assert.deepEqual(facts(calculations.building), [{ months: 11 }])
  for (const q of ['契約期間が11ヶ月以内の普通借家', '求人に契約期間が11ヶ月とある普通借家']) {
    for (const f of facts(q)) assert.ok(!('months' in f), q)
  }
})
test('税務の案内と別の計算を前後に組み合わせ、質問順にかかわらずテーマ・事実・案内を保つ', () => {
  const calculations = {
    income: '課税所得700万円の所得税と復興特別所得税はいくら',
    gift: '親からの現金の贈与税は何円ですか',
    estate: '相続税の総額を計算してください',
    salary: '給与年収5000万の税金と手取りは？',
    childseat: 'チャイルドシートは何歳まで？',
    break: '休憩時間は何分必要？',
    allowance: '遺産の基礎控除はいくら？',
    inheritance: '相続人の法定相続分の割合は？',
  }
  const info = taxGuides.filter((g) => g.id !== 'estate-threshold')
  assert.ok(info.length >= 20)
  testCombinations(info, calculations)
  assert.deepEqual(facts(calculations.salary), [{ gross: 50000000 }])
  for (const q of [
    '世帯年収5000万円',
    '給与年収500万と夫婦の合算は800万円',
    '給与年収500万と世帯年収を比べる',
    '非課税世帯の給与年収500万の税金',
  ])
    assert.deepEqual(salaryFacts(q), {}, q)
})
test('贈与の110万円は特例まで復元。個人番号の案内は記載開始年と申告時期を区別する', async () => {
  const r = await guideRecord('gift-threshold', read)
  assert.ok(r.references.some((x) => x.requestedArticle === '70_2_4'))
  assert.match(JSON.stringify(r.references), /百十万円/)
  assert.match(JSON.stringify(r.references), /六十万円/)
  assert.match(r.guidance.answer, /特例/)
  for (const [tax, id] of [
    ['贈与税', 'giftfile'],
    ['相続税', 'estatefile'],
  ]) {
    for (const when of [
      'いつ払いますか？',
      'いつ申告しますか',
      'いつ頃に納めますか',
      'いつまでに納付すればいい？',
    ]) {
      const q = tax + 'を' + when
      assert.deepEqual(observe(q).selected, [id], q)
    }
  }
  for (const q of [
    '贈与税の申告書にいつから個人番号が必要？',
    '贈与税の納付書にマイナンバーを書く必要がありますか',
    '相続税の申告期限までに自宅に住んでいる必要がある？',
    '健康保険料控除の書類はどこに提出する？',
    '株主総会で死亡退職金を決議。返還されたら相続税の課税は？',
    '遺言と異なる遺産分割では贈与税が課税されますか',
    '外国の相続人の国籍で法定相続分の扱いが変わりますか',
    '借金は相続税の計算で死亡退職金から債務控除できますか',
    '法人が生命保険の受取人で遺族に支給。相続税が課税されますか',
    '今年度の住民税は何年分の所得で判定？',
  ])
    assert.deepEqual(observe(q).selected, [], q)
  const both = '贈与税の申告期限と申告書に個人番号を書くか知りたい'
  assert.deepEqual(observe(both).selected, ['giftfile'])
  assert.deepEqual(
    guidesFor(both).map((g) => g.id),
    ['gift-number'],
  )
  assert.deepEqual(observe('死亡退職金の相続税の課税対象額が知りたい').selected, ['deathpay'])
  assert.deepEqual(observe('年収5000万円の税金と親からの結婚祝いの贈与税は？').selected.sort(), [
    'gift',
    'salary',
  ])
})
test('手続や用語が似ていても違う制度を案内しない', () => {
  for (const q of [
    '贈与税の申告書の提出先は？',
    '親からの結婚祝いに贈与税がかかる？',
    '親からの借入金は贈与税の課税対象？',
    '住民税の非課税証明書の翻訳をどこで取得できる？',
    '相続税法の基本通達を読みたい',
    '準確定申告書はどこに提出しますか',
    '所得税の確定申告書はどこで保管しますか',
    'マイクロフィルムで書類を保存したときの検索要件',
    '保険契約者の名義を変更する手続方法を教えて',
    '所得税の税率と、法人への寄付の手続を知りたい',
  ])
    assert.deepEqual(guidesFor(q), [], q)
})
test('提出先・手続と処分への期間は別々に扱い、分野をまたぐときも一般の期限を流用しない', () => {
  for (const [q, id] of [
    ['年金が不支給になりました。審査請求はいつまで？', 'pension-appeal'],
    ['特許の手続中です。審査請求の期限は何年？', 'patent-exam'],
    ['特許出願から3年経過後に審査請求できる？', 'patent-exam'],
    ['税務署長の処分通知が来ました。審査請求はいつまでにすれば良い？', 'tax-appeal'],
    ['課税処分取消の出訴期間は？', 'tax-appeal'],
    ['所得税の更正処分に不服。審査請求をしたい', 'tax-appeal'],
    ['相続税の課税処分の取消訴訟の期間', 'tax-appeal'],
    ['贈与税の課税処分取消の出訴期間は？', 'tax-appeal'],
    ['行政処分の審査請求で主張書面を提出する期限は？', 'appeal-documents'],
  ]) {
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(
      guidesFor(q).map((g) => g.id),
      [id],
      q,
    )
  }
  for (const q of [
    '情報公開の答申は見られる？',
    '審査会の答申へ意見書を出す期限は？',
    '住民税の課税処分に対する審査請求の期限は？',
    '特許の審査請求料の繰り延べ期間は？',
    '外国の商標出願の審査請求はいつまで？',
    '入管の処分の取消訴訟の期間は？',
    '健康保険の手続が却下されました。審査請求はいつまで？',
  ]) {
    assert.deepEqual(observe(q).selected, [], q)
    assert.deepEqual(guidesFor(q), [], q)
  }
  for (const [q, id] of [
    ['行政処分への審査請求書の提出期限と提出先は？', 'appeal-address'],
    ['審査請求の期限も主張書面の提出先も聞きたい', 'appeal-documents'],
  ]) {
    assert.deepEqual(observe(q).selected, ['appeal'], q)
    assert.deepEqual(
      guidesFor(q).map((g) => g.id),
      [id],
      q,
    )
  }
  assert.deepEqual(
    observe('国民年金は何歳まで？ 役所の処分への審査請求の期限と取消訴訟の期間も教えて').selected.sort(),
    ['appeal', 'national', 'suit'],
  )
  assert.deepEqual(observe('特許出願の審査請求と、一般の行政処分の審査請求の期間を比べたい。').selected, [
    'appeal',
  ])
})
test('掲載箇所だけを確認した資料にハッシュを加えたり出典をすり替えたりした記録を拒む', async () => {
  const row = await guideRecord('patent-fast', read)
  for (const ref of row.sources) {
    assert.ok('locator' in ref)
    assert.equal(ref.verification, 'location')
    assert.ok(!('sha256' in ref))
  }
  for (const change of [
    { locator: '問100' },
    { url: 'https://example.org/api' },
    { verification: 'checked' },
    { sha256: 'a'.repeat(64) },
  ]) {
    const value = structuredClone(row)
    Object.assign(value.sources[0], change)
    assert.equal(await verifyGuide(value, read), false)
  }
})

test('押し歩きの記録は表示順と原文を再現し、別の表示や ID への差し替えを拒む', async () => {
  const [g] = guidesFor('自転車を押して歩きます。止まれの標識があるところでは止まる義務がある？')
  const log = await guideRecord(g.id, read, g.view)
  assert.deepEqual(log.guidance, { title: g.title, answer: g.answer, limit: g.limit })
  assert.equal(await verifyGuide(JSON.parse(JSON.stringify(log)), read), true)
  const ride = await guideRecord(g.id, read)
  for (const changed of [
    { ...log, id: 'bike-walk' },
    { ...log, view: 'ride' },
    { ...log, view: undefined },
    { ...log, guidance: ride.guidance },
    { ...ride, view: 'on-foot' },
  ])
    assert.equal(await verifyGuide(changed, read), false)
})
test('児童手当の電子申請停止は自治体と日付を限定し、手当額や他市の質問に広げない', () => {
  for (const q of [
    '世田谷区の児童手当を電子申請できない。申請期限は？',
    '世田谷の児童手当、オンライン申請について教えて',
  ]) {
    const advice = guidesFor(q).find((g) => g.id === 'setagaya-application')
    assert.ok(advice, q)
    assert.match(advice.answer, /2026年12月22日時点/)
    assert.match(advice.answer, /12月23日.*窓口に行くのが難しければ.*連絡/)
    assert.match(advice.limit, /再開状況/)
    assert.deepEqual(advice.sources, ['setagayaChild'])
  }
  for (const q of [
    '世田谷区の児童手当の金額は？',
    '世田谷区の児童扶養手当はオンラインで申請可能？',
    '世田谷区以外で児童手当の電子申請はできる？',
    '世田谷区から転出し、札幌市で児童手当は電子申請可能？',
    '児童手当をマイナポータルで申請したい',
    '世田谷区の転出届はマイナポータルで提出可能？',
  ])
    assert.ok(!guidesFor(q).some((g) => g.id === 'setagaya-application'), q)
})

test('住民税・労働相談などの説明と出典を全種類復元する。表示の差し替えや任意のID・URLを拒む', async () => {
  const cache = new Map<string, ReturnType<typeof read>>()
  const fetchLocal = (v: VolumeEntry) => {
    if (!cache.has(v.sha256)) cache.set(v.sha256, read(v))
    return cache.get(v.sha256)!
  }
  for (const view of Object.keys(guideViews) as (keyof typeof guideViews)[]) {
    const { id, title, answer, limit, sources, refs } = guideViews[view]
    const data = await guideRecord(id, fetchLocal, view)
    const plain = await guideRecord(id, fetchLocal)
    assert.equal(data.id, id)
    assert.equal(data.view, view)
    assert.deepEqual(data.guidance, { title, answer, limit })
    assert.deepEqual(
      data.sources,
      sources.map((s) => guideLinks[s]),
    )
    assert.equal(data.references.length, refs.length)
    for (const x of data.references) assert.ok(await verifyArticle(x, fetchLocal))
    assert.equal(await verifyGuide(JSON.parse(JSON.stringify(data)), fetchLocal), true)
    assert.equal(await verifyGuide(plain, fetchLocal), true)
    const { view: _removed, ...stripped } = data
    for (const bad of [
      stripped,
      { ...data, view: 'on-foot' },
      { ...data, view: 'constructor' },
      { ...data, view: '__proto__' },
      { ...data, view: ['side-collection'] },
      { ...data, id: 'bike-stop' },
      { ...data, question: '保存しない文字列' },
      { ...data, guidance: plain.guidance },
      { ...plain, view },
      ...(['title', 'answer', 'limit'] as const).map((k) => ({
        ...data,
        guidance: { ...data.guidance, [k]: data.guidance[k] + '。' },
      })),
      { ...data, sources: [{ ...data.sources[0], url: 'https://example.org' }, ...data.sources.slice(1)] },
      { ...data, references: data.references.length ? data.references.slice(1) : [{}] },
    ])
      assert.equal(await verifyGuide(bad, fetchLocal), false, view)
    await assert.rejects(guideRecord('bike-stop', fetchLocal, view))
  }
})
