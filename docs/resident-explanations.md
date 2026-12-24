# 住民税の意味と手続を調べる

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で、知りたい点をそのまま入力してください。法令の基準日は2026年12月18日です。氏名、マイナンバー、通知書の番号は不要です。

## 年収の試算と、申告の準備を一度に

> 年収5,000万円の手取りと、個人住民税を郵送で申告するときの添付書類は？

書類の案内は最初に読めます。「確認リストと根拠」で詳細を開くと、申告書、所得や控除の資料、番号確認を順に確認できます。画面のチェックは保存されません。「案内と根拠を保存」には案内と出典だけが入り、質問文や給与額は残りません。別途、[試算の前提](resident-tax-questions.md)を確認して給与の内訳に進めます。

![郵送申告の説明と手取り試算の条件](screenshots/rt-mixed.png)

「申告書を送ってほしい」と「記入した申告書を送りたい」では手続が逆です。郵送の案内では、[横浜市の提出先](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/y-shizei/kojin-shiminzei-kenminzei/kojin-shiminzei-shosai/shiminzei-shinkoku.html)と[旭区の令和8年度の同封物](https://www.city.yokohama.lg.jp/asahi/kurashi/koseki_zei_hoken/zeikin/oshirase/20230105150806205.html)を例示します。提出先の自治体と年度により確認が必要です。

| 本人が申告する | 勤務先からの天引きに切り替える |
| --- | --- |
| ![申告書を送付するときの3項目](screenshots/rt-post.png) | ![普通徴収、特別徴収、給与への切替え](screenshots/rt-switch.png) |

「従業員を特別徴収に変更するには？」では給与担当者向けの手順を表示します。[横浜市の異動届・切替依頼書](https://www.city.yokohama.lg.jp/kurashi/koseki-zei-hoken/zeikin/jigyosya/shizei/choshu/kirikaeiraisyo.html)と、[納期限による制約](https://www.city.yokohama.lg.jp/faq/kukyoku/somu/hojin-kazei/20211022104935567.html)を参照できます。

![事業所が確認する報告、徴収と納入、異動](screenshots/rt-hr.png)

## 税の呼び方や、どの所得にかかるのかを確認する

「市県民税と住民税は別ですか？」では[香美市の説明](https://www.city.kami.lg.jp/soshiki/13-1/minzei.html)などから内訳を示します。「年金だけでも課税されますか？」では、[年金の種類と所得の計算](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1600.htm)と、[年金から徴収する範囲](https://www.city.kisarazu.lg.jp/kurashi/zeikin/shiminkemminzei/6035.html)を区別します。実際の課税や非課税の判定には追加の条件が必要です。

| 市区町村分と都道府県分 | 収入から所得まで | 課税対象になる公的年金 |
| --- | --- | --- |
| ![個人住民税の呼び方](screenshots/rt-names.png) | ![給与、年金、事業](screenshots/rt-income.png) | ![老齢・遺族・障害年金](screenshots/rt-pension.png) |

## 一つに絞れないとき

「生計を一にする」だけでは、どの制度で確認したいかを聞きます。所得税の扶養控除を選ぶと[国税庁の説明](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1180_qa.htm)を開けます。扶養控除の年齢・所得の要件や健康保険の被扶養者認定は別途確認します。「資格者講習は他県でも？」にも、講習を選ぶ手順を用意しています。

| 生計を確認する目的 | 所得税の扶養控除を選択 | 講習名が不足した場合 |
| --- | --- | --- |
| ![税と保険の4つの候補](screenshots/rt-choices.png) | ![同居と別居の見方](screenshots/rt-home.png) | ![講習を選ぶか質問を修正](screenshots/rt-which.png) |

## 検証方法

[質問の振り分け](../src/router/resident-explanations.ts)と[表示・保存に共通の説明](../src/consult/resident-explanations.ts)を分けています。説明表の各行が保存される回答にも1回ずつ現れること、根拠が空でないこと、別の制度や否定の質問を拾わないことを検査します。

```sh
node --test test/resident-explanations.test.ts test/procedure-choice.test.ts
npm run guides:check
npm run e2e -- e2e/resident-explanations.spec.ts e2e/resident-context.spec.ts
```

[第9回の初回評価](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth)は変更していません。その後の開発に使った質問での一致率は、未知の質問への精度として扱えません。別の案内を追加しても、最初に固定した正解候補の組と異なれば不一致のままです。
