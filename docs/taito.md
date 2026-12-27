# 台東区の国民健康保険料を確かめる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)に「台東区の2026年度の国保料。単身45歳、2025年の給与収入5000万円ならいくら？」と入力します。住所、氏名、保険証の番号は入力しないでください。

試算には2つの入口があります。

- [収入や所得から試算する](https://muratataturo.github.io/japan-law-as-code/#rule/taitofee)と、世帯の年額、4区分の内訳、通常の10回で納める場合の各回の額を確認できます。
- 通知書が手元にある場合は[4区分の年額を入力](https://muratataturo.github.io/japan-law-as-code/#rule/taitopay)して各回の額を確認できます。世帯の年額の合計だけでは、区分ごとの端数は復元できません。

[台東区の試算の前提](https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/hokenryoushisan.html)に合わせ、**2026年4月～2027年3月の国保料には、2025年1～12月の収入・所得**を使います。給与年収や勤務先の住所だけで台東区の国保加入を仮定しません。[対象月・資格の変更・通知後の精算](billing.md)も別に確認できます。

## 税金と同時に聞く

[年収5,000万円の税金と国保料を確認する例](https://muratataturo.github.io/japan-law-as-code/#results/compound/taito-tax)では、2026年の税金を計算する欄にだけ年収が入ります。国保の欄では前年の収入を尋ねます。[前年600万円、今年5,000万円](https://muratataturo.github.io/japan-law-as-code/#results/compound/taito-rise)のように両年が明示されていれば別々に扱います。国保の年額をそのまま2026年中に支払った社会保険料として税金から引くこともありません。

| 年を分けて確認 | 45歳、前年5,000万円 | 未就学児のいる例 |
| --- | --- | --- |
| ![給与年収の候補を年別に分けた画面](screenshots/taito-years.png) | ![単身で4区分とも上限の内訳](screenshots/taito-max.png) | ![世帯の所得による軽減、未就学児の軽減](screenshots/taito-kids.png) |

[給与だけで調整控除がない45歳の単身例](https://muratataturo.github.io/japan-law-as-code/#case/taitofee-max)は4区分とも上限に達し年額113万円です。年度を通して[40歳未満の単身例](https://muratataturo.github.io/japan-law-as-code/#case/taitofee-younger)では介護分がなく96万円です。65歳以上の介護保険料は別に確認します。これらは台東区の特定の前提で、会社の健康保険料や他の市区町村の料率とは異なります。

## 公表例と照合する

[台東区が示す3人世帯](https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605104825870.html)は、世帯主42歳の給与収入423万円、もう1人38歳の給与収入250万円と収入のない12歳の子です。[事例を開く](https://muratataturo.github.io/japan-law-as-code/#case/taitofee-model)と、各行を開いて基礎控除、所得割と均等割、上限による調整をたどれます。

![3人世帯の条件と結果、根拠条文と計算の流れ](screenshots/taito-large.png)

[国税庁の給与所得の計算表（令和7年分、11ページ）](https://www.nta.go.jp/taxes/shiraberu/shinkoku/tebiki/2025/pdf/001.pdf#page=11)から、給与所得は2,942,400円と1,670,000円。2人それぞれから43万円を控除した後の合計は3,752,400円です。介護分には世帯主の2,512,400円だけを使います。[台東区の図4](https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605104825870.images/R8.4.png)と[図5](https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605104825870.images/R8.5.png)で比較できます。

| 区分 | 所得割 | 均等割 | 年額 |
| --- | ---: | ---: | ---: |
| 医療 | 281,805円 | 47,600円 × 3 | 424,605円 |
| 後期高齢者支援金 | 105,067円 | 17,600円 × 3 | 157,867円 |
| 介護納付金 | 61,051円 | 17,800円 × 1 | 78,851円 |
| 子ども・子育て支援金 | 10,131円 | 1,873円 × 2 | 13,877円 |
| 合計 | | | **675,200円** |

[区の料率・限度額](https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605100724591.html)を基に、各区分の所得割を世帯で計算して1円未満を切り捨てる前提です。公表例との一致だけでは、すべての端数処理を確定できません。各回の額は[区条例](https://www1.g-reiki.net/taito/reiki_honbun/g107RG00000561.html)18条の2による追加試算です。6月から翌年3月までの普通徴収で変更がないとき、区分ごとに端数を初回へまとめ、この例では67,700円と67,500円 × 9回になります。実際の支払額や納期限は最新の通知書を確認してください。

| 入力候補を修正 | 4区分の内訳 | 所得割と均等割 |
| --- | --- | --- |
| ![7つの仮入力と確認する条件](screenshots/taito-pick.png) | ![保険料と各回の金額](screenshots/taito-model.png) | ![医療分の計算を展開](screenshots/taito-share.png) |

## 計算を止める条件

台東区の国保に世帯全員が通年加入し、必要な所得申告が済み、世帯構成と年齢区分に変化がない前提です。大人は1～2人、子は前年所得が0円かつ給与収入55万円以下の範囲を扱います。子ども・子育て支援金分は子のいない世帯にもあります。[低所得世帯の均等割軽減・未就学児の軽減](https://www.city.taito.lg.jp/kurashi/zeikin/kokuminkenkohoken/hokenryou/20130605110058881.html)を分けます。

期間が変わる場合、国保に加入しない世帯主がいる場合、年金や各種特例を含む場合は、事情に応じた確認が必要です。給与収入850万円超で子のいる場合は、調整の有無を確認した後の所得を使います。一般の年額計算は、非自発的失業や産前産後の軽減を織り込みません。

印刷すると、年額を計算した例は2ページになります。1ページ目は年額・内訳と入力条件、2ページ目は計算の流れ・根拠・照合用のハッシュです。用紙が混ざったら、両方のページにあるログ番号で照合してください。これはこのシステムでの記録の目印です。自治体の通知番号とは関係ありません。

[A4の1枚目で年額と入力を確認する](screenshots/taito-print1.png) ／ [2枚目で計算過程と根拠をたどる](screenshots/taito-print2.png)

「判定の詳細・ログを見る」から根拠、適用した条件と金額、判定の記録を確認できます。記録に質問の原文は入りませんが、入力した金額や世帯の情報は含まれるため、共有時には内容を確認してください。

## 検証を繰り返す

```sh
npm ci
node --test test/taito.test.ts
npm run taito:verify
npm run verify:all
npm run build
npm run e2e -- e2e/taito.spec.ts
```

- [公表図の照合](../checks/taito-city.ts)は区が配信した5枚の画像のSHA-256を確認して、目視で読み取った例と金額を照らし合わせます。公式の試算フォームに質問や数値は送信しません。画像に変更があれば再確認が必要です。
- [公開事例](../src/examples/taito.ts)は96件。公表例は1件で、表から構成した48件や独自のテスト47件を分けています。[独立の計算](../checks/taito.ts)と共通検査で105,987入力、故意に変更した43か所、[Leanの28定理](../proofs/JapanLaw.lean)とTypeScriptの照合75,760行を追加しました。証明の対象は数式や分岐です。法解釈の正しさは人が資料と比較する必要があります。
- [複合質問36問](../checks/taito-consult.ts)では、入力済み85欄と未入力であるべき298欄を確認します。表記の違い202問を追加しています。これらは開発用の回帰検査です。[初見の質問を使った検査](ninth-results.md)とは別に集計しています。
- [320pxでの内訳](screenshots/taito-narrow.png)、[4区分の通知書から計算した結果](screenshots/taito-pay.png)、[画面検査](../e2e/taito.spec.ts)も参照できます。
