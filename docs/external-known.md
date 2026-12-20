# 既知の質問での再検査

[比較画面](https://muratataturo.github.io/japan-law-as-code/#results/unknown/known)　·　[行別記録](../checks/external/known.jsonl)　·　[集計と表示した案内](../checks/external/known.json)

[第1回](https://muratataturo.github.io/japan-law-as-code/#results/unknown)と[第2回](external-second-results.md)で観測した失敗を改善に使いました。すべて既知の質問です。修正の効果と、まだ情報が届かない範囲を調べる検査です。初見の精度は各回の元の成績を参照してください。

| 原問 | 自動選択を期待 | 初見でテーマ一致 | 再検査で一致 | 対象外 | 初見の誤開始 | 再検査の誤開始 |
| --- | ---: | ---: | ---: | ---: | ---: | ---: |
| 第1回 | 40 | 22 | 40 | 1,331 | 109 | 0 |
| 第2回 | 39 | 15 | 39 | 549 | 32 | 0 |

元の正解ラベルは実装担当のAIが作成し、専門家による独立した確認は受けていません。テーマが期待どおりでも、入力の読み取り、回答や法令解釈、計算、個別相談の解決を保証しません。計算できる範囲はそれぞれの評価時点で固定しています。追加された制度の適否を新たに採点したものでもありません。

## 対象外に何を表示したか

| 原問 | 制度案内 | 条文照会 | 条件の聞き返し | テーマ候補だけ | いずれもなし |
| --- | ---: | ---: | ---: | ---: | ---: |
| 第1回 | 97 | 66 | 1 | 2 | 1,165 |
| 第2回 | 73 | 41 | 8 | 1 | 426 |

計算の誤開始を先に数え、残りを表の左から順番に重複なく数えます。例えば[配偶者の所得と出産給付](https://muratataturo.github.io/japan-law-as-code/#results/unknown/known/second/gov-15327)では、給付の試算を開始せず制度案内を表示します。[対象の指定がない交通の質問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/known/second/bike-2)は自転車のことかを確認します。計算開始後の項目入力、利用者が任意で行う検索、注意書きは集計に含めません。

表示した案内110種類の本文、対象範囲、出典の記録も保存します。新しい案内の多くは初見の時点で存在しなかったため、表示の有無だけを数えています。案内自体の正誤や網羅性は未評価です。第2回で当時の案内を採点した[初見の記録](../checks/external/second-report.json)を保持しています。

## 別件をつないだとき

第1回の合成30件は初見0件から再検査30件、第2回の合成33件は初見8件から再検査33件で、別件ごとの割り当てまで一致しました。2つの原問のどちらを選んだかと順序を確認します。元の質問と重なるため原問の分母に足しません。自然に書かれた複合相談全般への成績には換算できません。

## 再現手順

Node.js 24とGit履歴が必要です。初見の版は[第1回](https://github.com/muratataturo/japan-law-as-code/tree/1c22e7ef8bfeb25942ff86de1d192257ed53accb)と[第2回](https://github.com/muratataturo/japan-law-as-code/tree/a58e3c19cb53ddd542c77d6307eed693cb38bbcd)で異なります。後者は[第1回の前回再測定](external-regression.md)と同じ版です。[両方の再検査版](https://github.com/muratataturo/japan-law-as-code/tree/34986519cc19747b7f3d34a4e3c0ff2fe6cab3f4)からコードと過去の記録を展開します。実行中の作業ツリーにある最新版を測るコマンドではありません。

```sh
npm ci
npm run external:sample -- download
npm run external:municipal -- download
npm run external:second -- download
npm run external:known
```

元ページの変更で指紋が一致しない場合は停止します。原文はリポジトリに転載しません。[再生コード](../scripts/replay-known.ts)が発話を順番に渡し、最初に自動選択したテーマ、候補、別件ごとの案内、条件確認の表示条件を検査します。画面操作を2,022回行う検査とは異なります。[ブラウザ検査](../e2e/external-known.spec.ts)は代表行、絞り込み、出典や原問への移動、保存、横幅とアクセシビリティを確認します。

原本を再取得しなくても `node --test test/external-known.test.ts` で、前の3ファイルと全行のSHA-256、件数、別件の順序、表示する案内の対応と集計を検査できます。再生と再集計は区別してください。
