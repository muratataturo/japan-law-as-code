# 2026年12月18日を基準にした法令索引の再照合

[法令を探す](https://muratataturo.github.io/japan-law-as-code/#laws)　·　[49件の変更記録](catalog-followup-2026-12-18.json)　·　[最初の52件](revisions-2026-12-18.json)　·　[収録範囲](../docs/coverage.md)

[法令一覧](https://laws.e-gov.go.jp/api/2/laws?asof=2026-12-18&limit=15000&omit_current_revision_info=true&response_format=json)に **2026年12月18日** を指定しました。日本時間12月19日1時15分に受け取った9,593件の単一応答を、法令IDで整列して[名称索引](catalog.jsonl)に反映しました。この応答では版の状態欄の欠損は0件です。複数の応答から値を補う処理はしていません。

名称・略称や法令番号を検索するための索引です。索引を更新した時点で判定に使っていた24法令の索引の行、抜粋した257項と計算ルールには変更がありません。対象外の法令では「原文参照のみ」と表示し、[e-Gov法令検索](https://laws.e-gov.go.jp/)の当該版に案内します。

## 同じ基準日の前回の保存版から変わった49件

| 区分 | 件数 | 照合結果 |
| --- | ---: | --- |
| 新たに一覧に入った法令 | 1 | [法人等の実質的支配者に係る情報の把握等に関する法律の履歴](https://laws.e-gov.go.jp/api/2/law_revisions/508AC0000000097?response_format=json)で、将来の版と区別して記録 |
| 履歴IDの変更 | 46 | 個別履歴に前のIDが `PreviousEnforced`、新しいIDが `CurrentEnforced` として掲載。うち1件は略称の並びも変更 |
| 履歴IDの変更、旧IDの掲載なし | 1 | [法令ID 340AC0000000144 の個別履歴](https://laws.e-gov.go.jp/api/2/law_revisions/340AC0000000144?response_format=json)で日付部分が19651218の1件を確認。前回の19651217は応答に掲載されていないため、旧版の状態は推定しない |
| 略称の並びのみ変更 | 1 | 略称を分け、順序以外の差がないことと、履歴が同じことを確認 |

この49件と[最初の更新](refresh-2026-12-18.md)の52件に共通する法令IDはありません。個別履歴101件を取り直し、記録したID、日付と掲載状態を照合しました。履歴の一致は法令の本文や適用範囲の検証とは別です。

## 索引更新後に判定対象へ加えた法令

判定対象を広げたときは、両回の更新履歴から法令IDを探し、[改正前後で確認した条・項数と指紋](selected-revisions.json)があることを要求します。検証時に保存した採用版と照合し、再取得時に旧版・採用版の両方を改正ID指定で取り直します。変更のある条文をそのまま引き継ぐことはできません。

- [道路交通法の個別履歴](https://laws.e-gov.go.jp/api/2/law_revisions/335AC0000000105?response_format=json)では、第2回に版が変わった法令のうち、2026年7月21日版と12月18日版の採用77条237項が一致しました。
- [介護保険法の個別履歴](https://laws.e-gov.go.jp/api/2/law_revisions/409AC0000000123?response_format=json)では、最初の更新に含まれた2026年10月1日版と12月18日版について、[被保険者を定めた9条](https://muratataturo.github.io/japan-law-as-code/#laws/article/nursingInsurance.9.1)、10・66〜69・129・131・132・134条と[特別徴収の135条](https://muratataturo.github.io/japan-law-as-code/#laws/article/nursingInsurance.135.5)の見出し、項番号、採用した本文が一致しました。

- [宅地建物取引業法の個別履歴](https://laws.e-gov.go.jp/api/2/law_revisions/327AC1000000176?response_format=json)で、2026年4月1日版と同年12月18日版を別々に取得しました。2・35・37・37条の2・38・39・46・47条の2・78条の33項で、対象の本文と構造が一致しました。比較対象に含めていない箇所の一致を示すものではありません。

## 検査を再実行する

```sh
npm ci
npm run sources:check
npm run revisions:check
node --test test/catalog-followup.test.ts
npm run sources:verify
npm run revisions:verify
npm run catalog:audit
```

[復元検査](../scripts/catalog-followup.ts)が、新しい索引から後で追加した1行を除き、47件の履歴IDと2件の略称の並びを戻します。これで[直前の9,592件](https://github.com/muratataturo/japan-law-as-code/blob/f85ad19896b1c3c5bbf2fa64f94642de55a7f7e5/data/catalog.jsonl)のファイル全体のSHA-256を再現します。続いて[前回の復元検査](../scripts/check-revisions.ts)で、12月17日版の9,591件も照合します。

| 保持している版 | 整形後のファイル全体のSHA-256 |
| --- | --- |
| 9,593件 | `ab650a5074c61c179d88f433d20e640465fc8ee9dba8eec37f8d2f6dc3422d88` |
| 9,592件 | `f72f0b29d1430bd0550931dc9ba3c2a74b91e6c47d864eae39d418bfb75ccb5b` |
| 9,591件 | `01df5d5be4da50ca49805f1535e3095c1c07807aed09fa4ebadc763682b61524` |

同じURLに再度問い合わせると、版の状態欄の一部が空になることがあります。日本時間1時22分の[再取得3回の記録](catalog-followup-2026-12-18.json)では、ほかの列に差がなく状態欄が順に563件、1,981件、0件空でした。3回目は整形後の9,593行が保存版と全バイト一致しました。`catalog:audit` はこの件数を `statusMissing` に出し、全バイトが一致したかを `exactMatch` で示します。新規・削除・改正履歴・名称・既知の状態同士の差などは `changed` として別に扱い、失敗します。原典が更新されると結果は変わり得ます。[取得と比較の仕様](README.md)も参照してください。
