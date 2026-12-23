# 住民税の年額と引かれる月を確かめる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask) に質問を入力できます。年額と各回の金額は通知書で確認します。氏名、住所、個人番号、口座番号の入力は不要です。

<p><img src="screenshots/collection-total.png" width="248" alt="給与15万円・年金3万円・普通徴収7万円と通知の年税額25万円の照合"> <img src="screenshots/collection-start.png" width="248" alt="年金天引き初年度の支払いを納付書2期と天引き3回に分けて表示"> <img src="screenshots/collection-amend.png" width="248" alt="10月10日に本徴収税額が変わった場合の各月の変更額"></p>

## 3つの通知を比べる

> 住民税の年税額25万円、給与天引き15万円、普通徴収7万円、年金天引き3万円。合計は合ってる？

[水戸市の例](https://www.city.mito.lg.jp/page/2885.html)で、15万円 ＋ 3万円 ＋ 7万円 ＝ 25万円です。[照合の記録](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmatch-mito) には各金額と内訳の合計、年税額との差が残ります。変更通知があれば最新の額を使います。森林環境税を含むかもそろえてください。

同じ人、自治体、年度で比べるときの確認です。徴収がない区分は0円を選べます。金額が分からなければ空欄にできます。[100円合わない場合](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmatch-excess)も、実際の過納や未納を決めるには、いつ、いくら納めたかが必要です。[通知を照合する手順](resident-letters.md)の後、領収書や明細と突き合わせてください。

## 年金から引かれる月を選ぶ

> 年金から天引きされる住民税はいくら？

時期が書かれていないときは、初めて・再開した年、継続中の前半と後半、税額変更後、対象条件の5つから選べます。試算には対象となる公的年金分の住民税等の年税額を使います。年金の受取額、給与収入、所得税や保険料を含む控除額とは別に確認します。

| 質問 | 試す内容 |
| --- | --- |
| 住民税は何歳から年金天引きの対象？ | 4月1日の年齢、前年と4月1日に受ける年金、対象年金の年額、介護保険料の特別徴収、住所・課税条件を順に確認。[65歳・18万円ちょうど](https://muratataturo.github.io/japan-law-as-code/#logs/public/resqual-threshold)と[1円少ない場合](https://muratataturo.github.io/japan-law-as-code/#logs/public/resqual-short)を比較 |
| 住民税の年金天引き初年度。年税額5万円をどう分ける？ | [普通徴収2期と年金3回の標準例](https://muratataturo.github.io/japan-law-as-code/#logs/public/resstart-mito)。普通徴収は6月13,000円・8月12,000円、年金天引きは10月8,400円・12月と翌年2月は各8,300円 |
| 4月1日に他市へ転出。住民税の年金天引きはいつまで続く？ | [4月1日に住所があった市区町村を確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmove-boundary)。旧住所地で仮徴収の通知があり年内に転出したとき、4月1日も旧住所なら[翌年2月まで](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmove-after)、既に転出先なら[8月まで](https://muratataturo.github.io/japan-law-as-code/#logs/public/resmove-before) |

主な条件は[地方税法321条の7の2](https://muratataturo.github.io/japan-law-as-code/#laws/text/localTax/321_7_2/1)、[地方税法施行令48条の9の13](https://muratataturo.github.io/japan-law-as-code/#laws/text/localTaxOrder/48_9_13/3)、[介護保険法135条](https://muratataturo.github.io/japan-law-as-code/#laws/text/nursingInsurance/135/5)を参照してください。実際にその自治体で天引きできるかは通知を確認します。天引きの対象から外れても、住民税の免除を意味しません。

転出の境目は[西東京市](https://www.city.nishitokyo.lg.jp/kurasi/zeikin/kozinsiminzei/nenkintokucyo.html)と[いわき市](https://www.city.iwaki.lg.jp/www/contents/1001000003522/index.html)で日付の表現に違いがあります。[地方税法321条の7の9](https://muratataturo.github.io/japan-law-as-code/#laws/text/localTax/321_7_9/1)に沿って、届を出した日から推測せず4月1日の住所を質問します。境目で不明なときは判定を保留します。

## 継続する年の6回をまとめて試す

> 年金の住民税、前年度の年税額90,400円、今年度の年税額120,000円。仮徴収と本徴収はそれぞれいくら？

[熊谷市の公表例](https://www.city.kumagaya.lg.jp/kurashi/zeikin/1001912/1007570/1001940.html)を2つの計算に分け、[複合相談の記録](https://muratataturo.github.io/japan-law-as-code/#results/compound/pension-year)でつなぎます。

| 月 | 金額の根拠 | 各回額 |
| --- | --- | ---: |
| 4月 | [前年度の年税額から仮徴収を試算](https://muratataturo.github.io/japan-law-as-code/#logs/public/resprior-kuma)。90,400円の半額45,200円を3回に配分 | 15,200円 |
| 6月・8月 | 残り30,000円を2回 | 各15,000円 |
| 10月 | [本徴収](https://muratataturo.github.io/japan-law-as-code/#logs/public/respension-kuma)。今年度120,000円から実際の仮徴収45,200円を引き、74,800円を3回に配分 | 25,000円 |
| 12月・翌年2月 | 残り49,800円を2回 | 各24,900円 |

前半の計算結果は本徴収に自動入力されません。実際の天引き額と一致した場合に画面から引き継げます。元の条件を直すと引き継いだ額と判定が取り消されます。違う金額を引かれていた場合は、実際の合計を入力してください。

## 税額が変わったとき

> 年金の住民税の本徴収税額変更。変更日は令和8年10月10日。当初の10月分は1万円、当初の12月分1万円、当初の翌2月分1万円、変更後の本徴収の合計32,100円。12月はいくら？

2026年度に当初通知後の変更が1回あり、自治体に変更日を確認できた場合です。[富津市の時期別の説明](https://www.city.futtsu.lg.jp/0000000170.html)と[地方税法施行令48条の9の15](https://muratataturo.github.io/japan-law-as-code/#laws/text/localTaxOrder/48_9_15/1)を基に、検証用の金額を置きました。

| 変更日 | 10月 | 12月 | 翌年2月 | 普通徴収に回る増加分 |
| --- | ---: | ---: | ---: | ---: |
| [10月10日](https://muratataturo.github.io/japan-law-as-code/#logs/public/resadjust-oct10) | 10,000円 | 11,100円 | 11,000円 | 0円 |
| [10月11日](https://muratataturo.github.io/japan-law-as-code/#logs/public/resadjust-oct11)〜[12月10日](https://muratataturo.github.io/japan-law-as-code/#logs/public/resadjust-dec10) | 10,000円 | 10,000円 | 12,100円 | 0円 |
| [12月11日](https://muratataturo.github.io/japan-law-as-code/#logs/public/resadjust-dec11) | 10,000円 | 10,000円 | 10,000円 | 2,100円 |

自宅に届いた日から変更日を推測しません。変更後の総額を超える分が出たときは、実際の納入と還付・充当の扱いを通知元に確認してください。翌年度の仮徴収、変更が複数回ある場合や、支給停止等の扱いは別途確認が必要です。

## どこまで検証したか

[判定](../src/rules/collection.ts)、[公表額を含む65事例](../src/examples/collection.ts)、[独立に作る211,534件の期待値](../checks/collection.ts)、[聞き分けと入力の検査](../test/collection.test.ts)、[画面と入力の引き継ぎ](../e2e/resident-amounts.spec.ts)を区別しています。開発中に見た質問やその表記変更は未知質問の成績に数えません。年齢や年金額の境界、配分後の合計などを扱う[Leanの証明](../proofs/JapanLaw.lean)は前提を明記した数学的性質の検証です。個別自治体のすべての納期や法解釈の正しさを証明するものではありません。
