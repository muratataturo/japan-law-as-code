# 住民税の通知書を手元に置いて試す

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で「住民税の普通徴収の各期額と給与天引きの月額を比較したい」と聞けます。金額欄には通知書で該当する徴収方法の年税額を入れます。年収や手取り額を使うと結果が変わります。[年収から負担額を見積もる](salary.md)場合は収入の種類や控除から順に確認します。

[転居後の通知、本人の所得と家族の控除、就職・退職、年収と申告が重なる相談の確認方法](seventh-local.md)も参照してください。

## 194,500円を4回と12回に配分する

[新潟市の計算例](https://www.city.niigata.lg.jp/kurashi/zei/siraberu/kojin/keisanrei.html)から、市・県民税と森林環境税の年額が確定した後の配分を取り出しました。下の金額を選ぶと入力、途中式、条文、資料の記録を確認できます。

| 年税額 | 本人が納める場合の第1期と第2〜4期 | 給与から引く場合の6月と7月〜翌5月 |
| ---: | --- | --- |
| 194,500円 | [50,500円 ＋ 48,000円 × 3](https://muratataturo.github.io/japan-law-as-code/#logs/public/resbill-first) | [16,300円 ＋ 16,200円 × 11](https://muratataturo.github.io/japan-law-as-code/#logs/public/respay-first) |
| 119,500円 | [32,500円 ＋ 29,000円 × 3](https://muratataturo.github.io/japan-law-as-code/#logs/public/resbill-second) | [10,600円 ＋ 9,900円 × 11](https://muratataturo.github.io/japan-law-as-code/#logs/public/respay-second) |

普通徴収の例は4等分した千円未満を、給与の例は12等分した百円未満を、それぞれまとめて初回に加えます。2列は同じ年額を異なる方法で配分した場合の比較で、合算しません。実際の徴収方法を自由に選べるという意味もありません。[地方税法20条の4の2・320条・321条の5](https://laws.e-gov.go.jp/law/325AC0000000226)と自治体の通知を確認してください。

[比較の操作記録](https://muratataturo.github.io/japan-law-as-code/#results/compound/resident-compare)では、2つ目の論点に同じ年額を使うか確認します。元の金額を直すと、以前の比較を取り消して確認し直します。給与と年金の併用や変更通知、納期が異なるときは、通知書の分け方を先に確かめます。

## 転居、年金、退職で何が変わるか

- **転居**　国内で一度転居し、居住と住民登録が一致している例です。2026年度分は2025年中の所得と2026年1月1日の住所を確認します。[1月1日に転居](https://muratataturo.github.io/japan-law-as-code/#logs/public/resplace-on)なら新住所、[1月2日に転居](https://muratataturo.github.io/japan-law-as-code/#logs/public/resplace-after)なら旧住所の市区町村になります。[横浜市の案内](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/somu-seimu/20211022132416063.html)も参照できます。年度を変えても適用法令は収録日現在に固定します。
- **年金からの継続徴収**　[年金分の年税額54,000円、仮徴収済み24,000円](https://muratataturo.github.io/japan-law-as-code/#logs/public/respension-ordinary)なら、10月、12月、翌2月は各10,000円です。4月、6月、8月の合計を1度だけ差し引きます。仮徴収が年額を超えたときは還付額を決めずに保留します。[新潟市の公的年金の例](https://www.city.niigata.lg.jp/kurashi/zei/siraberu/kojin/keisanrei.html)を参照しています。
- **退職**　旧勤務先が翌月以降の残額を一括徴収する義務を扱います。通常の1〜4月の退職では申出を要せず、6〜12月は所定の申出を確認します。さらに、翌5月末までの支払対象額が残額を**超える**かを判定します。[残額と同額の例](https://muratataturo.github.io/japan-law-as-code/#logs/public/resexit-equal)と[1月退職で支払対象額が上回る例](https://muratataturo.github.io/japan-law-as-code/#logs/public/resexit-winter)を比べられます。義務がないと出ても未徴収分が免除されるわけではありません。転職先での継続や未払い等は別途確認します。[地方税法321条の5第2項](https://laws.e-gov.go.jp/law/325AC0000000226#Mp-At_321_5)と[埼玉県](https://www.pref.saitama.lg.jp/a0210/z-kurashiindex/z-kyuyo-tokucho-qa.html)、[広島市](https://www.city.hiroshima.lg.jp/faq/life/1001690/1002962.html)の案内から確認できます。

## 検査の範囲

[5つのルール](../src/rules/resident.ts)の対象は画面で確認した通常の前提に限ります。例えば普通徴収4,000円未満、給与の特別徴収1,200円未満で確認を求めるのは、上の配分で2回目以降が0円になるためです。税の非課税限度額を表す数字ではありません。百円単位でない通知年額も丸めず再入力を求めます。

[41事例](../src/examples/resident.ts)には公表例の数値を再現する6件と、行政の説明を基に条件を設定した2件を含みます。[生成検査](../checks/resident.ts)と[Leanの証明](../proofs/JapanLaw.lean)では配分後の合計や境界の扱いを検査します。法解釈、自治体ごとの条例、入力と現実の一致まで証明するものではありません。外部専門家による査読は未実施です。
