# 職場の相談を短い言葉から始める

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で、決まっていることだけを入力してください。勤務先や個人の名前、保険証の番号を入れる必要はありません。法令基準日 2026年12月18日。

| 入力例 | 画面で確認できること |
| --- | --- |
| パートの社会保険 | [どの保険か](screenshots/staff-part.png)を選び、厚生年金と雇用保険の[加入条件を比べる](screenshots/staff-compare.png)。過去の[加入記録の照会](screenshots/staff-job.png)とは区別する |
| 控除・天引き | [税の控除と給与からの差し引き](screenshots/staff-deduction.png)のどちらを知りたいか選ぶ |
| 転籍と出向 | [雇用主や契約の扱い](screenshots/staff-move.png)を確認。戸籍の転籍届とは区別する |
| 退職 | [退職のどの段階か](screenshots/staff-exit.png)を選ぶ。退職時の書類、未払いの給料、退職金の支給条件は別々に確認する |
| 年収5000万のそれぞれの税金と退職金が支給されなかったときの対応を教えて | [給与の試算と未支給の相談](screenshots/staff-salary.png)を並べる。5,000万円は給与の候補にだけ使う。退職所得に対する税額は試算しない |
| 仕事中のけが | [知りたいこと](screenshots/staff-injury.png)を選ぶ。[派遣先でのけが](screenshots/staff-agency.png)なら連絡先と会社の報告を説明し、治療費や休業の確認へ進める |

## どこまで分かるか

- 就業規則の変更、賞与、退職金、配転・出向・転籍、退職後の競業、会社の損害、派遣が禁止される業務、派遣先での災害、労災の入口の9案内を追加。[複数の相談](screenshots/staff-many.png)では同時に依頼した内容を分ける。個別の契約の効力・損害額は確定しない。
- 一つの案内を表示したとき、続けて調べられる項目があれば下に出す。たとえば[雇用保険の記録](screenshots/staff-record.png)の確認から加入条件に進む場合、前職の労働時間は転記しない。「案内に戻る」で選び直せる。
- [根拠を読む・保存する](screenshots/staff-sources.png)で条文、資料名、リンク、説明を確認できる。案内の保存ファイルには質問文を含めない。検証画面で再読込し、収録した条文と案内が一致するかを照合する。事実認定や資料の更新を自動で保証するものではない。

関連資料は[厚生労働省の労働条件変更の説明](https://roukeiseminar.mhlw.go.jp/alteration.html)、[宮城県の人事異動の相談例](https://www.pref.miyagi.jp/site/soudannqa/soudan3-5.html)、[厚生労働省の派遣の対象業務の説明](https://www.startup-roudou.mhlw.go.jp/qa/zigyonushi/pato/q12.html)、[労働者死傷病報告](https://anzeninfo.mhlw.go.jp/yougo/yougo29_1.html)を参照。[案内ごとの条項と資料](../src/consult/staff-guides.ts)も公開している。

## 開発中の確認

[単独173問・周辺157問・複合37問、選択肢と記録](../test/staff.test.ts)と[画面操作](../e2e/staff.spec.ts)を分けて検査した。周辺157問では税務、戸籍、否定、訂正などに職場の案内を誤って追加していないか、変更前の応答とも比較した。開発用に読み直した問いは初見の成績に混ぜない。

| 第8回の確認用を再使用 | [変更前](https://github.com/muratataturo/japan-law-as-code/tree/090ca0b890e9f7fb68534be7bd83e726445ee33b) | [変更後](https://github.com/muratataturo/japan-law-as-code/tree/d09ce7f724883bfdaff68b4cfdbea9f1676d1330) |
| --- | ---: | ---: |
| 単独で既存の判定や案内の組が一致 | 32 / 65 | 47 / 65 |
| うち労働 | 5 / 21 | 20 / 21 |
| うち道路 | 18 / 18 | 18 / 18 |
| 合成した二つの相談が両方一致 | 4 / 19 | 8 / 19 |
| 旧版で判定・案内を割り当てなかった問いへの判定開始 | 3 / 94 | 4 / 94 |

最後の行の増加は休憩設備の判定（miyagi-30）。当時なかった制度の追加も数え、旧版での対象外を後から正解に変更していない。天引きの意図を聞き返す例も直接回答の一致には数えない。第8回の初回用では既存の判定・案内の一致がどちらも89 / 108。これらは最終的な法律判断の正答率ではない。
