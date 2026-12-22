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

## 税目や副業の区分が分からないとき

相談の入口で、分かっている範囲だけ入力できます。氏名、納税通知の番号、口座情報は不要です。

| 質問例 | 選択肢と回答 | ここでは確定できないこと |
| --- | --- | --- |
| 納付書が届きました | 税目が分からなければ[横浜市の納付書の例](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/shizeikanren/shizei-yoshiki-yoko.files/0017_20251001.pdf)と[大阪市の通知書の例](https://www.city.osaka.lg.jp/zaisei/cmsfiles/contents/0000394/394590/mikata.pdf)で、発行元・税目・年度・期別・納期限を確認 | 書類が本物か、金額や支払いの要否が正しいか |
| 給与から住民税を天引きされていますが、自宅にも納付書が届きました | 勤務先と自宅に届いた通知の対象を比べ、発行元へ確認する項目を表示 | 二重払いかどうか。給与以外の所得や変更通知の有無を確認 |
| 副業分の住民税を自分で払える？ | 「給与」「給与・公的年金以外」「区分が不明」から選び直す。[横浜市の給与が複数ある場合の取扱い](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/y-shizei/kojin-shiminzei-kenminzei/kojin-shiminzei-shosai/choushuhouhou.html)と所得区分の確認方法を表示 | 所得の区分や自治体の取扱い。契約名だけでは判断できない |
| 副業の収入は20万円未満。申告は必要？ | [給与所得者の申告](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1900.htm)と[住民税の申告](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/faq/answer2.html)を分けて説明。収入と所得、医療費控除などで確定申告する場合を区別 | 個別の要否。給与の支払先の数や源泉徴収、ほかの所得などで変わる |
| 給与年収5000万円の税金それぞれ、住民税の払い方も教えて | 納め方を読んだあと、年収を引き継いで給与の条件に進む | 税額は例の条件での試算。払い方の一般案内と計算した内訳は別に記録 |
| 所得税と住民税の違いは？ | 同じ給与に対する年分と年度を比較。2025年中の給与に対して所得税は2025年分、[個人住民税](https://www.city.osaka.lg.jp/zaisei/page/0000370518.html)は2026年度。通常の給与天引きでは2026年6月〜2027年5月 | 転職や退職、徴収方法の変更、控除や上乗せの有無 |

「案内と根拠を保存」で、表示した説明・前提・参照位置・資料をJSONに記録し、「履歴」で照合できます。副業の区分は端末上で選び直せます。記録には3通りの説明をすべて入れ、どれを選んだかや入力文は残しません。税目の見方のように書類例だけを根拠にする場合、条文欄は空です。

### 既知の設問での再検査

第6回で使った塩尻市の設問111件を、改善後にもう一度確認しました。従来の案内対象45件で、選択した判定と案内のIDが過不足なく一致しました。残る66件で、採点対象の判定や案内が追加されたものは0件です。未対応の66件の内容に回答できたという意味ではありません。「案内が適切か」「条件を満たすか」「法解釈が正しいか」はIDの照合だけでは確かめられません。初見の成績は[当初の記録](external-sixth-results.md)に残しています。

[再検査の準備](external-sixth-sample.md#原本からの照合)をした後、次の手順で現行版との差を確認できます。先頭のコマンドで `groups.tax` と `all` を確認します。継続的な変更により再検査の値は変わることがあります。

```sh
npm run -s external:sixth:practice -- --details
node --test test/resident-context.test.ts test/guides.test.ts test/case-questions.test.ts
npm run e2e -- e2e/resident-context.spec.ts
```
