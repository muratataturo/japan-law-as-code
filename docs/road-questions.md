# 道路の質問を一度に聞く

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)に、次のように入力できます。法令基準日は2026年12月18日です。

| 乗り物が不明なとき | 三つの行為について聞いたとき |
| --- | --- |
| ![歩道を通れるか質問し、自転車・徒歩・別の状況を選ぶ画面](screenshots/bike-choice.png) | ![スマホ・イヤホン・傘を一画面で読む](screenshots/bike-answers.png) |

**子供も歩道を通れますか？**　徒歩を選ぶと歩行者の通行場所、自転車を選ぶと[普通自転車の歩道通行の条件](road.md)を確認します。同乗する子の年齢を運転者の年齢に入れません。違う状況なら元の質問を編集できます。

**自転車は車道を走らないといけない？ 青切符は何歳からで、反則金はその場で払うの？**　車道通行の原則と納付場所の案内に加えて、歩道を走れる条件、青切符の年齢要件を個別に確認できます。納付だけを聞いたときは年齢を聞きません。[警察庁の制度案内](https://www.npa.go.jp/bureau/traffic/bicycle/portal/system.html)と[詐欺への注意喚起](https://www.npa.go.jp/bureau/traffic/shidou/fraud-alert.html)を参照しています。

**自転車の走行中にイヤホンとスマホのナビは使っていい？ 傘も固定できる？**　それぞれの要点を表示します。個別に開くと注意点、[道路交通法](https://laws.e-gov.go.jp/law/335AC0000000105)の条文と[警察庁のFAQ](https://www.npa.go.jp/bureau/traffic/bicycle/portal/faq.html)などが読めます。都道府県の規則、見通しや聞こえ方で結論が変わるため、製品名や装着方法で違反の有無を決めません。

**道路が陥没して事故を起こしました。警察への報告は？**　救護と事故の報告、道路の損傷の連絡先を両方開きます。事故は警察、道路の損傷は[道路緊急ダイヤル](https://www.mlit.go.jp/road/dia/)と連絡先が異なります。画面からの通報はできません。賠償責任や過失割合は判定しません。

## 何を記録し、どこまで検査したか

「案内と根拠を保存」で本文・適用範囲・根拠の条項と法令履歴ID・出典情報を保存できます。入力した質問は含みません。[履歴](https://muratataturo.github.io/japan-law-as-code/#logs)に読み込むか `npm run guide:verify -- ファイル名.json` で収録版と照合できます。照合は個別の結論の正しさを保証しません。

[初見での記録](external-second-results.md)を確定した後で、同じ20問を使って[案内24件](../src/consult/road-guides.ts)と[聞き返し](../src/consult/clarify.ts)を整えました。12問には関連項目を直接提示し、8問は自転車を選択した後の関連項目を確認しました。8問の選択はテストで指定しています。利用者が実際に選べた割合や、新しい質問への正答率は測っていません。

- [再利用した20問の検査](../test/road-sample.test.ts)は、[外部FAQの取得手順](external-second-results.md)の後に `VERIFY_SECOND=1 node --test test/road-sample.test.ts` で実行します。第2回に固定した期待値は変更しません。
- [独自の言い換えと反例](../test/road-guidance.test.ts)は `node --test test/road-guidance.test.ts` で実行できます。通勤という背景に続き勤務先でのイヤホン利用を聞く例、事故後の健保照会、地域や乗り物が異なる場合も含めています。
- [画面の検査](../e2e/road-guidance.spec.ts)は聞き返しの選び直し、要点の一括・個別の開閉、保存したJSONの照合、計算との併記、緊急時の表示を対象にします。
- `npm run guides:verify` は[出典ファイルの記録](../data/guide-links.lock.json)と配信内容を照合します。[掲載箇所だけを記録した出典](../data/guide-locations.json)はファイルの照合件数から除いています。

## 道路を管理する人への相談

- 「案内標識と信号機を設置してもらうにはどこに相談？」で、[案内標識](https://www.mlit.go.jp/road/soudan/soudan_04a_06.html)の要望は道路管理者、[信号機や規制標識](https://www.mlit.go.jp/road/soudan/soudan_04b_02.html)の要望は警察、と別の窓口を示します。
- 「落下物の回収は誰が担当？」のような[維持管理の分担](https://www.mlit.go.jp/road/soudan/soudan_08b_05.html)と、[道路の異状を見つけたとき](https://www.mlit.go.jp/road/dia/)を区別します。事故対応を伴う場合は救護・通報の案内を先に表示します。
- [乗り入れのための道路工事](https://www.mlit.go.jp/road/soudan/soudan_08b_07.html)、[物件の占用](https://www.mlit.go.jp/road/senyo/01.html)、[道路の使用](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/road_permission.html)の手続を複数表示できます。現地の管理者や許可の可否、現在有効な交通規制までは判定しません。

[第3回の初見記録](external-third-results.md)の後で[案内6件](../src/consult/road-services.ts)を追加しました。`road-3550` は事前に通報と改善相談の両方を正解にしましたが、[当該設問の回答](https://www.mlit.go.jp/road/soudan/soudan_08b_13.html)に沿って破損の通報だけを案内します。後の再検査でも当初の期待値を変えず、不足1件として扱います。

資料を追加する際は `npm run guides:extend` で新しいURLだけを取得できます。既存のURLや表題の変更、削除は受け付けません。全件の配信内容の照合には `npm run guides:verify` が必要です。
