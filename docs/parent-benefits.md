# 育休の最終日と給付額を一緒に確かめる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)の「ほかの質問例を見る」から「育休と給付の最終日」または「産後パパ育休の給付」を選べます。生年月日と日額は質問から候補を出し、入力者が条件を確認するまで確定しません。

<p><img width="320" alt="4月1日生まれで給付は3月30日、育休は3月31日が上限" src="screenshots/parent-ends.png"> <img width="320" alt="14日間の出生時育児休業給付93,800円に支援給付18,200円を加えた例" src="screenshots/parent-benefits.png"></p>

画面は[1763038](https://github.com/muratataturo/japan-law-as-code/tree/17630383b6b6524225cb8e72b5357ac6a317a621)を390px幅で操作したものです。結果の行から根拠条文を開けます。

## なぜ給付と育休の最終日が違うか

2026年4月1日生まれの子が1歳に達する日は2027年3月31日です。通常の[育児休業の年齢上限](https://muratataturo.github.io/japan-law-as-code/#case/parentend-normal)はその日まで、[育児休業給付の対象](https://muratataturo.github.io/japan-law-as-code/#case/benefitend-first)はその前日の3月30日までです。支給の通知や入金日を示すものではありません。早期復帰、両親取得の特例、保育所に入れない場合の延長要件は別に確認します。

## 2種類の給付を足せるとき

[産後パパ育休の例](https://muratataturo.github.io/japan-law-as-code/#results/compound/papa-support)は、賃金日額1万円、連続14日、休業中の支払賃金なしとします。同じ子の同じ期間に基礎となる給付が支給され、配偶者が産後休業中で日数条件の例外に当たる前提です。

| 給付 | 計算 | 金額 |
| --- | --- | ---: |
| 出生時育児休業給付金 | 1万円 × 14日 × 67％ | 93,800円 |
| 出生後休業支援給付金 | 1万円 × 14日 × 13％ | 18,200円 |
| 2つの給付 | 両方の支給額を足す | 112,000円 |

13％の上乗せは本人の対象日数が14日以上で、上限28日です。賃金による調整で基礎の給付がゼロならこの画面で合算せず、対象日を確かめるよう案内します。配偶者の扱い、出生・予定日からの対象期間と受給資格は[厚労省のQ&A](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000158500.html)で確認してください。複数の子や分割取得は別々に照合します。

## 公的設例の数字が一致しないとき

時短給付は適用する月額に対する賃金率、次に支給率を計算します。[厚労省資料の8ページ](https://www.mhlw.go.jp/content/11600000/001395102.pdf#page=8)に従い百分率は各段階で小数第3位を四捨五入し、給付額は1円未満を切り捨てます。[2026年8月改定の限度額](https://jsite.mhlw.go.jp/miyazaki-roudoukyoku/content/contents/002913059.pdf#page=2)を2027年7月までの対象月に使います。

| 事例 | 算出過程 | 再計算した支給額 |
| --- | --- | ---: |
| [30万円から28万円](https://muratataturo.github.io/japan-law-as-code/#case/shortpay-percent) | 賃金率93.33％、支給率6.43％。28万円 × 6.43％ | 18,004円 |
| [496,200円から45万円](https://muratataturo.github.io/japan-law-as-code/#case/shortpay-limit) | 賃金率90.69％、支給率9.24％。41,580円が上限にかかり、484,121円 − 450,000円 | 34,121円 |

2件目は[大阪労働局の事例3](https://jsite.mhlw.go.jp/osaka-roudoukyoku/content/contents/002356503.pdf#page=43)が31,121円、[新潟労働局の同じ事例](https://jsite.mhlw.go.jp/niigata-roudoukyoku/content/contents/NEW_all_R081102_tebiki.pdf#page=178)が34,121円と記載しています。どちらも途中で10％を使っています。この賃金率では[雇用保険法61条の12第6項](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.61_12.6)と[施行規則101条の47](https://muratataturo.github.io/japan-law-as-code/#laws/article/employmentRules.101_47.1)から調整率を用い、上限適用後の額は新潟の最終値と一致しました。元の記載と計算結果をログに残し、再構成事例に分類しています。手続きの際は管轄のハローワークで確認してください。

## 判定を切り分ける

| 相談例 | 計算で区別すること |
| --- | --- |
| [加入期間と給付額](https://muratataturo.github.io/japan-law-as-code/#results/compound/leave-income) | 雇用保険の認定済み月数と給付率。通常は通算180日まで67％、その後50％。境目で実日数と支給日数が違うときは個別に確認 |
| [継続月と最終月](https://muratataturo.github.io/japan-law-as-code/#results/compound/leave-unit) | 継続中は原則30日分。最終期間は実日数。給付の対象になる就業量と勤務先での就業可否は別の条件 |
| [出生時の就業時間](https://muratataturo.github.io/japan-law-as-code/#results/compound/papa-work) | 28日未満なら就業日数の基準を比例配分して切り上げ、時間の基準は比例配分。就業実績は1回の休業ごとに分の端数を切り捨て。分割時は保留 |
| [介護休業での勤務と給付](https://muratataturo.github.io/japan-law-as-code/#results/compound/care-income) | [介護休業給付の支給日数と賃金](https://www.hellowork.mhlw.go.jp/doc/kaigokyuugyou.pdf#page=3)と就業日数。申請期限は休業終了日の翌日から2か月経過日の属する月の末日が原則 |
| [育休の給付申請](https://muratataturo.github.io/japan-law-as-code/#results/compound/leave-filing) | 初回申請は最初の支給単位の初日から4か月経過日の属する月末が原則。2022〜2027年の行政機関の休日を調整。[時効の完成](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000160564_00030.html)は別途確認 |
| [時短と所得税](https://muratataturo.github.io/japan-law-as-code/#results/compound/short-income) | [雇用保険法12条](https://muratataturo.github.io/japan-law-as-code/#laws/article/employment.12.1)が適用・準用される給付は非課税。会社の手当や扶養認定は別に扱う |
| [育休の月額と賞与](https://muratataturo.github.io/japan-law-as-code/#results/compound/leave-premiums) | [日本年金機構の免除要件](https://www.nenkin.go.jp/service/kounen/hokenryo/menjo/ikuji-menjo/20140327-05.html)。同月内14日以上の月額の例外と、賞与月の末日を含む連続1か月超の条件 |
| [産休と育休](https://muratataturo.github.io/japan-law-as-code/#results/compound/mother-premiums) | [産前産後休業の免除期間](https://www.nenkin.go.jp/shinsei/kounen/tekiyo/menjo/20140326-01.html)と育休の免除期間。国民年金・国保は対象外 |
| [時短と年金](https://muratataturo.github.io/japan-law-as-code/#results/compound/child-pension) | [養育特例](https://www.nenkin.go.jp/shinsei/kounen/tekiyo/menjo/20141203.files/0000023995b0kMAEQt00.pdf)で申出月より前に遡れる範囲。実際の報酬の低下、資格と他の終了事由は別途確認 |

## 検査の限界

[判定](../src/rules/parentBenefits.ts)と[事例](../src/examples/parentBenefits.ts)を、別に記述した[35万137通りの検査](../checks/parentBenefits.ts)と照合します。[Lean](../proofs/JapanLaw.lean)は給付の日数配分・支給限度額などの算術を対象にし、[TypeScriptとの照合](../scripts/proofs.ts)を109,680件追加しました。受給資格の個別認定や資料解釈の正しさまでを証明するものではありません。

[自然文・記録の検査](../test/parent-benefits.test.ts)では、履歴の生年月日・日額を直した後に依存する金額や日付が残らないことも確認します。[画面の検査](../e2e/parent-benefits.spec.ts)は入力から根拠の表示までを操作します。
