# 勤務先が保険に入れてくれないとき

[Ask を開く](https://muratataturo.github.io/japan-law-as-code/#ask) · [質問の分け方](../src/router/enrollment.ts) · [回答と根拠](../src/consult/enrollment-guides.ts) · [ブラウザでの確認](../e2e/enrollment.spec.ts)

> 勤務先が保険に入れてくれません

保険の種類が分からない場合は、どの記録を調べるかを尋ねます。会社名、保険の番号、個人名は入力不要です。選択した後も「前提を選び直す」から別の窓口に切り替えられます。

<img src="screenshots/enrollment-choice.png" width="224" alt="勤務先の保険について3種類から選ぶ"> <img src="screenshots/enrollment-employee.png" width="224" alt="健康保険・厚生年金の本人の確認先と調査の範囲"> <img src="screenshots/enrollment-job.png" width="224" alt="雇用保険の届出照会と資格の確認請求">

## 調べたいことから窓口を選ぶ

| 質問の例 | 最初の手掛かり | 根拠 |
| --- | --- | --- |
| 退職後に自分の厚生年金の加入記録が抜けていると気づいた | 契約書・給与明細・出勤状況・退職日の資料を用意し、年金事務所へ。組合健保の資格についてはその組合へ | [日本年金機構の資格確認の説明](https://www.nenkin.go.jp/service/kounen/tekiyo/hihokensha2/20120524.html)、健康保険法39・48・51条、厚生年金保険法18・27・31条、同施行規則12条 |
| 雇用保険に入っているか電話で分かる？ | 被保険者証や確認通知書がない、会社に聞けないときは、確認照会票と本人・住所確認書類などを用意。来所か郵送で照会 | [厚生労働省の照会手続](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000147331.html)、[千葉労働局の案内](https://jsite.mhlw.go.jp/chiba-roudoukyoku/hourei_seido_tetsuzuki/koyou_hoken/hourei_seido/koyou.html)、雇用保険法7〜9条、同施行規則8条 |
| 就職先の会社は適用事業所？ | 事業所名・所在地・法人番号から調べます。個人の被保険者記録は検索できません | [日本年金機構の事業所検索](https://www.nenkin.go.jp/service/kounen/jigyosho/jigyoshokensaku.html)、[加入に関する相談](https://www.nenkin.go.jp/service/kounen/info/torikumi/20150120.html)、厚生年金保険法施行規則129条、健康保険法施行規則159条の11 |

**いつでも請求できることと、どこまで調べるかは別です。** 日本年金機構は、年金事務所が氏名を勤務先に示して調べること、調査は受付日から原則2年さかのぼる範囲であることを案内しています。資格が確認されれば過去の本人負担分も生じます。2年で請求できなくなるとは表示しません。

**ハローワークの照会と確認請求は手続が違います。** 届出の照会は原則、事業所か本人の住所を管轄する窓口へ。電話での回答はありません。一方、雇用保険法8条による資格確認の請求は原則、事業所所在地を管轄する窓口に対し文書または口頭で行います。個別の適用や遡及期間は判定しません。

## 一緒に質問する

> 会社が雇用保険に加入してくれないが、どうすればよいか。

手続を案内し、加入条件を確認するために働き方、週の所定時間、継続雇用の見込みを尋ねます。「雇用保険の加入記録を調べたい」だけのときには、給付や加入条件を計算しません。

<img src="screenshots/enrollment-three.png" width="188" alt="会社の登録・本人の記録・雇用保険を別々に開く"> <img src="screenshots/enrollment-condition.png" width="558" alt="届出の案内と加入条件の確認">

> 会社が保険に入れてくれない。年収5000万のそれぞれの税金も教えて。

この2問は別々に切り替えられます。年収は給与の試算だけに使います。これに対し「年収5000万の税金への影響を教えて」と続けるときは、元の状況を保ち、保険の記録と控除を一緒に確認します。加入記録だけでは控除額を特定できないため、控除0円の例を提案しません。[国税庁の社会保険料控除の説明](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1130.htm)と所得税法74条を参照します。保険料の額や未加入のままだった場合との差額は自動計算しません。

<img src="screenshots/enrollment-income.png" width="725" alt="給与年収だけを引き継ぎ、社会保険料控除の実額を確認">

## 記録を検査する

「根拠を読む・保存する」から「案内と根拠を保存」を押すと、表示した要点・限界、条項、参照資料の記録を保存します。元の相談文は案内のJSONに入りません。「履歴でJSONを照合」でファイルを読み込むと、収録版と対応するかを確かめられます。窓口への照会や申請は行いません。

- [入力テスト](../test/enrollment.test.ts)で単独50問・複合16問・隣接48問を3通りの表記で確認します。制度未指定6問で各3通りの分岐も調べます。言い換えや空白を変えた分を独立した実例の件数に含めません。
- [画面テスト](../e2e/enrollment.spec.ts)で、選び直し、給与と保険の切り替え、控除を勝手に補わないこと、記録を再照合できることを確認します。
- [第8回の既知の問題](eighth-results.md)で再検査したところ、対象108問中、論点と案内の完全一致90問、入力条件を含めて87問。対象外285問で計算開始は1問、案内などを返したものは90問です。追加前と比べ、雇用保険の条件に手続の案内も添えた1問が不一致になりました。旧ラベルは維持します。保険加入の案内を増やしたため、対象外として扱っていた質問もあります。これらは未見の性能には数えません。
- 労災の証明が会社から得られない場合、[厚生労働省の説明](https://www.mhlw.go.jp/stf/seisakunitsuite/bunya/0000154453.html)に沿って案内します。「もらえないかも」では事実として採用しません。会社に規定がないことを理由に育児休業を断られた場合の案内には[茨城労働局](https://jsite.mhlw.go.jp/ibaraki-roudoukyoku/yokuaru_goshitsumon/shurouchu/worker_b/qa_wkaigo.html)も追加しました。

```sh
node --test test/enrollment.test.ts test/subject-details.test.ts test/guides.test.ts
npm run e2e -- e2e/enrollment.spec.ts
```
