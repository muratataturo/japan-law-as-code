# 参照できる本則を146法令に増やしたときの影響

[初回の測定と再検査](https://muratataturo.github.io/japan-law-as-code/#results/unknown/retrieval)　·　[初回の4条件](retrieval-results.md)　·　[再検査の全140行](../checks/retrieval/expanded.jsonl)　·　[集計と差分](../checks/retrieval/expanded.json)

**過去に採点した問題で、収録数の影響を調べました。** [最初の69法令](https://github.com/muratataturo/japan-law-as-code/tree/5e8481de0e8f01a9b91ac486700f503f149e7c76)と[拡張版](https://github.com/muratataturo/japan-law-as-code/tree/2cb47379e72e695cdfc583ecd8b96af84b398410)を区別し、新しい相談に対する成績の推定には使いません。

| 比較条件 | 先頭の条が一致 | 上位5条以内で一致 | 候補を返した問数 | 該当した条 / 候補の延べ数 |
| --- | ---: | ---: | ---: | ---: |
| 初回の検索で69法令 | 83 | 95 | 121 | 110 / 390 |
| 拡張時の検索で同じ69法令 | 83 | 95 | 121 | 110 / 390 |
| 拡張時の検索で146法令 | 81 | 93 | 121 | 108 / 396 |
| 連続した2文字のBM25で146法令 | 46 | 70 | 140 | 87 / 700 |

すべて分母は140問です。最初に登録した照合先がない15問も含みます。デジタル庁の[法令QA](https://www.digital.go.jp/news/9d06cea7-4b62-4d27-b036-d39cf65dad73)の設問本文の冒頭300文字だけを検索に渡します。選択肢、解答や参照文を含めません。初回と同じく、参照文に含まれ、正規化後に1つの条にしかない48文字の連続一致を手掛かりにしています。正しい法的判断に至るかや、参照文の外にも有益な条文があるかは測っていません。

## 収録範囲で変わったところ

- 検索方法を更新し、69法令のまま再検査した場合は全140問で候補も順序も同じでした。
- 146法令への拡張で候補か順序が変わったのは36問です。上位5条の一致が新たに得られた問は0件、失われた問は[DA-028](https://muratataturo.github.io/japan-law-as-code/#results/unknown/retrieval/DA-028)と[DA-095](https://muratataturo.github.io/japan-law-as-code/#results/unknown/retrieval/DA-095)です。どちらも当初は5位でした。検索は語の出現頻度と平均の条の長さも使うため、新しい法令が候補に入らなくても順位が変わり得ます。
- 146法令のBM25と比べると拡張時の検索だけで一致した問は32件、BM25だけで一致した問は9件でした。照合先を146法令で抽出し直した比較も残し、どの照合先にも変化がないことを確認しました。

## 手元で確かめる

```sh
node --test test/retrieval-expanded.test.ts
npm run retrieval:download
npm run retrieval:replay
npm run retrieval:expanded
```

1行目は原本を取りに行かず、行の順序、指紋、件数、条番号の実在と集計を検査します。原本からの検査にはGit履歴、Node.js 24と `npm ci` で準備した環境を使います。[再検査](../scripts/replay-expanded.ts)では固定した版をGitから取り出し、初回の採点条件、同じ69法令の一致、全146法令のファイル、原本、全行と集計の一致を確認します。個々の設問本文や解答は再検査の出力に含めません。
