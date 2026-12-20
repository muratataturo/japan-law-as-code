# 同じ質問で確認する修正の効果と、残っている空白

[修正前後を比較する](https://muratataturo.github.io/japan-law-as-code/#results/unknown/again) ｜ [初回測定](external-results.md) ｜ [手元の質問で試す](https://muratataturo.github.io/japan-law-as-code/#results/unknown/try)

[初回の版](https://github.com/muratataturo/japan-law-as-code/tree/1c22e7ef8bfeb25942ff86de1d192257ed53accb)での誤りを読み、[修正後の版](https://github.com/muratataturo/japan-law-as-code/tree/a58e3c19cb53ddd542c77d6307eed693cb38bbcd)に同じ質問を入力しました。実装を担当するAIが初回の出力を見る前に付けた[期待値](https://github.com/muratataturo/japan-law-as-code/tree/578ba194ae2cb9d6cd791586b23cd3b5f280bbf9/checks/external/labels)を固定しています。人間の第三者による採点、初めて見る質問への対応、回答内容の法的な妥当性はこの比較からは分かりません。

## 計算の入口と、案内の有無を分ける

| 質問群 | 対象内の完全一致　初回 → 修正後 | 対象外の誤開始　初回 → 修正後 | 修正後の制度案内 | 条文照会 | どちらもなし |
| --- | ---: | ---: | ---: | ---: | ---: |
| [公的FAQ](https://muratataturo.github.io/japan-law-as-code/#results/unknown/again/audit) | 5 → 10 / 10 | 38 → 0 / 493 | 40 | 36 | 417 |
| [関連語](https://muratataturo.github.io/japan-law-as-code/#results/unknown/again/focus) | 8 → 16 / 16 | 60 → 0 / 208 | 44 | 30 | 134 |
| [子育て](https://muratataturo.github.io/japan-law-as-code/#results/unknown/again/municipal) | 9 → 14 / 14 | 11 → 0 / 630 | 7 | 0 | 623 |

完全一致は自動で選んだテーマの集合が期待と等しい場合です。計算対象外の1,331問のうち、**1,174問には制度案内も条文照会もありません**。このうち子育ての2問は候補のみを表示しました。誤開始がなくなっても解決したとは限りません。収録数や人が使う頻度の比率に合わせた抽出でもありません。

右の3列は計算対象外で自動判定を始めなかった質問を、制度案内、条文照会、それ以外の順で1回ずつ数えています。制度案内は表示候補を生成したこと、条文照会は条文検索へ進むことを数えます。実際の閲覧、条文の取得、個別事情への適合は測定していません。行を「案内あり（全体）」で絞ると、対象内の質問に案内を添えた件数も含まれます。

[孫養子の行](https://muratataturo.github.io/japan-law-as-code/#results/unknown/again/audit/15137)では初回は保留し、修正後は相続税額の2割加算の確認に進みます。表示した案内と国税庁の資料、初回の選択、期待値を行ごとに参照できます。合成した質問は同じ原問に由来するので表の分母には加えません。

| 合成した質問群 | 全体のテーマ一致　初回 → 修正後 | 修正後の別件ごとの一致 |
| --- | ---: | ---: |
| [対象内の2問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/again/two) | 4 → 10 / 10 | 10 / 10 |
| [対象内と対象外の2問](https://muratataturo.github.io/japan-law-as-code/#results/unknown/again/mixed) | 9 → 20 / 20 | 20 / 20 |

別件の一致には2件への分割と、各原問の期待テーマとの順番どおりの一致が両方必要です。2件の選択を入れ替えたり、1件にまとめた場合に不一致となることを[テスト](../test/external-regression.test.ts)します。両方の質問が同じ人についているときや、明示的な区切りがない場合の成績は別です。

## 再現する

Node.js 24、Git履歴を含むクローンとプロジェクトの依存関係を使います。出典と利用条件は[初回の記録](external-results.md)にあります。公的FAQを松xR氏が収集した[JaGovFaqs-22k](https://huggingface.co/datasets/matsuxr/JaGovFaqs-22k/tree/a9fd35ae0f7d984cef7c054cfa6ae68bc7b5d354)と[子育てオープンデータ協議会](https://www.asukoe.co.jp/news/kosodate_opendata_report/)の資料から抽出・分類・合成しています（[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)）。

```sh
npm ci
node --test test/external-*.test.ts
npm run external:sample -- download
npm run external:municipal -- download
npm run external:regression -- --replay
npm run external:regression
```

- 原本を取得する前でもテストから[初回の行](../checks/external/observed.jsonl)と[再測定の行](../checks/external/after.jsonl)を結合し、件数・ID・順序・指紋・[集計](../checks/external/after.json)を検査できます。
- `--replay` は固定コミットを一時ディレクトリへ取り出し、外部の原本と結合した全問を同じ順で再実行します。各問の経路と案内を含む集計が保存版と違えば失敗します。相談コードへ比較用の期待値や行IDを渡しません。
- 引数なしは作業中の版で再試行します。経路の差と初回ラベルへの不一致を分けて報告します。選択か別件の割り当てが違えば終了コードを1にします。新しい制度を追加すると、以前は対象外とした質問を扱えるようになる場合があります。旧ラベルを上書きせず、制度の追加と誤認を区別して調べます。
- `--record` は固定版だけの出力を再生成します。ブラウザの「記録を保存」は現在の質問群の全行を保存します。ID、期待値、選択、案内、出典を含み、元のFAQ本文と回答は含みません。ファイル内のSHA-256は全5群を含むリポジトリ上の各JSONLを対象とします。
