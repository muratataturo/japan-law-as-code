# 日本の免許で海外へ行くとき

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で「国際免許はいつまで有効？」と聞くと、運転する場所を確認します。日本で発給されるものは「国外運転免許証」です。外国で発給された国際運転免許証で日本を運転する場合は、発給元や上陸日など別の条件があります。

| 運転する場所を選ぶ                                        | 申請と写真を一緒に聞く                                               | 免許の指定欄を確かめる                                           |
| --------------------------------------------------------- | -------------------------------------------------------------------- | ---------------------------------------------------------------- |
| ![日本から海外か、外国から日本か](screenshots/idp-go.png) | ![普通免許のみ、縦45mm横35mmを分けて表示](screenshots/idp-multi.png) | ![中型8t限定ならB、出国前の注意も表示](screenshots/idp-mark.png) |

## どの免許でどの欄に指定印が付くか

「中型8t限定だけで国際免許を申請できる？」で免許の状態を選んでください。旧普通免許に対応する中型8t限定と準中型5t限定は、いずれも指定区分の表で普通免許として扱います。二輪や牽引を持たなければBが目安です。国内の免許が残り1年未満でもその理由だけで申請対象から外れません。発給から1年以内でも国内免許が先に失効すれば効力を失います。[警察庁の対比表と注記](https://www.npa.go.jp/policies/application/license_renewal/japan.html)・[群馬県警察の注意点](https://www.police.pref.gunma.jp/692944.html)

「判定の詳細・ログを見る」から、判断に使った入力と、どの規定がどう結果に関係したかを読めます。「旧普通免許に対応する経過措置」では、[道路交通法施行規則](https://laws.e-gov.go.jp/law/335M50000002060/20260901_506M60000002067)の平成18年内閣府令第4号附則第15項または平成28年内閣府令第49号附則第16条第1項を開けます。

![中型8t限定の判定手順と経過措置](screenshots/idp-log.png)

- [申請と写真の例](https://muratataturo.github.io/japan-law-as-code/#results/compound/idp-apply-photo)では、普通免許のみと書かれたときに、追加の免許がないという候補を提示します。入力を確認、訂正してから判定します。
- [期間前更新・指定区分・写真を同時に確認する例](https://muratataturo.github.io/japan-law-as-code/#results/compound/idp-three)では、渡航前に国内免許を更新する条件を分けます。渡航先での運転可否、現地の車両区分、レンタカー会社の貸出条件は判定対象外です。
- [年収5,000万円の各税と国内免許の期限を一緒に聞く例](https://muratataturo.github.io/japan-law-as-code/#results/compound/idp-salary)では、税額に必要な所得や控除の条件を、国内免許の種類や効力と独立に確認します。

## 写真と発給後の手続

| 向きを聞き返す                                          | 縦横の取り違え                                         | 停止中に帰国する場合                                      |
| ------------------------------------------------------- | ------------------------------------------------------ | --------------------------------------------------------- |
| ![単位と確認している辺を表示](screenshots/idp-size.png) | ![縦35mm横45mmを規格と比較](screenshots/idp-wrong.png) | ![免許の停止から証書の提出まで](screenshots/idp-flow.png) |

写真は画像や氏名を送らずに、縦45mm・横35mmと撮影時期、写り方、裏面への記入を確認できます。「45×35mm」のように軸がないときは、縦と横がどちらなのかを聞きます。宗教上・医療上の理由などで条件を確認できない場合は個別に確認します。[神奈川県警察の写真の要件](https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83008.html)

[渡航中に免許が停止した例](https://muratataturo.github.io/japan-law-as-code/#results/compound/idp-stop)では、停止中に帰国したら速やかに「提出」します。満了や失効による「返納」、提出者からの停止期間満了後の「返還請求」と区別します。手続の時期は、満了や失効などの事由が発生した場所で変わります。[道路交通法第107条の7〜第107条の10](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)

持ち物・窓口・手数料・代理申請は地域や条件が関わります。[警視庁の本人申請](https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai01.html)と[代理申請](https://www.keishicho.metro.tokyo.lg.jp/menkyo/menkyo/kokugai/kokugai02.html)は東京都の案内です。最新の取扱いは申請先で確認してください。

## 検証

[本人申請・発給後・写真の決定手順](../src/rules/international.ts)に[55事例](../src/examples/international.ts)を用意しました。行政の表や説明を当てはめた10件と作成した設例45件です。実際の発給実績を表す数字ではありません。

- [生成検査](../checks/international.ts)は合計251,483件。写真は縦横1〜500mmを全探索します。実装に30種類の誤りを入れたときに差を検出します。
- [Lean](../proofs/JapanLaw.lean)の23定理と1,451行の比較で、指定区分の組み合わせ、停止・失効時の手続、写真の必要条件を検査します。条文の読み方や外国での適用までは証明しません。
- 複合24問とその表記違いを含む131通り、計164項目の入力候補の有無を開発用の期待値と照合します。既に開示した質問は未知質問の精度評価に再利用しません。

```sh
node --test test/international.test.ts test/provision-index.test.ts
npm run matrix
npm run mutations
npm run prove
npm run e2e -- e2e/international.spec.ts
```
