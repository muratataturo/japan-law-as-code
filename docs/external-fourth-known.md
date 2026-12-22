# 第4回　修正に使った質問での再検査

[比較画面](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fourth-known) ／ [初見の結果](external-fourth-results.md) ／ [検査計画](external-fourth.md) ／ [全件の応答](../checks/external/fourth-known.jsonl) ／ [出典と集計](../checks/external/fourth-known-report.json)

初見評価の対象版 [d7cc0f9](https://github.com/muratataturo/japan-law-as-code/tree/d7cc0f99850a6f68eb73f167eed47d18498accf1) と、住民税・自転車・労働の修正を含む [e245a5d](https://github.com/muratataturo/japan-law-as-code/tree/e245a5de004a405553bf4b8ab24c34d4aa7b4f12) を同じ設問で比較しました。設問を見て実装修正した後の回帰試験です。初見での正答率に加えません。

## 公式FAQの135問

|確認したこと|初見|再検査|
|---|---:|---:|
|必要な判定を過不足なく開始|3/5|5/5|
|判定を求めていないのに開始|25/130|0/130|
|開始した問のうち判定が一致|3/28|5/5|
|期待した案内を表示|6/12|12/12|
|表示した案内のうち事前の期待にあるもの|6/10|12/54|
|判定または案内を期待した問で両方が一致|5/13|13/13|
|直接の判定・案内・条文の表示なし|101/135|80/135|

判定を必要とする5問は、労働3問と自転車の歩道通行2問です。自治体の住民税の質問で24件、歩道での駐輪について1件、誤って始めていた判定を止めました。解決できた相談の割合は測っていません。初見時の期待値は開発担当のAIが決めたもので、法律専門家による独立した再評価はまだありません。

- [勤務時間](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fourth-known/labour/labour-9)と[夜間の割増](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fourth-known/labour/labour-25)の取りこぼしを修正しました。事前に採点対象とした入力は1件で、深夜分に着目した質問の入力候補が一致しました。
- 初見後に実装した35種類の案内のうち、主集計で表示したのは42件です。市民税など39件、自転車3件です。この42件の内容は未採点で、事前の期待にある案内の数を増やしていません。資料の指紋は取得した内容の同一性を確認するものです。法的な正しさを保証しません。
- 直接の表示がない80問のうち、選択式の聞き返しが3問、判定・案内・候補・聞き返しがなかったのが77問です。市民税などで20問、労働で11問、警察で46問が後者です。対象外の質問も含みます。交通安全の14問に限ると、直接の表示は6問です。
- [通行方向の理由](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fourth-known/police/police-31)には自転車に限定した聞き返しが出ました。これは質問とのずれです。聞き返しを返しただけで正解と数えません。

## 参考群

クイズ8問では判定が必要な3問が一致し、残り5問の誤開始は0件です。判定と案内を両方合わせた一致は2/5から5/5になり、追加案内3件は未採点です。

元の設問を別件として接続した合成7組では、順序も含む判定が2件とも必要な群で2/2、対象外を含む群で5/5です。案内まで含めると2/2、4/5です。[自転車と通勤手当](https://muratataturo.github.io/japan-law-as-code/#results/unknown/fourth-known/mixed/mixed-cycle-1-city-8)では新たな案内が表示され、期待と差が出ました。この7組は独立な新規質問として扱いません。

## 再現方法

[初見の出典の取得手順](external-fourth-results.md)を実行した後、履歴を含むリポジトリで実行できます。

```sh
npm run external:fourth:known
node --test test/external-fourth-known.test.ts test/external-results-fourth.test.ts
```

[初見の記録](https://github.com/muratataturo/japan-law-as-code/tree/f7fa9776201a704ab573ff95bf3b738218b1ffc4)と検査コード・ラベル・入力順を照合し、初見で保存した結果を1問ずつ再現してから修正後を実行します。取得先の内容が変わると検査は停止します。保存済みの採点と分母だけなら出典をダウンロードせずに上の単体テストを実行できます。質問原文、選択後に実行する文面、自由回答は収録しません。

|対象|SHA-256|
|---|---|
|初見の観測ログ|`053976f8cf43e6d40ea19310c99d943f44d180d2732b9a52b9cd36023cee54c1`|
|今回の観測ログ|`c7feb7d3cf38e3b7b813ba8470baeead7795d5abfc96e591b69efdb213d86b90`|
