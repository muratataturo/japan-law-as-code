# 第9回　初めて見る相談で、何を間違えたか

[別の発行元の212問でも確認した結果](ninth-confirm-results.md)を別に公開しています。

[記録を開く](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth) · [道路・交通](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/road) · [複合](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/pairs) · [採点基準](ninth-labels.md) · [公的資料と抽出手順](ninth-sample.md)

相談の最初の1回で、どの判定を始め、何を案内し、何を聞き返したかを検査した。対象は公的な質問集等から採った210問と、分野の異なる2問を「別件です。」でつないだ45組。**判定・案内が役立つ90問のうち、対象版が過不足なく選べたのは33問**。うち10問は答えられる部分に限った一致。入力まで合ったのは31問。法的な結論の正しさや、全国の相談に対する正答率を示すものではない。

![第9回の記録一覧と対応範囲別の分母](screenshots/ninth-summary.png)

## 1問ずつ

| 観点 | [比較版 3bcdf2f](https://github.com/muratataturo/japan-law-as-code/tree/3bcdf2fbbe2dde7a89415b3b522a16771b3fc0f5) | [対象版 d09ce7f](https://github.com/muratataturo/japan-law-as-code/tree/d09ce7f724883bfdaff68b4cfdbea9f1676d1330) |
| --- | ---: | ---: |
| 対応可能で判定・案内が一致 | 20 / 43 | 23 / 43 |
| 部分対応で扱える部分が一致 | 8 / 47 | 10 / 47 |
| 上の2区分で入力も一致 | 27 / 90 | 31 / 90 |
| 自動で回答を表示したもののうち一致 | 28 / 61 | 33 / 68 |
| 必要な確認を先に尋ねた | 12 / 39 | 12 / 39 |
| 対応外で判定・案内・条文を自動表示せず | 72 / 81 | 70 / 81 |
| 対応外で判定を始めてしまった | 8 / 81 | 9 / 81 |

対象版の対応外の誤りには、判定を始めた9件のほかに案内の誤り2件がある。確認が必要な39問で自動回答したものは0件だったが、残り27件では期待した確認語を含む質問を返せていない。聞き返しは選択肢も含めた語の照合なので、言い換えによる見落としも、たまたま同じ語が出たことでの一致も起こり得る。

| 分野 | 対応可能 | 部分対応 | 入力も一致 | 要確認 | 対応外で自動表示せず |
| --- | ---: | ---: | ---: | ---: | ---: |
| 道路・交通 | 7 / 9 | 1 / 7 | 7 / 16 | 6 / 25 | 16 / 17 |
| 仕事・保険 | 4 / 6 | 1 / 10 | 5 / 16 | 2 / 7 | 14 / 20 |
| 税金 | 4 / 17 | 4 / 10 | 7 / 27 | 3 / 4 | 9 / 10 |
| 暮らし | 5 / 7 | 3 / 10 | 8 / 17 | 0 / 2 | 25 / 27 |
| 消費者 | 3 / 4 | 1 / 10 | 4 / 14 | 1 / 1 | 6 / 7 |

入力79項目のうち、読み取れる11項目は一致2、空欄のまま3、判定を開けず未観測6。空欄にすべき68項目は一致33、未観測35。未観測を正解に含めていない。

## 見落とした内容を調べる

各行から期待理由と実際の応答を並べて読める。「対象版」と「比較版」で切り替えられ、実行ログの保存・固定リンクのコピーができる。原文は再配布せず、出所のページと位置、指紋で対応付ける。記録は採点時の版に固定している。

- [自転車の違反と免許停止](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/road/blue-12)は、免許の案内に加えて余分な判定を始めた。[道路の集計](screenshots/ninth-traffic.png)・[実際の応答](screenshots/ninth-bicycle.png)・[条文と出所](screenshots/ninth-sources.png)
- [市県民税の呼称](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/tax/kami-1)を給与の試算に送ってしまった。[スマートフォンでの比較](screenshots/ninth-tax.png)
- [取引の相談](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/consumer/mie-19)では、指輪をめぐる文脈から婚姻の判定を選んだ。[取り違え](screenshots/ninth-ring.png)
- [車庫に関する質問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/road/ygarage-6)は、判定が合っていても入力に不足がある。[まだ必要な入力](screenshots/ninth-missing.png)
- [対応外で判定した9件](screenshots/ninth-false.png)・[仕事・保険だけに絞った4件](screenshots/ninth-work.png)・[分母の決め方](screenshots/ninth-method.png)

## 2つの用件を一度に尋ねる

[複合45組](https://muratataturo.github.io/japan-law-as-code/#results/unknown/ninth/pairs)は単独の成績に加算しない。全組で二つの用件を分けられ、単独のときから判定・案内や入力が変わった組は0件。それでも両方の判定・案内が合うのは比較版5組、対象版8組。対象版で片方だけ合うのは17組。**両方の入力も一致したのは比較版5組、対象版6組**。分割できるだけでは元の問いの取り違えは直らない。これは分かりやすい区切りを入れた合成例で、給与と手取りのように条件を共有する質問や区切りのない文章とは別の検査。

[複合の一覧](screenshots/ninth-pairs.png) · [寄付と賃下げで一方だけ合った例](screenshots/ninth-combined.png)

## 再現方法

[方針](https://github.com/muratataturo/japan-law-as-code/blob/0fa601b71bd057eef0a590c3df466ea3b31bf5e8/docs/ninth-policy.md) → [候補](https://github.com/muratataturo/japan-law-as-code/blob/803ebeae8259785ea36554e1d14f1dbcfb4beccf/docs/ninth-sample.md) → [期待値](https://github.com/muratataturo/japan-law-as-code/blob/206701fac38d7dd4ad45f4746c99297f433c5121/checks/external/ninth-first-labels.jsonl) → [初回出力](https://github.com/muratataturo/japan-law-as-code/blob/d95c7b234d28766188dbcd58fb80aa9c82f1ca07/checks/external/ninth-first-observed.jsonl) の順に保存した。期待値は作成者の判断で、発行機関や法律専門家による独立採点ではない。未知性の検査と標本の制約は[方針](ninth-policy.md)に記載。

全履歴を取得したリポジトリで Node.js 24 と `npm ci` を準備して実行する。

```sh
node --test test/ninth-*.test.ts
npm run external:ninth -- download
npm run external:ninth
npm run external:ninth:replay
```

最初のテストは取得元への通信なしで[保存済み集計](../checks/external/ninth-first-report.json)と採点処理を検査する。再実行には採録時と一致する資料が必要。ページが更新されて一致しない場合は別の設問を採点せず停止する。以後の開発で同じ質問を使った測定は既知の質問への再検査であり、この初回の集計を上書きしない。
