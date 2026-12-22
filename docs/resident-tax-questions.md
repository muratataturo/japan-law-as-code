# 住民税の質問に対する案内と試算

[相談画面](https://muratataturo.github.io/japan-law-as-code/#ask)では、所轄や課税年度を知りたいときに給与の入力は要りません。何を尋ねればよいか迷ったら「住民税について教えて」と入力し、目的を選んでください。

|聞き方|確かめること|
|---|---|
|転居したのに前の市から住民税の通知が届いた|対象年度の1月1日の住所と課税先|
|住民税で給与はいくらから課税される？|給与だけの場合の非課税基準と、所得税との違い。金額は対象の年と自治体を明示した例|
|住民税の申告書をどこで入手する？|様式を探す先。申告期限や提出先を聞く場合とは区別|
|住民税の特別徴収とは？|給与、公的年金、自分で払う方法から選択|
|源泉徴収票を紛失した|給与、退職金、公的年金から選択。交付元を決めつけない|
|個人住民税の普通徴収はいつ払う？|地方税法の原則、条例による違いと自治体の例|
|年収5000万円の税金は？住民税の申告期限も知りたい|給与の条件と手続案内を同じ相談に表示|
|年収5000万円の税金は？別件で、住民税の申告期限を教えて|相談を分け、年収を別件の事実に使わず各件に戻れる|

## 例の前提

2026年分の給与のみを得た国内居住の成人を想定します。扶養親族等がなく、障害者などに当たらない場合の2027年度の個人住民税は、[横浜市の例](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/y-shizei/kojin-shiminzei-kenminzei/R8kaiseisitsumon.html)で年収119万円以下なら非課税です。所得税は[給与所得控除74万円](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1410.htm)と[基礎控除104万円](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1199.htm)により、同じ例で年収178万円以下なら課税所得が残りません。いずれもこの金額を超えた人に必ず課税されるという意味ではありません。給与試算で使う地域の例は東京都台東区です。条件が合わない場合は地域の税額を保留できます。

普通徴収の納期は[地方税法320条](https://muratataturo.github.io/japan-law-as-code/#laws/text/localTax/320/1)の月と条例の違いに注意します。[広島市の例](https://www.city.hiroshima.lg.jp/faq/zei/1002291/1028115/1028117/1003138.html)は最後の期が12月です。支払日や証明の様式、窓口の名称を全国共通の値としていません。

## 検証する

[案内の実装](../src/consult/resident-guides.ts)で各回答から条文と資料をたどれます。資料は[取得時の記録](../data/guide-links.lock.json)にURLと指紋を保存しています。相談画面の「案内と根拠を保存」から、個人の質問本文を含まない記録を書き出せます。「履歴でJSONを照合」では同じ案内、条文、出典の再現を確認できます。出典が事案に合っているかは個別に確認してください。

```sh
node --test test/resident-tax-questions.test.ts test/resident-guides.test.ts test/guides.test.ts
npm run build
npm run e2e -- e2e/resident-guides.spec.ts e2e/guides.spec.ts e2e/salary.spec.ts
```

[第4回の初見結果](external-fourth-results.md)を見てから追加した案内です。市民税など64問のうち、元の案内だけを期待値と比較できるのは4問です。追加した案内の表示件数は、回答の正しさを独立に確かめた件数とは区別しています。
