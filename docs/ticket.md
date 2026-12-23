# 青切符の対象と、受け取った書面・納付の扱い

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で「自転車の青切符の対象から外れる条件、居所についての告知の例外、通告書の送付費用と仮納付の返還条件は？」と聞くと、4つの判断を分けて確認できます。氏名、住所、免許証番号の入力は不要です。

![4つの質問を1件ずつ確認する画面](screenshots/ticket-mix.png)

## 年齢を選んだ後に何が起きるか

「青切符の対象から外れるのはどんな場合？」で行為時の年齢を15歳にすると、残りの項目をすべて答える前に年齢の除外が表示されます。他の項目は未確認のまま残ります。違反の有無やその後の処分は別の問題です。

![年齢だけで対象外と判定する例](screenshots/ticket-young.png)

16歳の場合、[道路交通法125条](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)の反則行為に当たることと、次の4つの除外理由に当たらないことを確認します。

| 確認すること | 迷いやすい点 |
| --- | --- |
| 運転資格 | 免許証の不携帯と、必要な免許がないことを区別。自転車などでは不要な質問を省く |
| 酒気・薬物等 | 酒酔いの状態、基準以上のアルコール、法定の薬物等の影響を区別。酒気を帯びて運転しない |
| 交通事故 | その違反行為が事故を起こしたかを確認。事故という単語だけから因果関係を推定しない |
| 行為時の年齢 | 今の年齢や同乗者の年齢を使わない |

![16歳で前提と各号を確認した例](screenshots/ticket-eligible.png)

| 15歳の結果 | 運転資格を確認 | 違反種別が未確認 |
| --- | --- | --- |
| ![幅320pxでも未確認を区別](screenshots/ticket-phone.png) | ![資格を選ぶ例](screenshots/ticket-permit.png) | ![未確認のため保留](screenshots/ticket-pending.png) |

違反名だけから違反事実を認定しません。[警視庁の一覧](https://www.keishicho.metro.tokyo.lg.jp/menkyo/torishimari/tetsuzuki/hansoku.html)と、書面の種別・車種を照合してください。法定の要件に当たるときでも、個別の取締りや点数を予想する機能はありません。

## 告知書・通告書・通知書の違い

| 書面と根拠 | 確認できること |
| --- | --- |
| 告知書　126条1項 | 居所または氏名が明らかでない場合、逃亡のおそれがある場合。警察官が行う書面による告知の例外を確認 |
| 通告書　127条 | 元の告知どおりの種別か、指定期日・場所に出頭したか、仮納付したかで送付費用の要否を確認。料金自体は書面を確認 |
| 通知書　127条2項・129条 | 元の種別の反則者に当たらない旨の通知と、別の種別での新たな納付通告を区別。元の仮納付額の返還と新しい通告を別々に表示 |

![告知をしない場合の扱いと書面の比較](screenshots/ticket-notice.png)
![別種別で通告された場合の元の仮納付の扱い](screenshots/ticket-refund.png)

事例を開くと同じ項目で別の条件を試せます。根拠条文を選ぶと基準日の本文、判定の詳細を開くと使った入力と判断の順序を読めます。

| 送付費用がある場合 | 告知是正で手続自体に疑問がある場合 |
| --- | --- |
| ![送付費用を確認](screenshots/ticket-fee.png) | ![是正された場合は個別の確認を促す](screenshots/ticket-correction.png) |

## 裁判所の記録で確かめたこと

- [裁判資料の1ページ](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22415.pdf#page=1)から免許停止中の運転という事実を抽出し、[運転資格の除外](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketperson-suspension)を確認。
- [別の裁判資料の2〜3ページ](https://www.courts.go.jp/assets/hanrei/hanrei-pdf-22973.pdf#page=2)から[大型免許がないことの判明](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketperson-wrong)と[告知の是正や返還をめぐる疑問](https://muratataturo.github.io/japan-law-as-code/#logs/public/ticketcredit-correction)を別に検査。仮納付や公示があるだけで、手続が有効であるとも返金されるとも決めません。

これらは2026年12月18日のルールに、過去の事案の一部を当てはめるテストです。裁判当時の法適用、個別事件の適法性、判決の結論は再現しません。[警察庁の制度図](https://www.npa.go.jp/bureau/traffic/shidou/hansokutuukokuseidogaiyou.pdf#page=1)・[警視庁の説明](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/tetsuzuki/tsukoku.html)・[出典点検の記録](../data/recheck-ticket-2026-12-24.md)も参照してください。

## ほかの相談と組み合わせる

「年収5000万の税金と、反則金の通告書の送付費用は？」では年収を税金だけに使います。反則金の金額や送付費用には転用しません。

![給与収入と通告書の送付費用を同時に確認](screenshots/ticket-salary.png)

## 再現する

[判定コード](../src/rules/ticket.ts)・[設例54件](../src/examples/ticket.ts)・[入力の組合せ検査](../checks/ticket.ts)・[自然文の検査](../test/ticket.test.ts)・[画面テスト](../e2e/ticket.spec.ts)を公開しています。4ルールで75,814件を検査し、意図的に変えた15か所を検知。Leanの18定理と75,637通りの実装比較は、符号化した条件と計算についての確認です。法解釈や初見の質問への正答率を示す数ではありません。

```sh
node --test test/ticket.test.ts test/download-diff.test.ts
npm run verify
npm run prove
```
