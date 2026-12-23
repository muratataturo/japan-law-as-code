# 免許更新の講習をいつ、どこで、いくらで受けるか

[質問を入力する](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[3つの質問を試す](https://muratataturo.github.io/japan-law-as-code/#results/compound/course-price)　·　[警察庁の案内の12ページ](https://www.npa.go.jp/bureau/traffic/FAQ20250301.pdf#page=12)

基準日は2026年12月18日。国内の通常の運転免許更新を扱います。免許更新そのものをオンラインで終える機能はありません。受講の完了と、窓口の手続による免許の更新は別に確認します。顔写真、氏名、個人番号、暗証番号はこの相談に入力しないでください。

## 質問の例

| 質問 | 画面での確認 |
| --- | --- |
| オンライン講習の時期は？ | 講習の種類を確認。「運転免許の更新」を選ぶと、原則の更新期間と利用時間、停止中・メンテナンス中の制限、窓口の注意を表示 |
| 東京で免許更新です。オンラインで受けられる？いくらで何分？ | 受講の条件、更新と講習の手数料、講習時間を分け、同じ人・更新なら通知の講習区分を引き継げる |
| [一般運転者講習で2枚持ち。料金を比較したい](https://muratataturo.github.io/japan-law-as-code/#case/lessonfee-compare) | 東京の通常更新で更新料2,950円、会場は講習料800円で計3,750円、オンラインは講習料200円で計3,150円。差額は600円。利用の可否は別に確認 |
| [講習中に接続が切れた](https://muratataturo.github.io/japan-law-as-code/#case/lessonafter-paused) | まだ完了していない。期間内に中断履歴から再開。視聴しただけで本人の完了を確定しない |
| [講習を終えた後に県外へ転居した](https://muratataturo.github.io/japan-law-as-code/#case/lessonafter-moved) | 本人の受講完了と結果の確認が前提。転居だけで再受講は不要。住所変更の届出は別途確認 |
| [免許更新の通常講習を省略できる？](https://muratataturo.github.io/japan-law-as-code/#case/lessonskip-senior) | 受講した講習・教育の法定の種類を確認。高齢者講習と特定任意講習等で6か月を数える基準日を変える |

## 条文と警察の案内を区別する

- [道路交通法101条の3、施行令37条の6の適用手順](../src/rules/lecture.ts)で通常の更新時講習の原則と受講歴による免除を分けます。法108条の2第1項12号の講習は通常の更新期間の満了日、施行令37条の6第1項2号・3号の講習や教育は更新申請日を基準に、前6か月以内かを確認します。180日で置き換えません。期間前更新の特例は扱いません。
- 施行規則38条11項の通常の講習時間は優良30分、一般60分、違反・初回120分。免許の色で決めず更新通知の区分を使います。受付・適性検査・交付を含む時間は計算しません。
- [運転免許に係る講習等に関する規則5条3項](../data/articles/lectureLaw.jsonl)の確認事項は受講者本人、受講状況、知識の習得状況です。[警察庁](https://www.npa.go.jp/bureau/traffic/FAQ20250301.pdf#page=12)、[神奈川県警察](https://www.police.pref.kanagawa.jp/tetsuzuki/menkyo/mes83022.html)、[和歌山県警察](https://www.police.pref.wakayama.lg.jp/02_koutsu/driverslicense/maina_online/)、[警視庁](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshu/koshu/online.html)の利用案内を参照し、優良・一般、更新時期、窓口での手続と免許の停止の有無、マイナ免許証と事前連携、利用者証明用の電子証明書を順番に確認します。連携済みで署名用だけが失効した場合の例は[ここ](https://muratataturo.github.io/japan-law-as-code/#case/lessonready-signature)です。システム障害の有無や機器の動作、申請先の個別事情は確認できません。
- 道路交通法112条と施行令43条の規定を参照し、具体額は[警視庁の手数料表](https://www.keishicho.metro.tokyo.lg.jp/menkyo/oshirase/fee.html)から取得しました。経由更新、保有形態だけの変更、講習免除、高齢者講習、再交付、東京都以外は金額を保留します。支払時期・受講結果・個人情報の説明は[警視庁の質問と回答2ページ](https://www.keishicho.metro.tokyo.lg.jp/menkyo/koshu/koshu/online.files/qa.pdf#page=2)も示します。

## 再現と限界

- [5ルール](../src/rules/lecture.ts)、[13の案内](../src/consult/lecture-guides.ts)、[64件の公開例](../src/examples/lecture.ts)。公開例は公表された数値の具体例2件、資料から組み立てた例22件、自作40件です。組み合わせの計算や情報不足・矛盾の例には、実際の相談者の個人情報を使っていません。
- [Leanで15定理](../proofs/manifest.json)を追加しました。[比較用の出力](../proofs/Compare.lean)は準備576、時間6、完了15、免除45、料金360の計1,002行。入力を全て与えた場合について、[TypeScriptで判定・保留と各出力値の有無](../scripts/proofs.ts)を照合しました。法令解釈や通知の内容が正しいことの証明は含みません。
- 地域の検査を意図的に緩めたところ、最初は他地域の例のうち後続の入力がないものだけでは誤りを検出できませんでした。表示する項目と計算の分岐で同じ判定を使い、[地域が対象外・不明でほかの条件がそろった96通り](../test/lecture.test.ts)でも出力が空になることを調べます。無効な入力を非表示にしても受理されないこと、空欄を補って判定しないことも検査します。
- [複合質問の20文](../checks/compound.ts)は料額・対象・所要時間などが一度に質問された場合を扱います。[実画面](../e2e/lecture.spec.ts)では320pxの幅、同じ区分の引き継ぎ、講習の聞き返し、受講後の案内、出典のリンク、保存した内訳を確認します。
- [第8回の初回採点](eighth-results.md)の後で追加した機能です。開発に使った質問を初見の成績に数え直しません。基準版 [0471aa3](https://github.com/muratataturo/japan-law-as-code/tree/0471aa38cbd0e33919c782de42306f02a4a492fd) の2,359件の元の入力を[今回の実装](https://github.com/muratataturo/japan-law-as-code/tree/484511d64a28ae5cef5b35eba1e99029ccaf3318)で計算しました。判定・数値・文言・適用範囲・基準日・引用箇所の変化はありません。質問の振り分けを含む照合は別に行います。

```sh
node --test test/lecture.test.ts test/guides.test.ts test/compound-journeys.test.ts
npm run prove
npm run mutations
```
