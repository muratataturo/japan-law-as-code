# 駐車監視員の資格と放置車両の確認事務

[相談する](https://muratataturo.github.io/japan-law-as-code/#ask)で、手続の種類と対象者を分けて確認できます。法令の基準日は2026年12月18日です。標章を取り付けられた方は[放置違反金](parking.md)へ、運転者の青切符については[反則金](payment.md)へ進めます。

## 資格者証をなくしたら

> 駐車監視員の講習修了証明書と認定書のどちらかを紛失しました

「紛失した」は共通の条件として残し、どの書類かを聞きます。書類の名称が分からなければ保留できます。選び直したときは、以前の書類について答えた内容をそのまま引き継ぎません。

![紛失した書類の種類を確認する画面](screenshots/warden-both.png)

| 書類 | なくした場合 | 記載事項が変わった場合 |
| --- | --- | --- |
| 駐車監視員資格者証 | 交付した公安委員会に再交付を申請 | 書換えを申請。住所の変更だけで記載事項が変わったとは扱わない |
| 講習修了証明書・認定書 | その書類を交付した公安委員会に再交付を申請 | 亡失・滅失の規定だけでは判断を保留 |

根拠は[道路交通法51条の13](https://laws.e-gov.go.jp/law/335AC0000000105/20261218_508AC0000000098)と[確認事務の委託の手続等に関する規則9、10、13条](https://laws.e-gov.go.jp/law/416M60400000023/20261001_508M60400000021)です。破損や複数の事情がある場合は交付元に確認してください。

### 写真が1枚と2枚で違うのはなぜ？

駐車監視員資格者証の書換え・再交付について、**規則13条3項は2枚**です。[群馬県警のQ7・Q8](https://www.police.pref.gunma.jp/28638.html)では1枚と案内しています。一方、[同県警の再交付手続](https://www.police.pref.gunma.jp/28641.html)と大阪府警の[再交付](https://www.police.pref.osaka.lg.jp/tetsuduki/hochisharyo/shikakushasho/12944.html)・[書換え](https://www.police.pref.osaka.lg.jp/tetsuduki/hochisharyo/shikakushasho/12945.html)は2枚です。相違の理由は資料から確定できません。画面では根拠を併記し、交付元で取扱いを確認するよう案内します。修了証明書や認定書にこの枚数を使いません。

| [再交付の設例と判定ログ](https://muratataturo.github.io/japan-law-as-code/#logs/public/wardendoc-lost) | 資料の違いを直接質問した場合 |
| --- | --- |
| ![写真の寸法・枚数と異なる出典](screenshots/warden-lost.png) | ![規則と案内の相違を根拠とともに表示](screenshots/warden-proof.png) |

## 受講、交付、仕事の条件を区別する

「17歳で駐車監視員資格者証を取得できますか？」は交付時の満年齢で判断できます。18歳以上なら、修了・認定や欠格事由などを続けて確認します。[群馬県警Q2](https://www.police.pref.gunma.jp/28638.html)に記載された勤務条件を全国の資格者証の年齢上限にはしません。受講日程、申込期限、受講料、勤務条件は各実施地や採用先で確認してください。

| 資格者証の交付 | 講習の内容・考査 |
| --- | --- |
| ![年齢で条件に届かず、未入力を明示](screenshots/warden-age.png) | ![時間、学習内容、試験の地域例](screenshots/warden-class.png) |

「交通違反の取締り事務を通算3年。駐車監視員の認定審査に進めますか？」では、[認定のための経歴](https://www.keishicho.metro.tokyo.lg.jp/tetsuzuki/kotsu/chusha_kanshiin/nintei.html)を選んで年数を確かめます。確認事務の管理・監督と取締り事務の年数を足しません。これと同等以上の経歴か、必要な技能・知識を有するかは公安委員会の審査に残します。

![経歴ごとに3年と5年を分け、質問から拾った数値を表示](screenshots/warden-years.png)

[資格者証の紛失と年収5,000万円の税金](https://muratataturo.github.io/japan-law-as-code/#results/compound/warden-sum)を一緒に質問できます。書類の種類と紛失を再交付の条件にし、給与額は給与の試算にだけ使います。

![給与の内訳と資格者証の紛失の両方を聞くとき](screenshots/warden-salary.png)

## 受託法人と現場の駐車監視員

[登録を受ける法人](https://www.police.pref.gunma.jp/site/police/28639.html)の要件と、確認事務を行う駐車監視員の選任・表示・記章・携帯義務を分けています。登録を受けるだけで委託が決まるわけではありません。[活動内容](https://www.keishicho.metro.tokyo.lg.jp/kotsu/torishimari/ihan/hochi.html)、検査・取消しも別に案内します。標章の効力、個別の命令の妥当性、採用の見通しは判定しません。

![登録後の是正・検査・取消しの区別](screenshots/warden-watch.png)

## 検査と限界

- [6ルール](../src/rules/warden.ts)と[65事例](../src/examples/warden.ts)を追加。うち10件は公的な案内に条件を補って作った設例です。個人の相談記録ではありません。
- [16,058通り](../checks/warden.ts)には不明な区分、未回答、年数の境界、欠格事由、書類の違いを含みます。22通りの意図的な判定変更をテストで検出しました。
- [Leanで24定理](../proofs/JapanLaw.lean)を証明し、個別条件を[5,917行照合](../scripts/proofs.ts)しました。形式化した条件が対象です。法解釈、写真や申請者の適格性、自然文の読取りまでは証明していません。
- [自然文](../test/warden.test.ts)、[画面](../e2e/warden.spec.ts)、[複合18件](../checks/compound-journeys.ts)とその表記の差71件で検査。第9回の[初回に得た値](ninth-sample.md)は固定しました。確認済みの質問を再び通した結果は、初見の精度に数えません。
