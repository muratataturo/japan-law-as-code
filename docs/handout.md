# 休憩時間の5事例を読み合わせる

[5事例のPDFを開く](https://muratataturo.github.io/japan-law-as-code/break-cases-2026-12-18.pdf)　·　[画面で条件を比較](https://muratataturo.github.io/japan-law-as-code/#pair/break-eight/break-overtime)　·　[検討の記録](review.md)

[2026年12月18日版の公開画面](https://github.com/muratataturo/japan-law-as-code/tree/00d5c03d4588b8ad69fea044cfdc948fa3a1ae9f)から作成した A4 縦5ページの資料です。法令基準日、入力、結論、参照条文、判定ログの SHA-256 を載せています。各ページの下に確認用の問いと手書き用の欄を加えました。メモと、端末で後から入力・保存した条件は添付 JSON に含まれません。

| ページ | 公開ログ | 注目する点 |
| --- | --- | --- |
| 1 | [実働8時間1分](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-overtime) | 必要時間が変わる手順と、休憩45分での不足分 |
| 2 | [実働8時間ちょうど](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-eight) | 比較表の同じ列を読み、1ページ目との違いを確認 |
| 3 | [休憩が未入力](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-unknown) | 空欄を0分と区別しているか |
| 4 | [合計25時間](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-impossible) | 入力の組合せによる矛盾を検出できるか |
| 5 | [仮眠と待機義務](https://muratataturo.github.io/japan-law-as-code/#logs/public/break-nap) | 時間数の計算に入る前に、人の判断が必要な事実を特定できるか |

1〜4ページは自作の例です。5ページ目は[中央労働委員会の解説](https://www.mhlw.go.jp/churoi/chyousei_jirei/dl/12.pdf#page=1)を基に論点を再構成しました。法的な結論を出したり、裁判結果を予測したりする資料ではありません。[労働基準法第34条の原文](https://www.mhlw.go.jp/web/t_doc?dataId=73022000&dataType=0)も確認してください。

## 手元で照合する

1. PDF を保存します。添付を扱える PDF 閲覧ソフトで、調べたいページの事例 ID と同じ名前の JSON を取り出します。添付を表示できない場合は、各ページの「この事例の公開ログを開く」から配信中の JSON を参照できます。
2. [判定履歴](https://muratataturo.github.io/japan-law-as-code/#logs)の「JSON を選ぶ」で取り出したファイルを指定します。判定、引用、ハッシュの一致を確認します。オンラインの画面は更新されるため、記録の版が違う場合は元の版を使用します。

5件をまとめて調べるには、Node.js 24 以上と Poppler の pdfdetach・pdftotext を利用します。リポジトリのルートで次を実行します。macOS の場合は Homebrew の poppler、Ubuntu の場合は poppler-utils に含まれます。

```sh
npm run handout:verify
```

ダウンロードしたコピーを指定することもできます。

```sh
npm run handout:verify -- ~/Downloads/break-cases-2026-12-18.pdf
```

[照合処理](../scripts/check-handout.ts)は[作成時の記録](../checks/break-handout.json)とファイル全体の SHA-256 を比較してから、ページ数、添付ファイル名、各ページの判定・版・ハッシュを確認します。判定コードと条文の版が一致する場合に入力から再計算します。配布後に書き込んだ PDF はファイル全体の照合に失敗するため、未編集の原本を保管してください。

版が変わった後に追試するときは、履歴のあるリポジトリで次を実行します。

```sh
old=$(mktemp -d)
git worktree add --detach "$old" 00d5c03d4588b8ad69fea044cfdc948fa3a1ae9f
pdfdetach -savefile break-nap.json -o "$old/.local-check.json" public/break-cases-2026-12-18.pdf
(cd "$old" && node scripts/law.ts verify .local-check.json)
rm "$old/.local-check.json"
git worktree remove "$old"
```

ファイル全体のハッシュは変更の検出に使います。本人性や法解釈の正しさを保証する電子署名は付いていません。
