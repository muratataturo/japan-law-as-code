import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { observe } from '../checks/external/score.ts'
import { clarify } from '../src/consult/clarify.ts'
import { staffAdvice } from '../src/consult/staff-guides.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { staffRequests } from '../src/router/staff.ts'
import { begin } from '../src/consult/plan/index.ts'
import { parseVolume, volumePath } from '../src/law-volume.ts'
import { guideRecord, verifyGuide } from '../src/guide-record.ts'

// A rule starts a dialog. A guide explains what to check. A suggestion
// or a clarification is neither of these, even for the same subject.
function check(text: string, ids: string) {
  const { selected } = observe(text)
  const answers = guidesFor(text).map((g) => (g.view ? g.id + '@' + g.view : g.id))
  assert.deepEqual([...selected.map((id) => '@' + id), ...answers].sort(), ids.split('+').sort(), text)
}

const headings: Record<string, string[]> = {
  'terms-worse': [
    '労働条件の不利益変更とは',
    '雇用条件を一方的に変えられました',
    '基本給の引き下げに同意が必要ですか',
    '会社が同意なく賃金を減額した',
    '勤務先が一方的に給料を下げた',
    '就業規則で給料をカットできますか',
    '労働契約を勝手に変更できますか',
    '従業員の同意なしで給与を引き下げ',
    '労働条件の変更について教えてください',
  ],
  'award-terms': [
    'ボーナスが出ません',
    '賞与は会社の義務ですか',
    'ボーナスは必ずもらえますか',
    '賞与を請求したいです',
    '賞与が支給されなかった',
    '会社がボーナスを払ってくれない',
    '就業規則にある賞与がない',
    '年末の賞与を支払わなくてよい？',
    '賞与（ボーナス）の支給条件は？',
    '支払われない賞与',
  ],
  'retire-terms': [
    '退職金が出ません',
    '退職金を支払わないのは違法？',
    '会社から退職金を貰えない',
    '退職手当は必須ですか',
    '退職時の退職金は絶対支給？',
    '退職金制度がないと言われました',
    '退職金の支払日はいつ？',
    '退職金が払われていません',
    '退職したのに退職金を支払ってくれない',
  ],
  'staff-move': [
    '会社に転籍を強制された',
    '配置転換と転籍の違いは？',
    '同意なしに出向命令は出せる？',
    '別の会社への転籍は拒否できる？',
    '配転命令に従う義務はありますか',
    '会社の配置転換は拒否できる？',
    '在籍出向を断れますか',
    '会社からの転籍命令',
    'グループ内での転籍は本人の同意が必要ですか？',
    '出向について詳しく',
  ],
  'work-competition': [
    '競業避止義務の有効性',
    '退職後に競合他社に転職してもいい？',
    '就業規則に競業禁止条項がある。転職したい',
    '同業他社への転職禁止の誓約書',
    '競業避止の誓約書にサインしても大丈夫？',
    '退職後に同業他社で働けないと言われた',
    '競業避止義務って何？',
    '退職後も競業を禁止できる？',
  ],
  'staff-loss': [
    '会社に損害を与えたら全額弁償？',
    '業務中に会社の備品を壊した。全額弁償するの？',
    '仕事のミスで損害賠償を請求された',
    'アルバイト先のパソコンを壊した。弁償する？',
    '会社から損害賠償を請求されました',
    '会社の車を傷つけた。修理費を全額負担？',
    '失敗して勤務先に損害を与えたら',
    '従業員が会社に損害を与えた時の弁償',
  ],
  'temp-bar': [
    '派遣が禁止されている仕事は？',
    '派遣禁止の業務は何ですか',
    '派遣の適用除外業務を知りたい',
    '医療関係業務への派遣は可能ですか',
    '派遣で建設現場の仕事はできる？',
    '警備業務に派遣してもいいのですか',
    '港湾運送の仕事は派遣できる？',
    '派遣社員ができない仕事は？',
    '労働者派遣が認められない業務',
  ],
  'temp-injury': [
    '派遣社員の労災保険',
    '派遣の労災はどっちが手続き？',
    '派遣先での労災について',
    '派遣社員が労災に遭いました',
    '派遣の労災はどこに連絡すればいい？',
    '派遣先での労災事故。派遣元に報告しますか',
    '派遣中の労災は誰が担当？',
  ],
  'injury-start': [
    '労災保険とは',
    '労災の手続きについて',
    '労災の証明を書いてくれない',
    '会社は労災に協力してくれません',
    '労災保険の手続きに会社が非協力的です',
  ],
  'job-terms': [
    '雇用契約の締結時',
    '労働契約を締結する際の注意点',
    '就職するときの雇用契約',
    '労働契約書の確認について',
    '求人情報と実際の仕事が違う',
    '求人と給料が違った',
    '求人票と違う給与',
    '募集内容と実際が異なる',
    '求人広告と働く時間が違います',
  ],
  'pay-method': [
    '給与の支払い原則',
    '賃金支払の５原則',
    '給料の五原則',
    '給料支払いの基本原則',
    '給料の支払い方',
    '賃金支払の五原則について教えて',
  ],
  'labor-hotline': [
    '給料が未払いのとき',
    '未払賃金の相談先',
    '給与が払われていない',
    '給料が支払われません',
    '賃金の不払いが続いている',
    '賃金未払いです',
    '賃金の遅配',
    '給料日なのに給料が出ない',
    '給与が振り込まれなかった',
    '給料を払ってもらえません',
    '未払いの給料がある場合',
  ],
  'own-resignation': [
    '会社を辞めたいのに辞められない',
    '退職させてもらえない',
    'やめたいのにやめられない',
    '退職を認めてくれない',
    '仕事を辞めたいけど辞めさせてくれません',
    '退職したいけれど認められない',
    '退職を拒否されました',
  ],
  'dismissal-validity': [
    '仕事をクビにされた',
    '会社を解雇されました',
    '解雇への対応',
    '解雇を告げられた場合',
    '不当解雇とは',
    '解雇の有効性について',
  ],
  'leave-timing': [
    '辞める前の年休消化',
    '退職する前に有休を消化したい',
    '退職日までに有給休暇を取りたい',
    '退職前の年休取得',
    '退職時の有給休暇',
    '退職のときに残った有給は取れる？',
    '有休を消化してから退職したい',
    '退職直前に有休を使えますか？',
  ],
  'job-record': [
    '雇用保険の加入漏れ',
    '会社が雇用保険に入れてくれていなかった',
    '雇用保険に入ってなかった',
    '雇用保険が未加入でした',
    '前職で雇用保険に加入していなかった',
    '雇用保険の届出漏れを確認したい',
  ],
  'work-renewal+renewal-notice': [
    '雇い止め',
    '有期雇用の更新拒絶',
    '雇止めにあった',
    '契約社員の雇い止め',
    '有期契約の更新拒否について',
  ],
  'labor-desk@work-incident': [
    '職場の嫌がらせ',
    '会社でのいじめ',
    '勤務先のハラスメントの相談先',
    '職場のいじめ・嫌がらせ全般',
    '仕事でのハラスメント',
  ],
  '@powercheck': [
    'パワーハラスメントとは',
    '会社のパワハラ',
    'パワハラの定義とは',
    '職場でのパワハラ',
    'パワハラの判断基準',
  ],
  '@customercheck': [
    'カスハラについて',
    '顧客の迷惑行為',
    'カスタマーハラスメントの判断基準',
    '客からの嫌がらせ',
    '会社でのカスハラ',
  ],
  '@prenatal+@postpartum+@parententry': [
    '産休と育休を教えて',
    '出産と子育てのための休業',
    '産前産後休業と育児休業',
    '産休や育児休業について',
    '出産休業・育児休業',
    '産前産後の休業と育休',
  ],
  '@jobcover+pension-workplace': [
    'パートの雇用保険と厚生年金の加入要件',
    'アルバイトの厚生年金と雇用保険の適用条件',
    '雇用保険・厚生年金の短時間労働者の適用基準',
    'パートタイマーの雇用保険、厚生年金の加入条件',
  ],
  '@hours': ['時間外労働とは'],
  '@overtime': ['時間外勤務の一般論', '法定時間外労働について', '時間外勤務について教えてください'],
  '@paydeduct': [
    '給料の天引きについて',
    '賃金控除の原則',
    '給与からの差し引き',
    '給与からの控除・天引きについて',
    '給料からの天引きについて',
  ],
  '@restspace': ['職場の休憩室について', '会社の休憩室のルール', '職場の休憩室', '勤務先での休憩室の設置'],
  '@notice+dismissal-days+dismissal-validity': ['突然解雇されたら'],
  '@accassist': ['会社が労災申請してくれない'],
}

test('職場の見出しと短い相談173問。制度に沿った質問と案内を過不足なく選ぶ', () => {
  let n = 0
  for (const [ids, questions] of Object.entries(headings))
    for (const text of questions) {
      check(text, ids)
      n++
    }
  assert.equal(n, 173)
})

const adjacent = [
  '給与所得控除の額',
  '給与からの源泉徴収票の再発行',
  '年収5000万の控除',
  '基礎控除',
  '給与年収と各種税金',
  'ボーナスの税金',
  'ボーナスは社会保険料の対象？',
  '賞与と退職金の課税は同じ？',
  '賞与は消費税の仕入れ控除の対象か？',
  '退職金控除額を教えて',
  '退職手当等の受給に関する申告書を提出する場所',
  '死亡退職金が受け取れます。相続税は？',
  '退職金が支給されない場合の住民税の支払い',
  '倒産した会社の未払い退職金を立替払いできる？',
  '年末調整と賞与の支払報告書',
  '定額減税の対象に賞与が入りますか',
  '給与から引かれる住民税の通知',
  '賞与支払届の期限',
  '給与支払報告書の記載方法',
  '賞与の源泉徴収額はいくらですか',
  '自動車ローンをボーナス払いで支払う',
  'ボーナスポイントが出ない',
  'ボーナスステージの出し方',
  '学生の夏のボーナスチャンスがない',
  '宝くじで賞金を受け取った',
  'ボーナス判定の確率',
  'ボーナスが出るスロット',
  'ボーナスという言葉の意味',
  'ボーナスを英訳して',
  '退職金は聞いていない',
  '退職金の請求は不要',
  '賞与支給は除いてください',
  '給与からの天引きはいらない',
  '労災保険はいらない',
  '残業代が振り込まれなかった',
  '病院の時間外診療について',
  '図書館の時間外返却',
  '窓口の時間外に婚姻届',
  '有休の付与日数と退職金の計算例',
  '基本給の変更届の提出期限',
  '勤務先が引っ越したので給与振込口座を変更したい',
  '取引先の一方的な契約条件の変更',
  '賃貸契約を結ぶとき',
  '雇用契約書に貼る収入印紙',
  '添付した雇用契約書を翻訳して',
  '求人広告と求人票の違いは',
  '求人票と履歴書の違い',
  '求人情報と求人広告はどう違う？',
  '募集時と契約時の説明義務に違いはありますか',
  '募集要項の書き方を変える',
  '未払いの養育費の請求',
  '未払いの固定資産税があるとき',
  '退職金もボーナスも要らない',
  '雇用保険未加入でも失業手当の受給資格ある？',
  '雇用保険の対象条件',
  '雇用保険加入者の退職届の書式',
  '雇用保険が入っていなかった封筒',
  '厚生年金の照会',
  'パートで厚生年金と雇用保険の保険料はいくら',
  '国民年金と健康保険の適用範囲',
  '有給休暇と退職金を何月に計算する？',
  '退職後の年金の決まり',
  '退職時の有給休暇の買い取り',
  '解雇しない場合は？',
  '住宅の更新拒絶',
  '賃貸借契約の更新を拒否された',
  '契約社員の更新料と賃貸借の更新',
  '育児休業給付金と出産手当金',
  '産休と育休の社会保険料免除',
  '会社名の変更',
  '会社法上の競業避止義務を負う取締役',
  '取締役を退任した後の競業避止義務',
  'フリーランスの競業禁止契約',
  '競合他社の株を買う',
  '同業他社の社員と結婚',
  '競争入札の禁止',
  '競業契約ではなく秘密保持の話',
  '本籍を転籍したい',
  '家族の転籍届を出せる？',
  '転籍',
  '転籍届の署名は会社で可能か',
  '会社の人が転籍届を提出した',
  '別の高校へ転籍する時の条件',
  '役所へ出向く必要がある？',
  '出向先の住所を変更したい',
  '会社から転出届を出せと言われた',
  '在留資格変更と出向',
  '就業場所の変更を伴う転籍の登記',
  '派遣禁止業務は不要',
  '派遣で働けない外国人の在留資格',
  '短期派遣の禁止',
  '日雇い派遣はなぜ禁止？',
  '海外派遣はできない？',
  '二重派遣はなぜ禁止される？',
  '自衛隊派遣は可能？',
  '業務委託で警備業務ができる？',
  '派遣の交通費の負担',
  '労災保険料について',
  '労災保険の給付額',
  '労災の休業補償は何日から',
  '労災の時効は？',
  '労災事故で亡くなった場合の遺族給付',
  '会社の車で人身事故を起こし交通事故の損害賠償を請求された',
  '自分の車を会社に壊された。修理費は会社の全額負担？',
  '社長が取引先に損害を与えた',
  '契約違反の賠償責任',
  '損害賠償って何？',
  '会社にパワハラで損害賠償請求したい',
  '会社が私の備品を壊しました。弁償してほしい',
  'ハラスメントの事例を英文にしてください',
  '近所の嫌がらせ',
  '会社でいじめ防止の講演を依頼したい',
  '学校でのいじめ',
  '顧客の迷惑行為の動画を編集して',
  '退職したいのにできないときの例文は？',
  '海外の会社が退職金を払ってくれません',
  '国家公務員の退職手当がもらえない',
  'パワハラではなく労災手続きの入力方法',
  '他社の休憩室を清掃する契約について',
  '休憩室で有給について話した',
  '会社の出産祝い金は何日で出る',
  '退職金と賞与の所得税はそれぞれいくら？',
  '退職金と賞与と給与の合計にかかる税金',
  '退職金と税金',
  '賞与は不要、給料の税金だけ',
  'パワハラとカスハラは聞いていない',
  '残業代と賞与にかかる税金',
  '職場のハラスメントとパワハラ対策の研修資料を作って',
  '時間外労働と休憩室について外国法で教えて',
  '派遣業務の禁止例を英訳して',
  '退職のときの給料の所得税',
  '年収5000万の税金とボーナス',
  '転籍と戸籍の違いは？',
  '会社の出向先に出向くときの交通費の扱い',
  '出向と転籍は聞いていない',
  '労災保険とは関係ない交通事故',
  '退職金や賞与の源泉徴収額',
  '会社に損害を与えたわけではありません',
  '退職時に残った有給休暇の買い取りと税金',
  '入社時の健康診断ではなく特定健診が必要？',
  '雇用保険は未加入ではなく加入したときの手続きです',
  '会社の備品を壊しました。別件で、修理費を請求したい。',
  '退職金はありませんでしたがすでに合意済みなので質問はありません',
  '給料を払ってくれないわけではない',
  '業務中に車をこすった。取引先の修理費を弁償する？',
  '職場の嫌がらせではなく学校での問題',
  '年収5000万の税金と退職金を合算したら？',
  '時間外労働、休日労働を含む割増賃金は？',
  '支払われなかった退職金ではなく賞与の税金だけです',
  '会社で壊した自分のパソコン。修理費を請求できる？',
  '給料からの天引きとは別に所得税額を計算して',
  '年収5000万の税金と退職金の税額、パワハラは無関係',
  '給与の天引き、年金からの天引きの違いは？',
  '退職するときの給料とボーナスの課税時期',
  '保険料は賞与と退職金からも引かれますか',
  '退職金の支払義務は聞いていません',
  '会社の車を壊された。全額弁償してもらえますか',
]
test('周辺157問。税金、競業主体、転籍届、訂正や別件で労働の話を足さない', () => {
  assert.equal(new Set(adjacent).size, 157)
  for (const q of adjacent) {
    const { rules, guides, omit, pension, harassment } = staffRequests(q)
    assert.deepEqual([...rules, ...guides, ...omit], [], q)
    assert.equal(pension || harassment, false, q)
    assert.deepEqual(
      guidesFor(q)
        .filter((g) => Object.hasOwn(staffAdvice, g.id) || g.id === 'job-record')
        .map((g) => g.id),
      [],
      q,
    )
  }
})

const mixed = [
  ['@salary+retire-terms', '年収5000万のそれぞれの税金と退職金が支給されなかったときの対応を教えて'],
  ['@salary+award-terms', '年収5000万円の税金と賞与をもらえない場合'],
  ['@salary+leave-timing', '退職前の有休消化と、年収5,000万円の手取りについて'],
  ['@salary+job-record', '年収5000万の所得税・住民税と雇用保険の加入漏れについて'],
  ['@salary+job-terms', '年収5000万の税金と労働契約の注意点'],
  ['@salary+@powercheck', '年収5000万の税金とパワハラ'],
  ['@salary+@customercheck', 'カスハラについて。年収5000万の税金も教えて'],
  ['@salary+@overtime', '時間外勤務と年収5000万の税金を教えてください'],
  ['@salary+@paydeduct', '年収5000万の税金と給与からの天引きのルール'],
  ['@salary+@jobcover+pension-workplace', 'パートの雇用保険と厚生年金の加入条件と年収5000万の税金'],
  ['@salary+retire-terms+award-terms', '年収5000万の税金。退職金が出ない。ボーナスもない。'],
  ['@salary+@examtime+award-terms', '年収5000万の税金と会社の定期健康診断はいつ？賞与が未払いです'],
  ['@jobcover+pension-workplace+@exampart', 'パートの雇用保険と厚生年金の加入条件、健康診断の対象かも教えて'],
  ['@paydeduct+@premium', '給料の天引きと残業代の割増率'],
  ['award-terms+retire-terms+leave-timing', '退職金と賞与を払ってもらえません。退職前の有給も使える？'],
  ['award-terms+retire-terms+job-record', '退職金も賞与もない。雇用保険も入っていなかった'],
  ['staff-loss+pay-method@work-offset', '仕事中のミスで会社の車を傷つけた。弁償と給料の天引きは？'],
  ['@overtime+@powercheck', '時間外労働とパワハラについて'],
  ['@powercheck+@customercheck', '職場のパワハラ、カスハラについて'],
  ['@powercheck+@customercheck', 'パワーハラスメントとカスタマーハラスメントの定義を教えて'],
  ['@overtime+@restspace', '休憩室と時間外労働の原則'],
  ['@restspace+@paydeduct', '会社の休憩室、それと賃金控除について'],
  ['terms-worse+job-terms', '求人票と違う給料。会社が一方的に基本給を減らせる？'],
  ['temp-injury+temp-bar', '派遣禁止業務と派遣社員の労災保険'],
  ['job-terms+staff-move', '就職時の労働契約と出向・転籍の違いについて'],
  ['work-competition+retire-terms', '退職金が出ない。競業避止義務って何？'],
  ['labor-hotline+pay-method', '賃金支払いの5原則と未払いの給料について'],
  ['labor-hotline+job-record', '賃金未払いと雇用保険の加入漏れ'],
  ['pay-method+@finalpay+leave-timing', '退職のときの年休消化と未払い賃金について'],
  ['leave-timing+@exitproof', '退職前の有給消化と退職証明書の請求について'],
  ['@jobcover+job-record', '雇用保険に加入していなかった。今後の加入条件は？'],
  ['@examreport+@restspace', '会社の休憩室と常時50人の職場で定期健診の結果報告は必要？'],
  ['@premium+@overtime', '時間外労働の上限と残業代の割増率は？'],
  ['@prenatal+@postpartum+@parententry+@salary', '産休と育休について。年収5000万の税金は？'],
  ['@paydeduct+@powercheck+@customercheck', 'パワハラとカスハラと給料の天引きについて教えて'],
  ['@powercheck+@overtime+@salary', '年収5000万の税金、時間外労働、パワハラの定義を知りたい'],
  ['@salary+@restspace+job-record', '雇用保険の加入漏れと年収5000万の税金と職場の休憩室のルール'],
]
test('異なる分野、併記、手続きの違い37問。年収は別件の時間や金額に使わない', () => {
  assert.equal(mixed.length, 37)
  for (const [ids, q] of mixed) {
    check(q, ids)
    if (!ids.includes('@salary')) continue
    const first = begin(q)
    assert.equal(first.kind, 'plan', q)
    for (const item of first.plan.items) {
      assert.deepEqual(item.session.facts, item.session.rule.id === 'salary' ? { gross: 50000000 } : {}, q)
    }
  }
})

const expected: [string[], string[]][] = [
  [
    ['控除・天引き', '控除って', '天引きについて教えて', '天引きと控除'],
    ['@paydeduct', '@salary', 'resident-salary'],
  ],
  [
    ['損害賠償', '違約金と損害賠償', '弁償について', '損害の弁償'],
    ['staff-loss', '@workpenalty', '@cancellation'],
  ],
  [
    ['残業', '残業について教えてください', '時間外の仕事'],
    ['@overtime', '@premium', 'labor-hotline'],
  ],
  [['残業時間'], ['@weekextra', '@paymonth', '@premium', '@overtime']],
  [
    ['退職', '退職手続き', '仕事を辞めるとき', '退職の手続', '会社を退職するとき'],
    ['own-resignation', 'leave-timing', '@finalpay', 'retire-terms', 'notice-arrival', '@exitproof'],
  ],
  [
    ['仕事中のけが', '仕事でけがをした', '職場の怪我', '会社でケガをしました'],
    ['@accmed', '@accdays', '@accassist', 'temp-injury'],
  ],
  [
    [
      '雇用保険',
      '雇用保険の手続き',
      '失業保険の手続き',
      '雇用保険について',
      '雇用保険の申請',
      '失業手当の手続きは？',
    ],
    ['apply-job+apply-papers', '@jobcover', 'job-record', '@jobenter', '@jobqual', '@jobdays'],
  ],
  [
    ['労働相談', '仕事の悩み', '会社でのトラブル', '職場の相談先'],
    [
      'labor-desk@work-incident',
      'labor-hotline',
      'job-terms',
      'terms-worse',
      'dismissal-validity',
      'renewal-notice+work-renewal',
    ],
  ],
  [
    ['労働時間', '働く時間', '勤務時間について', '会社の労働時間'],
    ['@break', '@overtime', '@premium', '@jobcover+pension-workplace'],
  ],
  [
    ['パートの社会保険', 'パートタイム労働者の社会保険', 'アルバイトの社保', '短時間で働く人の社会保険'],
    ['pension-workplace', 'employee-record', '@jobcover', '@jobcover+pension-workplace'],
  ],
]
test('論点が分からない短い相談。どの選択肢からも表示どおりの内容に進める', () => {
  let n = 0
  for (const [texts, destinations] of expected) {
    for (const [i, text] of texts.entries()) {
      const step = clarify(text)
      assert.equal(step?.subject, 'staff', text)
      assert.deepEqual(observe(text).selected, [], text)
      assert.deepEqual(guidesFor(text), [], text)
      assert.equal(step!.options.length, destinations.length, text)
      if (i) continue
      for (const [k, o] of step!.options.entries()) {
        assert.ok(o.hint.trim() && o.label.trim())
        check(o.question, destinations[k])
        n++
      }
    }
  }
  assert.equal(n, 43)
})
test('十の案内の見出し・注記・公的資料は保存した案内と一致し、別の職場の例を混ぜたら止める', async () => {
  assert.equal(Object.keys(staffAdvice).length, 10)
  for (const [id, g] of Object.entries(staffAdvice)) {
    const r = await guideRecord(id, async (v) => parseVolume(readFileSync(volumePath(v), 'utf8')))
    assert.equal(r.guidance.answer, g.steps.map((x) => x.join('　')).join('\n'))
    assert.equal(r.guidance.limit, g.limit)
    assert.equal(r.references.length, g.refs.length)
    assert.ok(r.references.length && r.sources.length)
    assert.equal(new Set(g.steps.map((x) => x[0])).size, g.steps.length)
    assert.equal(g.steps.length, id === 'staff-loss' || id === 'award-terms' ? 4 : 3)
    const altered = structuredClone(r)
    altered.guidance.answer += '他の事業場にもそのまま適用します。'
    assert.equal(
      await verifyGuide(altered, async (v) => parseVolume(readFileSync(volumePath(v), 'utf8'))),
      false,
    )
  }
})

const conversations: [string, string][] = [
  ['terms-worse', '賃金を引き下げると社長に言われ、納得できません'],
  ['terms-worse', '来月から基本給を減額するそうです。労働者の同意はいる？'],
  ['terms-worse', '会社から給料を減らすと通告されました'],
  ['terms-worse', '社長が給与カットを言い渡した。拒める？'],
  ['terms-worse', '人事から賃下げの連絡。どうしたら？'],
  ['award-terms', 'ボーナスを突然減らされた'],
  ['award-terms', '賞与が減額された。認められる？'],
  ['award-terms', '会社の業績でボーナスをカットされそう'],
  ['terms-worse+award-terms', '給料もボーナスも勝手に下げると言われた'],
  ['terms-worse+award-terms', '会社が給料カットを通告。ボーナスの減額もできる？'],
  ['job-terms', '入社したのに仕事内容を何も聞かされていません'],
  ['job-terms', '仕事の内容について説明がありませんでした'],
  ['job-terms', '雇用主から勤務地も業務内容も知らされなかった'],
  ['staff-loss', '仕事で客先の機械を壊した。全額を会社に弁償する必要ある？'],
  ['staff-loss', '勤務先が取引先に支払った損害賠償の全額を私に請求した'],
  ['staff-loss', '得意先の商品を壊しました。会社に全額払いますか'],
  ['staff-loss', '私が顧客に与えた損害を勤務先に全額支払うの？'],
  ['staff-loss+pay-method@work-offset', '配送でお客様の店舗を破損し、会社が修理代を給料から引くそうです'],
  ['@powercheck', '職場でいうパワーハラスメントとはどのようなもの？'],
  ['@powercheck', '何をパワハラといいますか'],
  ['@reportharm+labor-desk@work-incident+labor-desk@work-resign', 'セクハラの相談をしたら退職に追い込まれた'],
  ['@reportharm+labor-desk@work-incident', '上司のパワハラを窓口に相談。問題児扱いされ、辞めざるをえません'],
  ['side-work', '勤務先の就業規則で副業禁止。夜にバイトをしても良い？'],
  ['side-work', '会社が兼業を全面禁止するのは有効？'],
  ['side-work', '副業を始めるのに会社の許可が要る？'],
  ['side-work', '副業は会社へ届け出る必要がありますか'],
  ['side-work', '終業後に他社で働くには就業規則の届出が必要？'],
  ['@salary+side-work', '年収5000万の税金と会社での副業禁止が有効かを知りたい'],
  [
    '@powercheck+@reportharm+labor-desk@work-incident',
    '職場のパワハラの定義と、通報した後に辞めさせられた件を教えて',
  ],
  ['terms-worse+award-terms', '社長が社員の給与と賞与を引き下げると発表。個別合意は必要ですか'],
  ['@salary+side-work', '年収5000万円で税金と、副業を禁止されている会社での届出について'],
  ['award-terms', '勤務先が賞与を減らす根拠を示してくれない'],
  ['@salary+side-work', '夜に副業をする際、会社の就業規則と税金の両方を確認したい。年収は5000万'],
  ['staff-loss', '勤務先から損害賠償を求められました。営業中のミスで取引先の物を壊しました'],
  ['terms-worse+award-terms', '会社が賃金と賞与をカットすると通知した。黙って従う必要は？'],
]
test('勤務先からの通告、取引先への損害と相談後の扱いを聞き分け、別の目的も残す', () => {
  for (const [ids, q] of conversations) {
    check(q, ids)
    check(q.replaceAll('。', '。 ').replaceAll('？', '?'), ids)
  }
})

const exclusions = [
  '来月から給与所得控除が減るって本当？',
  '最低賃金が下がるというニュース',
  '基本給が下がった後の保険料',
  '今年の賞与支払届に書く額を減らしたい',
  'カードのボーナス払いを減額する',
  '商品のボーナスポイントが減った',
  '年末の賞与から所得税が引かれた',
  '賞与減額の話は不要',
  '給料を下げられたわけではありません',
  '賃金を引き下げるという文章を英訳して',
  '会社の給料が増えると住民税は？',
  'バイトでお客様に商品を壊された',
  '配送業者がうちの会社の商品を壊しました。全額請求するには？',
  '取引先への請求書の書き方',
  '委託で仕事を受けたが業務内容の詳しい説明がなかった',
  '客先で事故を起こした会社の自賠責保険',
  '副業の住民税は会社にばれる？',
  '兼業の確定申告が必要ですか',
  '公務員の副業許可',
  '副業ができる会社の求人を探して',
  '勤務先が兼業を禁止していません',
  '勤務先の副業禁止については聞いていない',
  '副業禁止という言葉を英訳して',
  '仕事の内容を履歴書にどう書く',
  '上司にセクハラを相談したら退職する必要はないと言われた',
  'パワハラとはどのようなものかをテーマにした研修動画を作って',
  '社外の副業禁止についての海外勤務の英訳',
  '賞与が下がった。税金は？',
  '会社に副業が知られるか税の手続を知りたい',
  '副業のために必要な開業届の提出先',
  '就業規則では副業は禁止されていません',
  '副業禁止とは言われていない',
  '会社から兼業を認められた。保険はどうする？',
  '会社の備品を取引先に壊された。賠償金はいくら取れる？',
  '取引先が私の会社に損害賠償を請求。どんな書類が必要ですか？',
  '会社の顧客データ漏えいによる損害賠償の総額を知りたい',
  '勤務先の賃金カットはなかった',
  '再雇用で給与が減額された場合の傷病手当金に影響は？',
  '賞与が減額されると健康保険料はどうなりますか',
  '再就職で賃金を減額された際の雇用継続給付金の扱いを教えて',
  '上司から給与が減額されたときの所得税の説明を聞いた',
  '賞与の減額はしないそうです',
  '仕事の内容の説明はされていました',
  '職場で嫌がらせがあり、ハラスメントの窓口に相談。家族が別の職場で退職に追い込まれた',
  '会社でのパワハラを相談したが、退職を迫られたわけではない',
]
test('賞与払い、相手の過失、否定、別人の退職、税の届出から勤務条件を推測しない', () => {
  for (const text of exclusions) {
    const rejected = new Set(['terms-worse', 'award-terms', 'job-terms', 'staff-loss', 'side-work'])
    const guides = guidesFor(text)
    assert.deepEqual(
      guides.filter((g) => rejected.has(g.id) || g.view === 'work-resign').map((g) => g.id),
      [],
      text,
    )
    assert.deepEqual(
      observe(text).selected.filter((id) => ['powercheck', 'reportharm'].includes(id)),
      [],
      text,
    )
  }
})

test('従業員が取引先に与えた損害と、賃金からの控除を分けて保存する', async () => {
  const find = async (v: Parameters<typeof volumePath>[0]) => parseVolume(readFileSync(volumePath(v), 'utf8'))
  const loss = await guideRecord('staff-loss', find)
  assert.match(loss.guidance.answer, /求償/)
  assert.match(loss.guidance.answer, /一方的/)
  assert.match(loss.guidance.limit, /負担割合/)
  assert.ok(await verifyGuide(loss, find))
  const other = await guideRecord('side-work', find)
  assert.ok(await verifyGuide(other, find))
  assert.equal(await verifyGuide({ ...loss, references: other.references }, find), false)
  assert.equal(await verifyGuide({ ...loss, sources: other.sources }, find), false)
})
