# 放置違反金はいくら？　ほかの質問も一緒に聞く

[Ask を開く](https://muratataturo.github.io/japan-law-as-code/#ask) · [書類と宛先の見分け方](street.md) · [計算規則](../src/rules/parking.ts) · [55件の入力と期待値](../src/examples/parking.ts) · [e-Gov 別表第一を読む](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.17_3.1)

> 年収5000万円の所得税と住民税、普通車の放置違反金はいくら？反則金も払うと返金される条件は？

税の試算には給与年収の候補、放置違反金には車種の候補を表示します。返金の条件を確かめるときは車両の使用者と運転者の手続を別々に質問します。同じ違反の反則金と放置違反金を足したり、税額と合算したりしません。年収からの試算の対象年・地域・所得控除は[給与の説明](../README.md#給与の税金と申告を一緒に確認する)で確認できます。

<img src="screenshots/parking-combined.png" width="830" alt="年収と税金の内訳、放置違反金の金額、返還・還付の3項目が並び、聞き取った前提が別々に表示される">

入力や前提の置き方を[年収5,000万円・放置違反金・返還の相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/levy-many)で追えます。[日付・金額・返還・使用制限を順に確認する相談](https://muratataturo.github.io/japan-law-as-code/#results/compound/levy-four)と、[うるう年の例](https://muratataturo.github.io/japan-law-as-code/#results/compound/levy-day-back)も用意しました。

## 手元にあるのはどの書類か

「駐禁はいくら？」という質問だけなら、まず書類を尋ねます。放置違反金の仮納付書や納付命令書なら、通知された違反の区分を確認します。表題の確認には車両番号や氏名は不要です。運転者への反則金をこの計算に入れません。[神奈川県警の手続の図解](https://www.police.pref.kanagawa.jp/kotsu/ihochusha/mesf2022.html)も参照してください。

| 例 | この条件での回答 | 確認できないこと |
| --- | --- | --- |
| [普通車・一般の駐車禁止場所等](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkamount-parking-car) | 1件15,000円。一般の駐停車禁止場所等なら18,000円 | 違反の成立、実際の請求や延滞金 |
| [標章の取付日が2026年12月2日](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkday-year) | 翌日が1日目。暦の上での30日目は2027年1月1日 | 休日調整後の扱い、納付・弁明・出頭の期限 |
| [過去の対象納付命令が3回、使用制限の前歴なし、普通車](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkuse-example) | 回数基準に達し、期間の法定上限は2か月 | 実際に使用制限を命じられるか、命令の期間 |
| [同じ違反で使用者が放置違反金を既納、運転者の反則金の納付も確認](https://muratataturo.github.io/japan-law-as-code/#logs/public/parkcredit-fine) | 納付命令の取消しと既納分の還付の対象 | 個々の入金・手続の進捗、振込日 |

<img src="screenshots/parking-days.png" width="185" alt="年末をまたいで1月1日が30日目となる例"> <img src="screenshots/parking-table.png" width="185" alt="別表第一の金額を比較。普通車15,000円が枠付きで強調される"> <img src="screenshots/parking-count.png" width="185" alt="前歴なしと回答した後に、今回を除く納付命令を0回から4回で選ぶ"> <img src="screenshots/parking-refund.png" width="185" alt="取消しと還付の条件を満たした例の判定と根拠">

## 金額の原文と判定を照合する

[道路交通法施行令17条の3と別表第一](https://laws.e-gov.go.jp/law/335CO0000000270/20260901_506CO0000000248)の5区分と3車種を収録しました。結果の下で比較表を開くと、判定に使ったセルに枠が付きます。他の列を選んでも、入力は変更されません。表の下に違反区分の原文、金額の漢数字、用語の定義、整形した別表の SHA-256 があります。

- 車種の区分は別表の備考によります。例えば準中型自動車は大型車、小型特殊自動車は原付車に含まれます。単に「駐車禁止」と書いた場合は、一般か高齢運転者等専用場所等の区分かを選びます。時間制限駐車区間でも駐車方法等で区分が変わります。
- [警視庁の反則金一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)と[大阪府警の説明](https://www.police.pref.osaka.lg.jp/kotsu/tyusya/ihankin/6042.html)で対応する額を確認しました。一般と専用の差額は[警視庁の専用駐車区間制度](https://www.keishicho.metro.tokyo.lg.jp/kotsu/hairyo/korei_chusha.html)も参照しました。比較表の短い見出しは検索用に編集したものです。
- 版と原文は[別表の記録](../data/parking-table.json)にあります。`npm run parking:verify` で同じ版を e-Gov から再取得して照合できます。`node scripts/parking-table.ts` はローカルの見出し、構造、漢数字の円換算、指紋を点検します。別表を第17条の3の本文に混ぜず、根拠ログの `relatedTable` に保存します。

## 標章の日・回数・納付段階を分ける

- [道路交通法51条の4第4項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.4)の例外期間を暦で示します。[大阪府警の説明](https://www.police.pref.osaka.lg.jp/kotsu/tyusya/ihankin/6043.html)どおり、同じ違反での反則金の納付、公訴提起、家裁の審判に付されることが対象です。標章の取付日を確認できた場合に限り、現行規定を仮定して2024年1月1日〜2199年11月30日の例を計算します。この例から過去・将来の法改正の適用や休日の扱いは確定できません。納付・弁明は各書類の期限を確認してください。
- [同法75条の2第2項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.75_2.2)と[同施行令26条の8](https://muratataturo.github.io/japan-law-as-code/#laws/article/trafficOrder.26_8.1)を使います。今回の標章の日より前6か月以内、同じ使用者・車両について既に受けた命令を数えます。今回分と取消分を除きます。既に対象の使用制限を終えた場合は、その制限命令の前に付いた標章の分も除きます。前歴は前1年以内に同じ使用の本拠で受けた対象の使用制限命令の回数です。対象に含める命令が不明な場合は判定を保留します。[神奈川県警の違反4の例と表1・表2](https://www.police.pref.kanagawa.jp/kotsu/ihochusha/mesf2026.html)も照合しています。
- [同法51条の4第12項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.12)の仮納付後に命令しない場合の返還と、[第16項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.16)・[第17項](https://muratataturo.github.io/japan-law-as-code/#laws/article/traffic.51_4.17)の命令取消し・還付を区別します。未納なら命令が取り消されても返す金額はありません。出頭しただけ、あるいは仮納付しただけでは結果を決めません。[警視庁の重複納付の案内](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/hansoku.html)に確認先があります。

## 再現手順

| 検査 | 何を比較するか |
| --- | --- |
| [入力と正解の列挙](../checks/parking.ts) | 金額46件、暦日64,296件、回数基準90,060件、返還・還付28件。合計154,430件。別に共通の異常入力検査を実施 |
| [Leanの11定理](../proofs/JapanLaw.lean)と[TypeScript照合](../scripts/proofs.ts) | 金額の順序・差額、日付の範囲、回数の境界、返還条件の分岐。金額15、日付2,922、回数180、返還16の計3,133行 |
| [分類・入力・ログ](../test/parking.test.ts) | 対象40問と近い別の質問56問を各3表記。取消し、日付の役割、引き継ぎ、根拠の差し替えを含む |
| [ブラウザテスト](../e2e/parking.spec.ts) | 書類の補足、表の金額、前歴による聞き返し、出頭だけの保留、年収を含む3テーマ。加えて[15通りの複合相談](../checks/compound-journeys.ts)を毎回再生 |

この検査は公開資料を参照して組んだ開発例です。判定に必要な事実が正しいか、現実の事件がすべてこのモデルで処理できるか、初めて受け付ける自由文をどの割合で理解できるかは、この成功数からは分かりません。未知の質問に対する成績は[外部の質問を使った検査](eighth-results.md)で分けて報告します。
