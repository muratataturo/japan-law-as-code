# 再就職手当の残日数・支給率・金額を確認する

離職前の賃金から確認するときは、[基本手当日額の計算と資格者証の読み方](basic-benefit.md)も参照してください。

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で次の例を試せます。

> 基本手当日額4000円。所定270日のうち残り178日なら再就職手当いくら？

離職時65歳未満で、2026年8月の改定後に雇用され、残日数以外の要件を満たすと仮定します。4,000円 × 178日 × 60％で **427,200円** です。180日残れば70％の区分です。受給資格や採用の経緯、雇用見込みなどは別途確認が必要です。

<p><img src="screenshots/rejob-clarify.png" width="244" alt="金額・率・支給条件・申請の4つの選択肢"> <img src="screenshots/rejob-balance.png" width="244" alt="所定270日に合わせた残日数の入力例"> <img src="screenshots/rejob-answer.png" width="244" alt="残り178日の位置と計算式、根拠条文"></p>

## 何を入力するか

- 「再就職手当」だけなら、金額・支給率・要件・提出先のどれを知りたいか確認します。申請の相談だけなら金額の欄を出しません。
- 所定給付日数と就職前日までの認定後の支給残日数を分けます。給付制限や待期があるため、手続きから就職までの日数だけで残りを推定しません。受給期間満了日までに支給できる日数が上限です。延長給付は加えません。
- 「支給率だけ」と指定すれば、日額を求めません。所定90日なら、残り29日で[残日数不足](https://muratataturo.github.io/japan-law-as-code/#case/rejob-short)、30日で[60％](https://muratataturo.github.io/japan-law-as-code/#case/rejob-first)、60日で[70％](https://muratataturo.github.io/japan-law-as-code/#case/rejob-second)です。[不足時の画面](screenshots/rejob-short.png)には支給額を表示しません。
- 金額には受給資格者証の19欄などで確認した**基本手当日額**を使います。給与年収や賃金日額は転記しません。離職時60歳未満では6,745円、60〜64歳では5,454円が再就職手当用の上限です。5,454円以下ならどちらでも同額のため年齢を省略します。支給率を掛けた日額の端数は途中で捨てず、最後に1円未満を切り捨てます。
- 「年収5000万のそれぞれの税金と再就職手当の金額は？」のような質問ではテーマを切り替えられます。[設例のログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/rejob-nara-90)で手当の条件・根拠・計算を読み直せます。

[雇用保険法第56条の3、第16〜18条](https://www.mhlw.go.jp/web/t_doc?d=&dataId=75161000)と[厚生労働省の2026年8月改定表](https://www.mhlw.go.jp/content/001726934.pdf#page=2)を参照します。下は離職時60歳、基本手当日額7,000円、所定180日、残り90日とした検算例です。

![上限5,454円を使う例](screenshots/rejob-age.png)

## 公表値を使って照合する

[奈良労働局の計算例（4頁）](https://jsite.mhlw.go.jp/nara-roudoukyoku/content/contents/002882421.pdf#page=4)は3件とも日額4,000円です。表の金額を期待値として固定しました。

| 例                                                                         |  所定 | 支給残 |   率 | 公表額と試算 |
| -------------------------------------------------------------------------- | ----: | -----: | ---: | -----------: |
| [①](https://muratataturo.github.io/japan-law-as-code/#case/rejob-nara-90)  |  90日 |   90日 | 70％ |    252,000円 |
| [②](https://muratataturo.github.io/japan-law-as-code/#case/rejob-nara-228) | 270日 |  228日 | 70％ |    638,400円 |
| [③](https://muratataturo.github.io/japan-law-as-code/#case/rejob-nara-178) | 270日 |  178日 | 60％ |    427,200円 |

### 申請から入金まで

[施行規則第82条の5と第83条](https://www.mhlw.go.jp/web/t_doc?dataId=75163000)は起点が違います。申請は原則、安定した職業に就いた日の翌日から1か月以内です。期間を過ぎても[時効の完成前に申請できる場合](https://www.mhlw.go.jp/content/001571595.pdf#page=1)があります。申請後に審査があり、支給が決まったときは決定日の翌日から7日以内に支給します。[兵庫労働局の入金の目安](https://jsite.mhlw.go.jp/hyogo-roudoukyoku/content/contents/002491990.pdf#page=4)は決定からおおむね1週間です。個々の決定日や着金日は予測しません。

![決定後の支給時期を表示した案内](screenshots/rejob-dates.png)

## どこまで検証したか

- [設例44件](../src/examples/reemployment.ts)のうち3件が公表例、41件が自作です。対象外の時期、起業などは個別確認に回します。入力不足、所定を超える残り日数、年齢区分に合わない日額なども別の結果にします。
- [128,650件の組合せ検査](../checks/reemployment.ts)と[22個のLean定理](../proofs/JapanLaw.lean)、[63,283行の計算照合](../proofs/Compare.lean)は数値条件の検証です。資料の読み方や個人の受給資格までを証明するものではありません。
- [意図的な変更](../scripts/mutations.ts)は23種類とも少なくとも1件の設例で検出しました。60歳の境界を61歳に変えると1件、日額に率を掛けて先に切り捨てると15件で差が出ます。
- [複合質問17件](../checks/compound-journeys.ts)は他の制度と組み合わせた開発用の例です。[画面テスト](../e2e/reemployment.spec.ts)にはスマホでの候補選択、金額の抑制、確認画面と保存用ログの照合があります。未知の質問の精度は別に測定します。
- 参考資料の再確認時に、中野区の国民健康保険のページで類似ページへのリンクの削除を確認しました。本文と計算条件は変えず、受信ファイルの記録を更新しました。

```sh
node --test test/reemployment.test.ts test/job-benefits.test.ts
npm run matrix
npm run prove
npm run mutations
npm run e2e -- e2e/reemployment.spec.ts
```
