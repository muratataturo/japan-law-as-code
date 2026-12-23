# 手続名が抜けた質問を続ける

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask) に「住所変更は今すぐやる必要がありますか？」と入力します。引っ越した日、住所や氏名を聞く前に、免許の記載事項か、住民票の届出かを確かめます。候補にない場合は「ほかの手続」で元の文章を書き直せます。選び直すと、前に選んだ制度で入力した内容を新しい判定に使いません。

![免許、同じ市区町村、別の市区町村を並べた聞き返し](screenshots/procedure-address.png)

[スマホでの選択肢](screenshots/procedure-address-narrow.png)は、見出しと説明を一緒に読めるよう1列にしています。選んだ後は上に質問を表示します。相談文そのものを根拠ファイルに書き出しません。

## 窓口の手続と法令の条件を分ける

| 試す質問 | 確かめること | 画面 |
| --- | --- | --- |
| 普通車と軽自動車で、手続はどう違う？ | 車庫の書類の比較、届出の要否、適用される区域のどれか。車種以外の情報は推定しません。 | [選択肢](screenshots/procedure-car.png)・[二つの手続](screenshots/procedure-garage.png) |
| 他県の申請用紙を使っていい？ | どの書類かを確認し、車庫証明なら[山口県警の案内](https://www.pref.yamaguchi.lg.jp/site/police/11175.html)で用紙の様式と交付後の誤記の扱いを確認します。 | [用紙と訂正](screenshots/procedure-office.png) |
| 更新と住所変更をまとめられる？ | 運転免許を選ぶと、[群馬県警の手続例](https://www.police.pref.gunma.jp/28667.html)と速やかな届出の原則を表示します。転居を伴わない合併による表示の変更は別に扱います。 | [同時手続](screenshots/procedure-move.png)・[市町村合併](screenshots/procedure-merge.png) |
| 海外に住んでいるけど、更新できる？ | 運転免許の一時帰国中の更新と、出国前の期間前更新を分けます。[警察庁](https://www.npa.go.jp/policies/application/license_renewal/living_abroad.html)の案内に沿って、住所地・本人の申請・対象外の場合を表示します。 | [聞き返し](screenshots/procedure-renew.png)・[一時帰国](screenshots/procedure-away.png) |
| 再交付を本人以外が申請できる？ | 免許証の再交付と住民票の写しの代理請求を区別します。運転免許では本人確認、使用中の証書、地域の取扱いを案内します。 | [書類を確認](screenshots/procedure-reissue.png) |
| 免停中の運転免許更新に必要なものは？ | 更新できる場合と運転できる状態を混同しません。通常の手続と異なる書類や、交付の時期は地域を明記して案内します。 | [停止中の例](screenshots/procedure-license.png) |

## 駐車と車検で、知りたい要点を先に読む

- [車検拒否の照会](screenshots/procedure-inspect.png)では、対象になる条件、窓口、納付の証明を分けます。電話で照会できるかを聞かれたら[群馬](https://www.police.pref.gunma.jp/28638.html)・[福岡](https://www.police.pref.fukuoka.jp/kotsu/koshi/chusya/017.html)の方法、半券をなくした場合は[大阪](https://www.police.pref.osaka.lg.jp/tetsuduki/hochiihan/5000.html)などの納付・徴収済確認書を先に出します。ここでは個々の車の情報を照会できません。
- [2種類の納付書があるとき](screenshots/procedure-bill.png)は、同じ違反の運転者と車の使用者に別々の書面が届く場面と、両方をすでに納めた場面を区別します。いつの違反か、誰宛てかは手元の書面で確認します。
- [私道を車庫にする相談](screenshots/procedure-way.png)では、私有や近隣の同意から道路外とは判定しません。移転登録の相談でも、家族で同居していることから車の使用の本拠や保管場所が同じとは扱いません。
- 要点の表示順を変えても、元の項目・法令・資料をすべて保持します。「根拠を読む・保存する」から、引用条項、該当資料と適用範囲を確認できます。

## 評価を読み分ける

[第9回の初回評価](ninth-policy.md)の後、誤りを読んで改善しています。下表は既知の質問を再実行した開発用の値です。異なる発行元での初見精度を示しません。[判定前に固定した基準](https://github.com/muratataturo/japan-law-as-code/tree/206701fac38d7dd4ad45f4746c99297f433c5121/checks/external)は変更していません。

| 道路・交通の既知の質問 | [変更前](https://github.com/muratataturo/japan-law-as-code/tree/ca746595fefead4c1ee5874c20d4918ced8c50a5) | [変更後](https://github.com/muratataturo/japan-law-as-code/tree/3b481d52325cead49aaa39776b1123e025f94fa2) |
| --- | ---: | ---: |
| 必要な判定・案内の組が一致 | 9 / 16 | 15 / 16 |
| 入力と空欄まで一致 | 8 / 16 | 15 / 16 |
| 何を補うか聞き返せた | 13 / 25 | 24 / 25 |
| 当時の対象外で、判定も案内も開かなかった | 16 / 17 | 13 / 17 |
| 当時の対象外で判定を始めた | 1 / 17 | 0 / 17 |

残る不一致は、市町村合併について一般の記載事項変更から専用の説明に変わった1件です。申請名がないまま日本の免許の残存期間だけを述べた1件では、まだ必要な聞き返しがありません。当時の対象外のうち、期限経過で登録できない場合の車庫証明、免許停止中の更新、県外住所のままの再交付、代理返納の4件では現在、地域を限定した案内を表示します。これらを一致に付け替えていません。全5分野の初回用質問では、入力までの一致が41/90から48/90、聞き返しが19/39から30/39、合成した2問で両方の入力まで一致したものが8/45から13/45でした。

再現には `npm run external:ninth:practice` を使います。[単体テスト](../test/procedure-choice.test.ts)は言い換えや誤起動しやすい別の制度、[画面テスト](../e2e/procedure-choice.spec.ts)は幅320px以上、キーボード、選び直し、保存した説明と出典を検査します。
