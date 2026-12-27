# 条文ラボ　Japan Law as Code

[**自然文で相談する**](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[判定画面を開く](https://muratataturo.github.io/japan-law-as-code/)　·　[事例集](https://muratataturo.github.io/japan-law-as-code/#examples)　·　[本則を検索](https://muratataturo.github.io/japan-law-as-code/#laws/text)　·　[検証レポート](https://muratataturo.github.io/japan-law-as-code/#results)　·　[条文と実装の対応表](docs/coverage.md)　·　[CI の実行履歴](https://github.com/muratataturo/japan-law-as-code/actions/workflows/verify.yml)

日本法の条文と判定コード、計算過程を読み比べる実験サイトです。[質問から条文を探す](https://muratataturo.github.io/japan-law-as-code/#laws/find)では、近い表現がある条と出典を最大5件表示し、[順位や抜粋を保存・照合](docs/evidence-search.md)できます。

[複合相談の目次](docs/topic-navigation.md)から、税金、仕事、交通の各回答と根拠へ直接移動できます。目次を選んだだけでは回答は確定しません。

[トンネルで視界50mならライトは必要？](docs/lighting.md)　昼間の暗さと夜間の照明を図で比べられます。[給与の税金、確定申告、点灯、泥はねの複合相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/light-full)では、入力欄ごとに読み取った値を確認できます。

[年収5,000万円の税金と、無灯火・泥はね運転の反則金を一度に質問](https://muratataturo.github.io/japan-law-as-code/#results/traffic/salary)できます。金額・点数を別々の表で照合し、一致しない欄は空けます。[32問の検証結果と、出典の行・列を保存して再計算する方法](docs/ask-traffic.md)も公開しています。

「右折レーンから直進したら何点？」では、指定と進む方向を図で比べられます。[バス優先・専用との違い、牽引の750kgの境目](docs/lanes.md)と、[年収5,000万円の税金・交差点の通り方・反則金を一緒に聞く例](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-trio)を収録しています。

「契約更新で雇止めの心配がなくなるのはいつ？」では、無期転換や予告など、まず確かめたいことを選べます。[予告の期限、証明書の請求文例、二つの裁判例](docs/term.md)と、[年収5,000万円の税金・確定申告・予告・理由証明書の複合相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/term-full)を確認できます。

「児童手当の電子申請ができない」では提出先を選べます。[自治体別の受付情報・申請後の確認・医療費通知とe-Taxの区別](docs/portal.md)は、公表日と確認先を付けて案内します。

「医療費控除とセルフメディケーション税制ではどちらの控除額が大きい？」では、[通常と特例の金額と計算根拠を比較](docs/health-expenses.md)できます。年収と総所得金額等を区別し、給付を差し引いた医療費は確認してから次の計算に使えます。

「年収5000万のそれぞれの税金と普通車の放置違反金はいくら？」も試せます。金額の下で[車種・違反区分の比較表](docs/parking.md)を開き、適用したセルと政令別表の原文を照合できます。標章の翌日から30日目、使用制限の回数基準、返還・還付の条件も別々に確認できます。

「青キップは誰が対象？」「スマホの注視って何秒？」では[乗り物を選んで質問を続けられます](docs/traffic-inquiry.md)。年収と税金など別件を一緒に聞いたときも、選んだ車種をその相談だけに使います。

「青切符の対象から外れるのはどんな場合？」では、[年齢・運転資格などの除外理由と未確認の項目](docs/ticket.md)を分けて表示します。告知の例外、通告書の送付費用、仮納付の返還もまとめて聞けます。

「住所変更は急ぐ？」「再交付は本人以外でもできる？」は[何の手続かを選んでから、必要な書類や窓口を確認](docs/procedure-choice.md)できます。車検での督促や納付証明、海外在住者の免許更新、市町村合併の扱いも分けています。

「反則金の通告書が遅れて届いた。いつまでに払う？ 納付書もなくした」では、[記載日と受取日の比較、休日調整前の初日から10日目、納付書の再交付](docs/payment.md)を確認できます。

「本籍と続柄とマイナンバーはまとめて載せられる？」では、[住民票の請求方法ごとに4項目を比較](docs/copies.md)できます。実際の番号は入力しません。

「車幅1.8m、荷物の幅2.16m。左に17.9cm、右に18.1cmはみ出します」では[荷物全体と左右を別々に比較](docs/cargo.md)し、右側の1mm超過を示します。

「軽の届出はどの地域で必要？」「公道に一晩置いていい？」では、[合併前の区域・路上保管と駐車時間](docs/roadside.md)を確認します。現在の市名だけで対象外と判断しません。

「駐車場を変えたらどうする？」では車種を確認し、[車庫の条件・登録車の証明・軽四輪の届出](docs/garage.md)を案内します。距離は使用の本拠からの直線で確認できます。「年収5000万の税金と普通車と軽自動車の車庫証明の要否」のような相談もできます。

「駐禁を切られた。どこで払う？」では標章・青切符・弁明通知書・納付命令書を聞き分けます。「放置違反金の納付方法と滞納、免許の点数は？」のように、一度に複数の質問もできます。[駐車違反・道路の境界・私道の舗装の画面と根拠](docs/street.md)

「免許の経由申請で2枚からマイナ免許証だけにできますか？」では、[持ち方ごとの早見表と根拠](docs/myna.md)を表示し、必要な条件を聞きます。住所変更と改姓の届出、免許証の紛失、道路設備に車両で接触したときの対応も確認できます。

[運転免許のオンライン講習](docs/lecture.md)を確認できます。「東京で免許更新です。オンラインで受けられる？いくらで何分？」を[3つの質問に分けた例](https://muratataturo.github.io/japan-law-as-code/#results/compound/course-price)では、通知の講習区分を共有し、受講条件・費用・時間を別々に検査します。

## 初めて見る質問での検査

[第9回の別資料212問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm)では、判定や案内が役立つ80問で過不足なく一致したのは **23問**、入力まで一致したのは **20問**。対応外86問で判定を始めたのは16問、[道路](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/road)での一致は4/12問、[合成](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth-confirm/pairs)で両方の入力まで一致したのは1/39組でした。[失敗例と採点後の見直し](docs/ninth-confirm-results.md)を元の結果と分けて読めます。

[第9回の初回210問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth)では、対応可能・部分対応90問のうち判定と案内の一致は **33問**、入力まで一致したのは **31問**。対応外81問のうち9問で判定を誤って開始しました。[道路・交通](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/road)での判定・案内の一致は8/16問。[別件をつないだ45組](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/pairs)で両方の入力まで一致したのは6組です。[取り違えの例と再現方法](docs/ninth-results.md)で不足した項目と実行時の根拠を確認できます。

[第8回の別資料159問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm)では、判定か案内が役立つ65問のうち、最初に過不足なく選べたのは変更前14問、変更後 **20問** です。[道路・交通](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/road)は6/18問、[複合](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth-confirm/pairs)は3/19組。対象外94問で余計な案内が3問、案内だけで足りるのに計算を始めたのが8問ありました。[採点と限界](docs/eighth-confirm-results.md)・[再現手順](docs/eighth-replay.md)を公開しています。

[第8回の初回393問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth)は、期待した判定・案内の両方がそろったのが **36/108問**、対象外で自動開始したのが **22/285問** です。道路・交通は14/40問、別件をつないだ相談は14/76組で一致しました。[採点結果と内訳](docs/eighth-results.md)・[判定は一致したが入力を取り損ねた例](https://muratataturo.github.io/japan-law-as-code/#results/unknown/eighth/road/akita-100)・[事前に決めた採点方法](docs/eighth-labels.md)・[再現手順](docs/eighth-replay.md)を公開しています。確認用の別の159問は初回に含めていません。

[第7回の労働・暮らし・道路交通375問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/seventh)では、必要な判定・案内がそろったのは **52/144問** です。[道路・交通](https://muratataturo.github.io/japan-law-as-code/#results/unknown/seventh/road)は18/46問でした。両方とも想定していない231問にも13問で応答しました。別の相談を2つつないだ79組で、必要な応答が両方の相談に正しく割り当てられたのは16組です。対象版は `b461a17` です。開発側で事前に付けた期待値との比較で、個別の法的判断の正答率は測っていません。[結果と再現手順](docs/seventh-results.md)・[質問の選び方](docs/external-seventh.md)・[採点前の期待値](docs/seventh-labels.md)・[質問別の記録例](https://muratataturo.github.io/japan-law-as-code/#results/unknown/seventh/life/cityY-2)

[免許証の携帯・紛失・返納・失効後の手続](docs/licence.md)を追加しました。「普通免許の失効から8か月です。再取得と仮免許の試験はそれぞれ免除される？」のような相談で、確認する時期と条件を分けて表示します。

[運転免許の更新](docs/renewal.md)では、誕生日と満了日を区別して更新できる期間を表示します。更新後の有効年数、高齢者講習、認知機能検査、運転技能検査などをまとめて質問できます。

[交通事故の現場と事故証明書](docs/incident.md)では、緊急時は停止・救護と通報先を先に示します。現場の報告、証明書の申請、交付期間、手数料を個別にもまとめても確認できます。警察への報告5項目を開き、保存した記録で根拠を再確認できます。

[エステ・学習塾などの解約と訪問販売](docs/services.md)では、7種類の期間と金額の基準を見比べ、提供済みの対価と損害額の上限を分けて確認できます。通知、返品費用、少額取引、注文していない商品の返還も個別に確認します。

[融資の前金や返済難、訪問販売・買取を相談する](docs/sales-story.md)では、振り込みを求められた段階と送金済みの場合で先に示す行動が変わります。年収と一緒に質問したときも、必要な連絡を先に表示し、別件を残せます。

[振込・通販の相談](docs/consumer-safety.md)では、送金前後やカード利用、未着、不良品と頼んでいない荷物を区別します。案内ごとに手順と根拠を保存できます。

[元の質問を保って聞き返す](docs/followup-subjects.md)例では、年収の税金、保険料の納め方、オンライン講習を続けて質問できます。どの保険・講習かは候補から選ぶか自由に入力できます。最初の54問を見て直した後の結果を初見の結果と分けています。

[税金の複合相談](docs/seventh-local.md)では、年収5,000万円の税額・申告と転居後の納付先を一つの質問で試せます。第7回の生活分野の既知の33問では、一致が10問から24問になりました。

[道路の相談の再検査](docs/seventh-road.md)では、修正に使った46問で一致が18問から44問になりました。これは既知の設問に対する結果です。免許手続や地域の保険など、当時扱えなかった102問は別に集計しています。

[第6回の生活相談183問と自転車98問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/sixth)で、必要な判定を過不足なく選べたのは生活相談 **8/18問**、自転車 **16/31問** でした。判定か案内を用意できたうち両方の集合が一致したのは9/79問、33/61問です。[結果と再現手順](docs/external-sixth-results.md)・[選定記録](docs/external-sixth-sample.md)・[期待した応答](docs/external-sixth-labels.md)・[全件のログ](checks/external/sixth-observed.jsonl)を公開しています。

[道路の聞き返しと再検査](docs/road.md#既知の98問を使った再検査)では初回に使った自転車98問を再利用しました。PR #178 で従来の対象61問の判定・案内が揃い、3問に乗車横断の案内を追加しました。残り34問にはこの時点で専用の判定・案内がありません。

[第5回の相談40問と交通28問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fifth)では、必要な判定を過不足なく選べたのは相談 **2/7問**、交通 **1/5問** でした。判定が不要な設問での誤開始は相談3/33問、交通0/23問です。判定と案内の両方を事前の期待通りに提示できたのは、どちらかが必要な相談5/13問、交通4/10問です。[採点前の計画・結果・再現手順](docs/external-fifth.md)で、初見の時点の取りこぼしと対象外の内訳を公開しています。

[同じ設問での再検査](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fifth-known)では、必要な判定・案内と一致したのは相談13/13問、交通10/10問です。全68問のうち **45問は個別の案内なし** です。修正に使った設問での結果として、[初見との差と再現手順](docs/external-fifth-known.md)を分けて記録しています。

[第4回の公式FAQ 135問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fourth)（[結果と再現手順](docs/external-fourth-results.md)）では、判定対象5問中3問で一致し、対象外130問中25問で誤開始しました。24問は住民税などの質問です。[交通安全14問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fourth/traffic)の内訳と、別集計の交通クイズ8問、合成7組も追えます。

[法令QA 140問での条文検索](https://muratataturo.github.io/japan-law-as-code/#results/unknown/retrieval)（[一致箇所と再現手順](docs/retrieval-results.md)）は上位5条で95問、検査時と同じ69法令で比較用の検索は73問。[146法令に拡張した時点の再検査](docs/retrieval-expanded.md)では上位5条で93問、比較用の検索は70問です。条文の一部と原文が一致した問数です。法的な結論の正答率は測っていません。

[新しい588問の比較画面](https://muratataturo.github.io/japan-law-as-code/#results/unknown/second)・[出典と再現手順](docs/external-second-results.md)で、計算対象の選択が一致したのは15/39問、対象外での誤開始は32/549問でした。自転車と労働の相談、複合質問も別々に記録しています。

[外部FAQ 1,371問の評価](https://muratataturo.github.io/japan-law-as-code/#results/unknown)で、初回測定時の取りこぼしと誤開始を行ごとに確認できます。[修正前後の比較](https://muratataturo.github.io/japan-law-as-code/#results/unknown/again)では、計算を始めなかった質問に案内や条文を出せたかも調べられます。[再現手順](docs/external-regression.md)があります。[自分の質問で試す](https://muratataturo.github.io/japan-law-as-code/#results/unknown/try) · [初回結果と再現方法](docs/external-results.md)

[既知の質問での再検査](https://muratataturo.github.io/japan-law-as-code/#results/unknown/known)では初見の誤りと修正後を比較できます。計算対象外で制度案内・条文照会・聞き返し・候補のいずれも出ない原問は第1回1,165問、第2回426問です。[2,022件の内訳と再現手順](docs/external-known.md)で確認できます。

[第3回の比較画面](https://muratataturo.github.io/japan-law-as-code/#results/unknown/third)・[初見結果](docs/external-third-results.md)では、別出典の357問で対象12問中5問が一致、対象外345問中20問で誤開始。自動選択した26問のうち5問で期待と一致しました。道路の参考群87問は計算の対象内がなく、期待した案内が0/5でした。[事前計画と採否](docs/external-third.md)も確認できます。

[同じ設問での比較画面](https://muratataturo.github.io/japan-law-as-code/#results/unknown/third-known)と[再検査の報告](docs/external-third-known.md)では計算対象12問が一致し、対象外の誤開始は0/345でした。計算・案内・条文照会が出ない原問が302問残り、追加案内43件の正否も未評価です。初見の成績と分けて表示します。

[第4回の再検査](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fourth-known)（[再現手順](docs/external-fourth-known.md)）では、判定が必要な5問が一致し、誤開始は0/130でした。直接の判定・案内・条文の表示がない80問と、追加した案内42件の未採点も表示します。修正に使った設問です。

## 試せること

[民法709条と710条を読み比べる](docs/articles.md)こともできます。**173法令・76,091項**の本則を収録し、条文の版と出典を保存して照合できます。個別の条件から判定できる範囲は[実装の対応表](docs/coverage.md)に記載しています。

[道路の質問をまとめて聞く](docs/road-questions.md)では、徒歩と自転車の選び直し、歩道通行と青切符の同時確認、事故と道路損傷の連絡先を試せます。

[電動アシストと原付の確認](docs/road.md#電動アシストと原付)では、補助力を速度別のグラフで比較できます。「特定小型原付なら時速6kmで歩道を走れる？」では、速度制限の仕組みや標識を聞き返します。

[職場の困りごとから相談する](docs/workplace.md#困りごとから相談する)では、賃金からの天引き、解雇通知、職場でのいじめなどを取り上げます。確認リストと出典を保存できます。質問やチェックの有無はこの記録に入りません。

[公的年金から引かれる住民税](docs/collection.md)は「前年の年税額90,400円、今年度の年税額120,000円。年金の住民税の仮徴収と本徴収はそれぞれいくら？」と聞けます。通知の内訳を足すときは「住民税の年税額25万円、給与天引き15万円、普通徴収7万円、年金天引き3万円。合計は合ってる？」と入力してください。

[給与・年金から天引きされ、住民税の納付書も来た場合](docs/resident-letters.md)は、年額と納めた期を照合できます。「年収5000万円のそれぞれの税金は？ 還付金はいつ？」では試算と還付先の確認を分けます。

[会社が倒産したら、未払給与と退職金はいくら立て替えられるか](docs/insolvency.md)では、対象の退職日、賃金の種類、請求期限、年齢別の上限、源泉徴収を分けて確認できます。申立日と決定日、立替前と支給時の金額を区別します。

「会社が給料カットを通告。ボーナスの減額もできる？」では、[二つの条件を分けて確認](docs/work-concerns.md)します。取引先への損害と給料からの天引き、副業の制限と年収の税金も一緒に聞けます。

[「明日から来なくていい」の聞き返し](docs/work-dialogue.md)で、派遣先での仕事の終了、雇用主の解雇通知、休業、退職の勧めを区別します。指示の意味が分からないときの確認方法も案内します。

[退職後の国民年金の手続き](docs/pension-relief.md)では、免除と納付猶予で所得を確認する人の違い、失業による特例の上限、申請年度と所得の年、窓口での受理期限を別々に検証します。[国保と年金の質問](https://muratataturo.github.io/japan-law-as-code/#results/compound/pens-four)で、同じ退職をどのように分けて調べるか追えます。日本年金機構の公開表との照合は `npm run pension:verify` で行います。

[退職時の国保料の軽減](docs/nhi-loss.md)は、離職理由の2桁、離職日の翌日が属する年度、本人の前年の給与所得を分けて確認します。[資格・最長期間・所得をまとめて質問する例](https://muratataturo.github.io/japan-law-as-code/#results/compound/loss-all)と[年収5,000万円の税金を一緒に尋ねる例](https://muratataturo.github.io/japan-law-as-code/#results/compound/loss-tax)で、読み取った値と未回答の欄を比べられます。

[台東区の国保料の試算](docs/taito.md)では、2025年の所得から2026年度の保険料を4区分に分けて確認できます。[公表例の3人世帯](https://muratataturo.github.io/japan-law-as-code/#case/taitofee-model)と、[前年600万円、今年5,000万円の税金と国保](https://muratataturo.github.io/japan-law-as-code/#results/compound/taito-rise)を再生できます。

職場の健康保険に入った後も国保の納付書が届いたら、[対象月・届出・世帯・精算額](docs/billing.md)を順に確認できます。[国保料の還付と年収5,000万円の税金](https://muratataturo.github.io/japan-law-as-code/#results/compound/billing-salary)をまとめて聞いたときの候補と計算も照合できます。

[外国免許から日本の免許への切替え](docs/exchange.md)は、発給国での滞在、州ごとに異なる確認の免除、得点の境界を調べられます。[日本で提示する書類・外免切替・年収5,000万円の税金](https://muratataturo.github.io/japan-law-as-code/#results/compound/exchange-triple)を一緒に聞く例もあります。

「国際免許で日本で運転できる？」から[証書・上陸からの期限・用途と携帯](docs/visitors.md)を確認できます。附属書9と10の期限、短期の再上陸で以前の起算日まで戻る例、[年収5,000万円の税金との複合相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/visitor-leap)を収録しています。

「国際免許はいつまで有効？」には運転する場所を聞き返します。[海外で使う国外運転免許証の指定欄・写真・返納を図で確認](docs/international.md)できます。[年収5,000万円の税金と国内免許の期限を一緒に聞く例](https://muratataturo.github.io/japan-law-as-code/#results/compound/idp-salary)もあります。

「離職時35歳、月給30万円。失業手当はいくら？」では、6か月とも同じ月給かを確認してから[基本手当日額を試算](docs/basic-benefit.md)します。賃金日額10,000円から1日6,307円になる手順を表示し、[年収5,000万円の税金とまとめて聞く例](https://muratataturo.github.io/japan-law-as-code/#results/compound/jobdaily-tax)でも各金額の用途を区別します。

「基本手当日額4,000円。所定270日のうち残り178日なら再就職手当はいくら？」で、[残日数・上限と支給率から試算](docs/reemployment.md)できます。残日数だけで率を確認することもできます。申請期限と支給決定後の振込は起点を分けて案内します。

[失業給付の申請から再就職まで](docs/job-benefits.md)では「年収5000万の税金と失業保険の受給期間延長の申請期限は？」に、年収を残して延長理由を聞き返します。再就職手当と就業促進定着手当の[申請期限を比較する画面](docs/screenshots/jobs-pair.png)や、附則を含む根拠ログも試せます。

[曜日別の実働から残業時間を計算する](docs/week-overtime.md)では、週52時間の実働を法定内40時間・日超過5時間・週の追加3時間・法定休日4時間に分けます。年収と同時に質問でき、[勤務表の設例](https://muratataturo.github.io/japan-law-as-code/#case/weekextra-both)から内訳と条文をたどれます。

[月給から残業代を試算する](docs/month-premium.md)では、月給30万円・月160時間で、法定時間外65時間・法定休日8時間・うち深夜2時間の例を試せます。通常分と割増分を分け、[労働局資料の式と掲載額に差があった例](https://muratataturo.github.io/japan-law-as-code/#case/paymonth-gifu-expression)も両方の金額から検算できます。

[平均賃金と手当の計算](docs/average-pay.md)では、日給と月ごとの通勤手当から休業手当を計算できます。給与の内訳、採用した日額、端数処理を[労働局の公開例](https://muratataturo.github.io/japan-law-as-code/#logs/public/offamount-mixed)と比べられます。

[仕事と賃金の相談](docs/workplace.md)では、シフトの変更内容を選び直したり、労働時間・休日・残業の上限・割増率を一度に確認したりできます。

## 年収5,000万円の税金を聞いてみる

[相談タブ](https://muratataturo.github.io/japan-law-as-code/#ask)で **「年収5000万のそれぞれの税金について教えて」** と入力します。金額を読み取ったら、収入の種類と控除、地域について聞き返します。候補を押すか自分で入力し、最後に条件を確認します。

| 1　収入と控除を確認 | 2　社会保険料控除を選択 | 3　税目別の内訳 |
| --- | --- | --- |
| [![収入や扶養に関する確認](docs/screenshots/ask-profile.png)](docs/screenshots/ask-profile.png) | [![社会保険料控除の金額の候補と入力欄](docs/screenshots/ask-premium.png)](docs/screenshots/ask-premium.png) | [![年収5,000万円の4税と年間の差引額](docs/screenshots/ask-taxes.png)](docs/screenshots/ask-taxes.png) |

この例は2026年の給与のみ、配偶者・扶養親族なし、社会保険料控除は仮に150万円とし、翌年度は台東区を想定しています。[試算条件と計算式](docs/salary.md)を確認できます。地域を保留すると、所得税と復興特別所得税の小計までを表示します。

**「では6000万なら？」** と続けて聞くと、同じ条件で比較できます。さらに **「親から500万円もらった分も」** と追加すると、贈与の条件を別に確認します。試算ごとの条件・計算・出典は[回答メモ](docs/screenshots/ask-example.txt)で読めます。[相談ログのJSON](docs/screenshots/ask-example.json)を[ログ画面](https://muratataturo.github.io/japan-law-as-code/#logs)で照合できます。

さらに **「合わせるといくら？」** と聞けば、[年収ごとに贈与税を1回加えた画面](docs/screenshots/ask-sum.png)で金額を比べられます。[5税の回答メモ](docs/screenshots/ask-sum.txt)　·　[同じ計算のJSON](docs/screenshots/ask-sum.json)　·　[画面操作を再現する](docs/compound.md#年収から追質問と合計までを再現する)

「①自分の年収5000万の税金は？ ②夫の年収600万の税金は？」のように[別件を分けて聞く](docs/compound.md#別の人や別件を混ぜずに聞く)と、それぞれの条件と結果を切り替えて読めます。

**「住民税の普通徴収の各期額と給与天引きの月額を比較したい」** と聞くと、通知書にある年税額を使って2通りの支払いを比べられます。[年額194,500円の比較、転居・年金・退職の例](docs/resident.md)から、条件や途中式をたどれます。

| 別の相談を試す | どこを確かめるか |
| --- | --- |
| [課税所得850万円、一般贈与100万円、特例贈与400万円。所得税と贈与税の合計は？](docs/compound.md#贈与税とほかの税額を合計する) | 2つの計算を確認してから内訳と参考合計を表示。給与年収から試算した場合は、加える税目を選択 |
| [有給は何日？　うち何日取る必要がある？](https://muratataturo.github.io/japan-law-as-code/#results/compound/paid-days) | 付与日数を次の質問に引き継ぎ、取得済みの日数を反映 |
| [配偶者と子が2人。遺産の分け方と相続税は？](docs/family.md) | 家族構成から法定相続分、基礎控除、相続税の総額を順に試算 |
| [休憩時間のつじつまが合わない。時給だけでも確認できる？](https://muratataturo.github.io/japan-law-as-code/#results/compound/blocked) | 矛盾した条件の確定を止め、ほかのテーマを続行 |

[複合質問の例と操作手順](docs/compound.md)　·　[2026文の判定と1533通りの操作記録](https://muratataturo.github.io/japan-law-as-code/#results/compound)　·　[最初の口語検査で直した12例](docs/compound.md#口語の30文で見つかった抜けと取り違え)　·　[追加30文で直した8例](docs/compound.md#別の30文で確認した口語と省略)　·　[複数の金額と省略の検査](docs/compound.md#複数の金額と省略の検査)　·　[表記を変えて照合する](docs/compound.md#表記と挨拶を変えて照合する)　·　[スマホとPCの画面をたどる](docs/interface.md#相談する)

## 給与の税金と申告を一緒に確認する

[通勤中の事故と労災の10判定](docs/accident.md)では「自転車通勤で転倒して休業5日。通勤災害になる？ 休業給付は何日分でいくら？ 治療費は？」と聞けます。経路、休業、病院での手続を分け、分からない条件は保留できます。事故直後の救急・警察への連絡は、給付の質問より先に案内します。

[申告に関する7つの判定](docs/filing.md)では「年収5000万円の税金、年末調整と確定申告の要否、2026年分の申告期限も教えて」と聞けます。税額、年末調整、申告不要の特例、法定の期間を個別に確認します。副業と年金、住民税申告、ふるさと納税のワンストップ特例を組み合わせた例もあります。

## 手続を調べる

「年収5,000万円の手取りと、住民税を郵送で申告するときの添付書類は？」と聞くと、[郵送前の確認リストと年収の試算](docs/resident-explanations.md)を一緒に開けます。「生計を一にする」の意味を調べるときは、税か健康保険かを選べます。

「市道を広げて信号も設置してほしい」といった[道路の要望・工事と相談先](docs/street-requests.md)は、道路管理者と所轄の警察署を分けて表示します。「白線」「側溝」は用途を聞き返します。選び直した道路種別・目的を根拠と一緒に保存できます。

「勤務先が保険に入れてくれない」ときは、どの記録かを聞き返します。[自分の健康保険・厚生年金、雇用保険、会社の登録を調べる](docs/enrollment.md)では、照会と資格の確認請求、給与の税金を一緒に聞いた場合の違いも画面と条文で確認できます。

「訪問販売のリフォームが終わった。クーリングオフできる？」では完工後の扱いと期限の確認を分けます。書き方だけなら空欄の通知例をコピーできます。[契約の解除、出張買取、賃貸の申込金を試す](docs/trade.md)

「納付書が届きました」とだけ尋ねても税目は決めつけません。「税目が分からない」から自治体の書類見本を開けます。「副業分の住民税を自分で払いたい」には所得の区分を選ぶボタンを、「所得税と住民税の違いは？」には同じ給与に対する対象年の比較表を表示します。[案内の読み方と検証方法](docs/resident-tax-questions.md#税目や副業の区分が分からないとき)

「住民税について教えて」から試算、課税対象、申告、払い方、窓口を選べます。給与と公的年金の特別徴収や、給与・退職金・公的年金の源泉徴収票を区別します。[試せる質問と資料の照合](docs/resident-tax-questions.md)に、非課税の例の前提と自治体による違いをまとめました。

[説明と試算を区別する例](docs/ask-context.md)では、「出産手当金の日額はいくら？ 配偶者控除の所得に入れる？」のように金額と税務上の扱いを一緒に聞き、どの条件を聞き返すかを確かめられます。

「年金が不支給になりました。審査請求はいつまで？ 別件で、特許の審査請求は何年以内？」と聞くと、[制度ごとに異なる手続と出典](docs/procedure-guides.md#同じ言葉で違う手続を聞く)を切り替えられます。

[出生届の場所・届出人・書類や、時間単位の年休](docs/procedure-guides.md)なども聞けます。「給与年収5,000万円の税金は？ 住民税非課税世帯の基準は？」のように[試算と制度の質問](docs/procedure-guides.md#税の種類対象になる年と金額を分ける)を組み合わせられます。案内と根拠をJSONに保存し、履歴画面で照合できます。

## 育休と給付を一緒に聞く

「2026年4月1日生まれです。育休の最終日と育児休業給付の対象最終日を教えて」で[1日違う2つの上限を比較](docs/parent-benefits.md)します。「産後パパ育休の給付と上乗せはいくら？賃金日額1万円です」では[支給対象の日数、賃金、配偶者の条件を確認](https://muratataturo.github.io/japan-law-as-code/#results/compound/papa-support)します。[時短給付の公表額が資料間で異なる例](https://muratataturo.github.io/japan-law-as-code/#case/shortpay-limit)では、双方の公表値と差額の理由を確認できます。

## 就学と子の看護休暇を年表で見る

「2017年4月2日生まれ。小学校の入学年度と子の看護休暇がいつまで使えるか知りたい」と聞くと、[同じ子の日付を1回確認して、年表の各行から条文を開けます](docs/parenting.md)。[残業免除・時間外の制限・深夜業の違い](https://muratataturo.github.io/japan-law-as-code/#results/compound/parent-hours)もそれぞれの請求条件と合わせて調べられます。

## 相続税の内訳をたどる

「法定相続人は3人、死亡保険金は2000万円、死亡退職金は3000万円。非課税の枠をそれぞれ教えて」と聞くと、[2つの枠を比較](docs/inheritance-tax.md)できます。[人数から基礎控除、課税遺産総額、税の総額へ進む例](https://muratataturo.github.io/japan-law-as-code/#results/compound/estate-deduction)では、どの値を次の計算に使ったかをログに残しています。

## 相続と引っ越しの期限を確認する

「父が亡くなりました。何をいつまでにする？」と聞くと、死亡届から相続登記まで[主な5つの手続きと起算日](https://muratataturo.github.io/japan-law-as-code/#results/compound/estate-steps)を確認できます。転居でも住民票と不動産登記で見る日が違います。[具体例・改正附則・休日の扱い](docs/succession.md)と[スマホの画面](docs/screenshots/overview-inheritance.png)を公開しています。

## 退職後の医療保険、出産と児童手当を比べる

[保険の切り替えと児童手当の日付を試す](docs/households.md)では、国保を使える最終日、任意継続から国保への切り替え、65歳の介護保険料が始まる月を確認できます。児童手当では、上の子本人への支給と下の子の順位を分けて表示します。

[手続き別の画面と根拠](docs/life-procedures.md)では、退職後の保険を3つの窓口で比較できます。「年収5000万円の税金と、病院で医療費を全額払ったときの申請先」では、受診時の医療保険を聞き返し、必要書類を表示します。

[退職後の任意継続と国保](https://muratataturo.github.io/japan-law-as-code/#results/compound/health-options)は届出期限を、[出産の一時金と手当金](https://muratataturo.github.io/japan-law-as-code/#results/compound/childbirth-pay)は金額と期間を分けて確認します。「年収5,000万のそれぞれの税金と児童手当の月額」は、給与と子どもの人数を別に確認します。[手当の開始月と支給月、年齢の境界](docs/medical.md)には、出典と再生例があります。

## 年金と雇用保険を確認する

「パートの社会保険」「控除・天引き」のような短い相談では、[知りたい制度を選ぶ](docs/staff.md)ところから始められます。「年収5000万の税金と退職金の未払い」は試算と案内を分けて表示します。

「週29時間59分のパートの健診は？」「従業員49人の職場に休養室は必要？」では、[あと1分、あと1人で変わる条件](docs/occupation.md)を見比べられます。

「3月31日退職。雇用保険と社会保険の喪失届はいつまで？」では、[会社が届け出る日とその数え方](docs/employer.md)を手続きごとに見比べられます。入社・転勤、離職票を希望しないときの添付書類も確認できます。

[退職後の国民年金、障害年金と免除、遺族年金などの案内](docs/procedure-guides.md#年金や健康保険について聞く)では、加入状況と質問の目的を分けます。「雇用保険と厚生年金ってどっちも加入するの？」のようにまとめて聞けます。

「2026年11月分の国民年金の保険料と納付期限を教えて」と入力すると、[年度と納付期限](https://muratataturo.github.io/japan-law-as-code/#results/compound/premiums)を別々に確認します。[失業手当の受給資格・待期・給付日数](https://muratataturo.github.io/japan-law-as-code/#results/compound/allowances)や老齢年金の開始月と定期振込日もまとめて聞けます。[14テーマの範囲と根拠](docs/insurance.md)を参照してください。

## 仕事と介護の制度を比べる

[妊娠24週の健診と産前休業](https://muratataturo.github.io/japan-law-as-code/#results/compound/clinic-start)、[職場でのハラスメントと相談後の不利益](https://muratataturo.github.io/japan-law-as-code/#results/compound/power-report)、[待遇の説明や労働組合との団交](docs/workplace.md#健診と職場での扱いを確認する)を、一つの質問から分けて確認できます。

[減給の上限を1円単位で確認](docs/workplace.md#賃金と証明書を確認する)できます。[年収5,000万円の税と減給](https://muratataturo.github.io/japan-law-as-code/#results/compound/sanction-tax)は別々の金額を使い、[予告期間と2種類の証明書](https://muratataturo.github.io/japan-law-as-code/#results/compound/notice-reasons)はそれぞれの請求時点や記載事項を確認します。

[介護休暇と介護休業の違い](https://muratataturo.github.io/japan-law-as-code/#results/compound/care)や[残業の上限・休日労働・深夜の割増率](https://muratataturo.github.io/japan-law-as-code/#results/compound/overtime)をまとめて確認できます。[適用条件と境界の例](docs/workplace.md)で、同じ日数や時間を別の制度に使わない理由も確認できます。

## 道路の質問をまとめて試す

[免許証不携帯・免許条件違反・無免許運転](docs/lic-fine.md)では、[普通車の3例](https://muratataturo.github.io/japan-law-as-code/#logs/public/licfine-compare-car)の反則金、基礎点数と刑の上限を比較できます。[給与・確定申告・免許・点数の相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/permit-full)から各論点の記録を確認できます。

[ながらスマホの反則金と点数](docs/phone-fine.md)では、[普通車の保持と交通の危険](https://muratataturo.github.io/japan-law-as-code/#logs/public/phonefine-compare-car)を別々の例で比較します。[年収5,000万円・普通車のながらスマホ・自転車の信号無視](https://muratataturo.github.io/japan-law-as-code/#results/compound/mobile-trio)では車種を分けて確認します。車種別の試算は元の記録を変更しません。

[違反点数が加算されない条件](docs/credits.md)では、前回2点・4か月後に3点で[合計5点と3点になる入力](https://muratataturo.github.io/japan-law-as-code/#pair/pointcarry-pair-short/pointcarry-pair-clear)を比較できます。[年収5,000万円の税金・信号無視の反則金と点数・加算されない時期・今の累積点数の確認方法](https://muratataturo.github.io/japan-law-as-code/#results/compound/pts-four)は4つに分けて聞き返します。

[反則金と基礎点数を相談する](docs/offences.md)では、信号の点灯と点滅、指定場所と踏切など19種別を切り分けます。[年収5,000万円の税金と確定申告、通行帯違反と通行区分違反、分割納付](https://muratataturo.github.io/japan-law-as-code/#results/compound/fine-taxfive)はひとつの質問を5つに分けます。年収と車種をどの相談に使ったか、何を聞き返したかを相談ごとに確認できます。

「年収5000万の税金、普通車で一般道を30キロ超過したときの反則金と点数、分割払いは？」を[3つの論点に分けて確認](https://muratataturo.github.io/japan-law-as-code/#results/compound/speed-trio)できます。[速度超過の道路別比較](docs/velocity.md)では、走行速度・最高速度・超過幅が食い違うと、数値を並べて確認します。

[交通違反の点数と反則金](https://muratataturo.github.io/japan-law-as-code/#laws/traffic)で「車間」を検索すると、一般道路と高速道路の行を比較できます。違反名ごとに車種を変え、施行令の定義と警視庁の表の行・列までたどれます。[照合の手順と対象外の扱い](docs/traffic-tables.md)を公開しています。

「後ろから速い車に追いつかれたら？」では、[加速が禁止されても左寄りの条件に当たらない例](https://muratataturo.github.io/japan-law-as-code/#results/compound/space-gain-lane)を読めます。[車間距離の法令と目安、路面電車・バスの乗客保護](docs/spacing.md)も比較できます。

「優先道路の交差点まで25m、横断歩道まで10m。追い越せる？」では[2か所の距離と根拠を分けて表示](https://muratataturo.github.io/japan-law-as-code/#results/compound/pass-near)します。[30m以内・6m未満の境界](docs/passing.md)を1cm単位で試しても、元の判定とログは変わりません。

「交差点で右折するために右に車線変更します。ウインカーはそれぞれ何秒前、何メートル前？」を[二つの動作に分けて確認](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-switch)できます。黄色い線の位置や環状交差点の出口を選ぶ図と、速度を変えて比べられる[3秒と30mの換算・根拠](docs/manoeuvres.md)も用意しました。[後続車へ危険が及ぶ例](https://muratataturo.github.io/japan-law-as-code/#results/compound/lane-three-scale)では、進路変更の禁止と合図の時期を別々に表示します。

「駐車監視員資格者証を紛失。写真は何枚？」では、[規則と県警の案内で枚数が違う箇所](docs/warden.md)を比較できます。受講・交付・選任・法人登録を区別し、書類名が曖昧なときは聞き返します。

「電動キックボードの免許とヘルメットは必要？ 歩道は走れますか？」には、[車両区分の確認と項目別の案内](docs/road-questions.md#電動の乗り物で免許歩道装備を一度に確認する)を表示します。「区分がわからない」から型式の確認先へ移れます。

「自転車に車検は必要？ ベルは必要？ ヘルメットのかぶり方は？」で[3件の案内を一度に確認](docs/road-questions.md#自転車の装備と交差点)できます。「交差点で右折するときはどこに寄ればいい？」では自転車か普通乗用車かを先に選びます。

「自転車のブレーキは前輪だけでよい？ 夜道でライトは必要？」では、[ブレーキが効く車輪](https://muratataturo.github.io/japan-law-as-code/#case/cyclebrake-front)と[夜間の点灯](https://muratataturo.github.io/japan-law-as-code/#case/cyclelamp-street)を分けて確認します。寸法や通行方法も含めた[自転車7テーマの根拠と確認範囲](docs/road.md#自転車の車体と通行方法)をまとめました。

「自転車で走りながらスマホの画面を注視してもいい？ 普通自転車2台で並走できる？」と[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で尋ねると、使い方と並進の指定を別々に確認します。[回答・根拠と再生例](docs/road.md#信号や最高速度などを確認する)では、赤点滅、黄信号、生活道路の最高速度、同乗者のベルト、飲酒運転、急ブレーキも試せます。

「歩道の陥没と防護柵の破損を見つけた。どこに相談？」では、[危険の通報と修繕の相談](docs/road-questions.md#危険の連絡と補修の依頼を分ける)を分けて表示します。国道・都道府県道・市町村道の選択を切り替えて窓口の違いを確認できます。

[横断歩道での歩行者優先・停止車・走行車の3つをまとめて確認する](https://muratataturo.github.io/japan-law-as-code/#results/compound/crossing)と、[30mの境界](docs/road.md)を試せます。踏切、緊急車両、警音器、通学通園バスなども条件別に確認できます。

[「自転車の歩道通行とヘルメット、青切符の年齢を教えて」](https://muratataturo.github.io/japan-law-as-code/#results/compound/bike)では、3つの論点を分けて確認できます。[車庫や横断歩道、駐車・停車の比較](https://muratataturo.github.io/japan-law-as-code/#results/compound/park)では、場所による禁止と停止の目的を分けます。どちらも例ごとに仮定した場面です。

[事例と根拠、適用できない場合](docs/road.md)　·　[初見の質問を評価する手順](docs/external-evaluation.md)　·　[追加前の286事例との比較](checks/versions-road-2026-12-20.json)

## 休憩時間の境界を確かめる

[相談タブ](https://muratataturo.github.io/japan-law-as-code/#ask)で「実働8時間1分。休憩は足りる？」と聞くと、足りない条件を一つずつ確認します。「45分」を選んでも、「四十五分でした」と答えても、同じ条件で判定できます。[スマホで質問から根拠条文までたどる](docs/interface.md#相談する)と、操作の流れがわかります。

[通常の判定画面](https://muratataturo.github.io/japan-law-as-code/#rule/wage)でも、時給・働いた日・勤務地などは候補を選ぶか、自分で入力できます。途中で迷ったら「不足項目を一問ずつ入力」で相談に切り替えられます。[休憩と時給を一度に質問する](docs/workbench.md#一度に二つのテーマを聞く)こともできます。

**休憩は45分。実働が8時間から8時間1分になると、どう変わる？**

[2つの条件を並べて試す](https://muratataturo.github.io/japan-law-as-code/#pair/break-eight/break-overtime)と、判定の差が生じた箇所を確認できます。入力を1分ずつ動かし、計算手順、根拠条文、Lean の証明、再計算できる JSON までたどれます。

[![実働8時間1分・休憩45分の判定例。上に15分の不足、左に変更できる条件、右に項ごとの判定手順が表示されます。](docs/screenshots/workspace.png)](https://muratataturo.github.io/japan-law-as-code/#case/break-overtime)

[スマートフォンでの表示と変更前後](docs/interface.md)　·　[初めて使う方へ](docs/workbench.md)　·　[事例を読み解く](https://muratataturo.github.io/japan-law-as-code/#results/readings)

## どこまで判定できるか

[離婚後の養育費・財産分与・年金分割・共同親権](docs/divorce.md)を追加しました。2026年4月1日の改正前後の[民法768条2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/civil.768.2)を見比べ、[質問する](https://muratataturo.github.io/japan-law-as-code/#ask)で「2026年4月1日に離婚。子ども2人の法定養育費と、財産分与と年金分割はいつまで？」を試せます。

**法令基準日は2026年12月18日です。** 労働、暮らし、公法、相続、税金、契約、会社、道路交通、刑事、年金、雇用保険、医療・介護、子育て、所得税、社会保険、家族の16分野で、96法令から2969項を抜粋し、条件を限定した437ルールを実装しています。[9,593件の名称索引](https://muratataturo.github.io/japan-law-as-code/#laws)は検索用です。[同じ基準日で後から反映された49件と復元方法](data/catalog-followup.md)を記録しています。

通常の休憩規定を適用でき、休憩を自由に使えたと仮定したとき、[労働基準法第34条第1項](https://muratataturo.github.io/japan-law-as-code/#laws/article/labor.34.1)の時間要件を次のように検査します。[厚生労働省の法令本文](https://www.mhlw.go.jp/web/t_doc?dataId=73022000&dataType=0)と各事例の入力・根拠を見比べてください。

| 試す条件 | 出力 | 確認すること |
| --- | --- | --- |
| [実働8時間・休憩45分](https://muratataturo.github.io/japan-law-as-code/#case/break-eight) | 最低時間を満たす | 境界ちょうどを含むか |
| [実働8時間1分・休憩45分](https://muratataturo.github.io/japan-law-as-code/#case/break-overtime) | 15分不足 | 1分の差で必要時間が変わるか |
| [休憩の入力を省略](https://muratataturo.github.io/japan-law-as-code/#case/break-unknown) | 情報不足 | 空欄を0分と決めつけないか |
| [1日で実働と休憩が合計25時間](https://muratataturo.github.io/japan-law-as-code/#case/break-impossible) | 入力エラー | 各値と組合せの両方を検査するか |
| [仮眠中に警報への対応義務がある](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-nap) | 個別確認 | [事例の争点](https://www.mhlw.go.jp/churoi/chyousei_jirei/dl/12.pdf#page=1)を時間数に置き換えず保留できるか |

[休憩の5事例をPDFで読む](https://muratataturo.github.io/japan-law-as-code/break-cases-2026-12-18.pdf)　·　[添付JSONと紙面の照合方法](docs/handout.md)

**学習・検証用です。** 法令全体の適用、当事者の事実認定、経過措置や個別事情は扱い切れません。実際の案件では原典・適用日・例外を確認し、必要に応じて専門家にご相談ください。

## 根拠から検証する

[公開版の相談を一括で再現する手順](docs/replay-all.md)では、単独・複合の質問をブラウザで送り、どの項目を聞き返し、どの根拠で回答したかを保存済みの検査記録と照合できます。中断したときは、同じ版・同じ検査条件で一致を確認できた組だけを再利用します。

[12月28日の公的資料の再取得記録](docs/delivery-review.md)から、配信ごとに変わる日時などの差と、本文の変更を区別する条件を確認できます。

[12月26日の出典照合](docs/publication-review-20261226.md)と[前回確認した差分](docs/publication-changes.md)では、写真の枚数など回答に関わる食い違いと、配信時に変わる箇所を区別しています。資料別の確認内容と、1文字の違いを検出するテストを追えます。

- [相談の検査記録](https://muratataturo.github.io/japan-law-as-code/#results/consult)で、5360事例・14,110問を一問ずつ読めます。判定・保留のログ4554件を直接計算と照合し、入力エラー806件で確定が止まることを確認しました。[記録と再現手順](docs/consult-replay.md)を公開しています。
- [国税庁の設例](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/2260.htm)にある課税所得700万円の本税を[公開ログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/income-nta)で再計算できます。入力と計算手順、期待値、引用した各項、ハッシュを見比べてください。
- [旧版との比較](https://muratataturo.github.io/japan-law-as-code/#logs/compare/wage)では、同じ事実を保存時の記録と現在の再計算で比較します。旧ログ285件中、判定区分や数値が変わった1件について、[収録期間の延長と再現手順](data/refresh-2026-12-18.md)を記録しました。
- [20件を資料と読み比べた記録](docs/review.md)では、出典から転記した内容と検査のために補った仮定を分けました。見直しで見つかった、株主総会の決議に関する引用先の修正も追えます。
- [公開ログを全件照合](https://muratataturo.github.io/japan-law-as-code/#results/audit)で「照合を開始」を押すと、配信された5360件をブラウザ内で再計算します。

| 検査 | 規模 | 何を調べたか |
| --- | ---: | --- |
| [公開事例](docs/coverage.md) | 5360件 | 公的設例73件、公的資料に基づく1323件、公表事例を再構成した57件、自作3907件 |
| [生成した入力](checks/README.md) | 13,595,562件 | 各ルールの期待値と比較。入力エラー450,827件、欠落55,307件、個別確認566,023件を含む |
| [誤りの検出](https://muratataturo.github.io/japan-law-as-code/#results/mutations/repass) | 1403種類中1403種類 | 比較演算子、税率、起算日などを意図的に変え、どの設例が違いを検出するか確認 |
| [Lean 4 と TypeScript](proofs/README.md) | 1311定理 | [合計4,171,158行](https://muratataturo.github.io/japan-law-as-code/#results/proofs)で実行結果を照合。うち基本ルールは[1299定理・4,127,280行](proofs/results.json)。[給与](https://muratataturo.github.io/japan-law-as-code/#results/proofs/salary)と[相続](https://muratataturo.github.io/japan-law-as-code/#results/proofs/family)は各6定理 |
| [複合質問の読み取り](https://muratataturo.github.io/japan-law-as-code/#results/compound) | 自作2026文 | テーマ、給与年収299文、[1615文の入力候補・保留9746項目と注意書き45件](docs/compound.md#入力欄と注意書きの検査)を照合 |
| [表記と挨拶による変化](docs/compound.md#表記と挨拶を変えて照合する) | 上の2026文から作成した9,933通り | 全角・半角、空白、改行、依頼、挨拶で入力候補や聞き返しが変わらないかを検査 |
| [相談の再現](docs/compound-replay.json) | 1533通り | 438テーマを組み合わせ、3284件の個別相談を計5738問で確認。引き継ぎ・保留・入力エラーを含む |
| [質問の分類](docs/classifier.md) | 合成1346問 | 単一・複数論点、対象外を確認。追加の対象内34問は33問が先頭一致、1問は候補なし |

件数は検査ごとに重複します。証明は形式化した性質が対象です。法解釈の正しさ、事実の真偽、未知の質問への精度は保証しません。[検証範囲と限界](proofs/README.md)も参照してください。

## 実行の仕組み

1. [質問の分類](src/router)では、日本語の文字の並びを使う TF-IDF と語の組合せから候補を提示します。候補の数値は項目ごとに外せます。
2. [複合質問の処理](src/consult/plan)は、明示されたテーマを分けます。金額や日付は用途を確かめ、対応する条件だけを利用者の選択で引き継ぎます。
3. [判定](src/rules)は、選択したルールと明示した事実を使う TypeScript の関数です。同じ入力と同じ版からは同じ結果が得られます。
4. [判定ログ](docs/decisions.md)には、入力、判定手順、出典、版と SHA-256 を収録します。ハッシュは変更の検出に使います。作成者を認証する署名は含みません。
5. 質問の分類と判定はブラウザ内で動きます。質問文は保存しません。明示的に保存した入力とレビューはそのブラウザに残ります。個人情報の入力を避け、共有前に JSON の内容を確認してください。

## 手元で再現する

Node.js 24 以上と npm を用意します。判定、検査用スクリプト、画面には TypeScript の strict モードを使っています。CLI は Node.js の TypeScript 直接実行を使います。

```sh
git clone https://github.com/muratataturo/japan-law-as-code.git
cd japan-law-as-code
npm ci
npm run verify
npm run dev
```

別のターミナルで、同じリポジトリから設例を照合できます。

```sh
node scripts/law.ts example break-overtime | node scripts/law.ts verify -
node scripts/law.ts verify docs/screenshots/ask-example.json
node scripts/law.ts compare checks/archive/wage-4a63f55.json
node scripts/matrix.ts --case=income:7001
```

| 目的 | コマンド |
| --- | --- |
| [Lean 4.37.0 を含めて実行](proofs/README.md) | `npm run verify:all` |
| [ブラウザとアクセシビリティの検査](docs/workbench.md) | `npm run build` の後、ブラウザを用意して `npm run e2e` |
| [年収・追質問・合計と資料の画面を保存](docs/compound.md#年収から追質問と合計までを再現する) | `npm run replay:example -- --online` |
| [公開版の複合相談をブラウザで再現](docs/compound.md) | `npm run replay:compound -- --online --compare` |
| [公開サイトと同じコミットで配信物を照合](docs/published.md) | `npm run site:verify` |
| [e-Gov の本文、索引、履歴を再取得](data/README.md) | `npm run sources:verify`、`npm run catalog:audit`、`npm run revisions:verify` |
| [公的な表や資料を再照合](data/README.md) | `npm run wages:verify`、`npm run holidays:verify`、`npm run references:verify -- --content` |

外部サイトの情報は変化します。通常の CI では保存版を検査します。[12月18日の再取得](data/refresh-2026-12-18.md)では判定用の24法令が一致し、検索専用の索引と外部の HTML 2件に差が出ました。[差分とハッシュ](data/observation-2026-12-18.json)を保存しています。追加した給与試算の資料についても、[台東区の2件を再確認した結果](data/consult-reference-review.md#台東区の資料で確認した掲載順の差)を記録しました。12月19日取得時の差は、本文外の「よくある質問」3件の掲載順です。

[変更ごとの Pull Request](https://github.com/muratataturo/japan-law-as-code/pulls?q=is%3Apr+is%3Amerged)　·　[検査と公開の設定](.github/workflows/verify.yml)　·　[配信中のコミットとハッシュ](https://muratataturo.github.io/japan-law-as-code/data/version.json)
