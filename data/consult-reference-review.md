# 相談に使う資料の再確認

[給与年収を試す](https://muratataturo.github.io/japan-law-as-code/#ask)　·　[照合用の記録](consult-reference-review.json)　·　[初回の給与資料の一覧](salary-sources.lock.json)　·　[計算例と再現方法](../docs/salary.md)

2026年12月18日に給与試算の資料を再取得しました。10件中8件で初回のファイルとSHA-256が一致しました。台東区の2件は、タイトルとバイト数が同じで、ファイル全体のSHA-256が異なりました。12月19日、サイドバーの「よくある質問」3件を各確認時の順に戻すと、初回を含む3版のハッシュを再現できました。初回のHTML全文は保存していません。初回のハッシュは作成済みの相談ログの検証に使うので保持しています。

## 原典と照らした項目

| 資料 | 再確認した範囲 | 初回のHTML | 再確認したHTML |
| --- | --- | --- | --- |
| [台東区の住民税の概要](https://www.city.taito.lg.jp/kurashi/zeikin/zeikin/shurui/140829784.html) | 区民税と都民税の所得割6％・4％、均等割3,000円・1,000円、森林環境税年1,000円、配偶者・扶養親族なしの例で合計所得45万円以下の非課税基準 | `6a38f0442495` | `206dec9ff6d8` |
| [台東区の控除の種類](https://www.city.taito.lg.jp/kurashi/zeikin/zeikin/shurui/093722836.html) | 合計所得2,400万円、2,450万円、2,500万円を境に変わる基礎控除と、調整控除の計算・適用上限 | `768a8f32ae37` | `6ce62106ef6c` |
| [国税庁 No.4405](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4405.htm) | 個人からの祝い金などに関する非課税の条件。贈与税の入力前に案内し、該当性は自動判定しない | 今回追加 | `72f31837193f` |
| [国税庁 No.4420](https://www.nta.go.jp/taxes/shiraberu/taxanswer/zoyo/4420.htm) | 親族からの借入れと無利子の場合の利益。返済能力や返済状況を確認するよう案内し、借入金そのものの贈与該当性は自動判定しない | 今回追加 | `3d8d6e7ae8cc` |
| [国税庁 No.1175](https://www.nta.go.jp/taxes/shiraberu/taxanswer/shotoku/1175.htm) | 学生の給与に関する質問に案内する勤労学生控除。適用範囲と要件は原典を確認し、自動で控除しない | 今回追加 | `fbf07a1c42e1` |

表はSHA-256の先頭12文字です。[JSON](consult-reference-review.json)には省略前の値、サイズ、確認した項目も記載しました。給与の試算は[対象条件](../docs/salary.md)を限定しています。他の自治体や異なる年度については別に確認してください。

## 台東区の資料で確認した掲載順の差

2026年12月19日（日本時間）の取得結果と12月18日の再確認版を比較しました。2ページとも本文のサイズとSHA-256が一致し、差は `</main>` より後の `div#lofaq` 内にある3行の順序だけでした。直近のHTMLを使い、初回と同じファイル全体のハッシュも再現できました。

| 照合するHTML | よくある質問の掲載順 | 住民税の概要（39,429バイト） | 控除の種類（81,495バイト） |
| --- | --- | --- | --- |
| 初回の記録 | 加入 → 税金と保険 → 支払い | `6a38f0442495` | `768a8f32ae37` |
| 12月18日再確認 | 税金と保険 → 加入 → 支払い | `206dec9ff6d8` | `6ce62106ef6c` |
| 12月19日取得 | 税金と保険 → 支払い → 加入 | `7f2dbb915f6c` | `a8be422339d3` |

表中の「加入」は国民健康保険の加入や資格確認書等の案内、「税金と保険」は税金と保険・年金の一覧、「支払い」は国民健康保険料の支払いに関する案内です。並びは[記録の `faq`](consult-reference-review.json)にリンク先のファイル名で収録しました。

[照合コード](../scripts/taito-faq.ts)では、各リンクのHTMLを改行・文字コードも含めて保持し、3行を各版の順に並べ直して**ファイル全体**のSHA-256とバイト数を照合します。本文のハッシュも別に確認します。対象は記録した台東区の2つのURLです。行の重複・欠落、リンク先、税率、空白やフッターなど、並び以外の違いはこの検査を通りません。[オフラインの検査](../test/reviewed.test.ts)では6通りの掲載順と、1文字の変更を含む不一致を試します。個別のログを作ったコードや初回の資料のハッシュは変更していません。

### 年収5,000万円の例

[確認した給与試算](../docs/screenshots/ask-example.txt)は、給与所得4,805万円、社会保険料控除150万円、住民税の課税標準4,655万円です。この例では合計所得が2,500万円を超え、住民税の基礎控除と調整控除は0円です。区民税は4,655万円の6％に3,000円を加えた2,796,000円、都民税は同4％に1,000円を加えた1,863,000円です。合計4,659,000円の住民税と、併せて徴収される国税の森林環境税1,000円を分けています。

## どこを照合するか

- [計算ログの検証](../docs/consult-log.md)では、記録した条件から計算を再現し、初回の資料のURLとハッシュを含めて確かめます。外部サイトは取得しません。
- [資料の検査](../scripts/references.ts)では、原典から直接ダウンロードしたファイルを照合します。今回の5ページでは、HTML全体と本文にあたる[範囲](../scripts/reviewed.ts)を両方検査します。本文は台東区で `<main id="main">` から `</main>` までを含めます。国税庁では `<h1>` から、フィードバック欄を示す `<div class="contents-feedback">` の直前までです。改行やHTMLタグ、空白を変えず、HTTP圧縮を展開したバイト列を使います。
- 本文に差があれば `different-section`、本文が同じで全体に差があれば `different-wrapper`、範囲を一意に取れなければ `missing-section` を表示します。上記の3版を復元できる掲載順の差は `faqOrder` と報告し、それ以外の差があれば再確認版の検査は失敗します。本文の一致だけで新しいHTMLを承認しません。
- 画面の「台東区の資料を再確認した記録」は確認日に収録した情報を表示します。原典の現状や将来の適用を保証するものではありません。

[![ローカルの年収試算で3版を比較した画面](../docs/screenshots/ask-references.png)](../docs/screenshots/ask-references.png)

[画面操作と相談ログの再現方法](../docs/compound.md#年収から追質問と合計までを再現する)

## 手元で再現する

~~~sh
npm ci
node --test test/reviewed.test.ts test/download-diff.test.ts
node scripts/law.ts verify docs/screenshots/ask-example.json
node scripts/references.ts --review --online --content
node scripts/references.ts --salary --online --content
npm run references:verify -- --content
~~~

`--review` は上記5ページの再確認版を対象にします。`--salary --online --content` は、給与の当初の10件に対して、初回と同じファイルを `identical`、再確認版と同じファイルを `reviewed`、上記の掲載順だけが違うファイルを `faqOrder` に分けて表示します。

配信されたファイルそのものは `node scripts/references.ts --salary --online --strict` で初回と、`node scripts/references.ts --review --online --strict` で12月18日の再確認版と比較できます。12月19日の取得時点では、どちらも台東区の2件で不一致を検出して終了コード1を返しました。`npm run references:verify` は基本の資料、給与試算の資料、再確認版の順に同じオプションを適用します。3つの集合には重複があり、件数を合算できません。
