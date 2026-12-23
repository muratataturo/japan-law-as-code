import test from 'node:test'
import assert from 'node:assert/strict'
import { observe } from '../checks/external/score.ts'
import { begin } from '../src/consult/plan/index.ts'
import { readRequests } from '../src/consult/plan/requests.ts'
import { guidesFor } from '../src/consult/guides.ts'
import { missingDetails, detailQuestion } from '../src/consult/missing-details.ts'
import { claimForms, claimAnswer, claimTitle } from '../src/consult/life-guides.ts'
import { lifeRequests } from '../src/router/life.ts'
import { overview } from '../src/consult/plan/overview.ts'

// Development cases. Keep a second set of similar questions that must not
// start these workflows. No estimates of unseen accuracy use these cases.
const targets: Record<string, string[]> = {
  '@moving-early': ['新しい家に住む前に住民票だけ先に移したい', '来月から住む新居に先に住民票を移せますか？'],
  movein: ['引っ越し前に転入の手続きはできる？', '別の市から引っ越す前に転入届を出したい'],
  movewithin: ['住み始める前に同じ市内の転居届を出したい'],
  moveout: [
    '来週市外に引っ越します。前もって転出の手続きを済ませてもいい？',
    'あらかじめ転出届は出してもいいですか？',
  ],
  '@move-online': [
    '別の町に引っ越してしまった。役所に行けず転出届を出せない。',
    '転出の手続きのために今の自治体の窓口に行けません。',
  ],
  '@moving-mail': ['会社の都合で引っ越しました。転出届は郵送が可能ですか', '転出の手続きを郵便でしたいです'],
  '@moving-wedding': [
    '婚姻届と転入届は同時に出せますか？',
    'どちらを先にするのがいい？ 結婚の届と転入の手続きです。',
  ],
  childrequest: [
    '赤ちゃんが生まれました。児童手当を受け取るには？',
    '息子が生まれた時に児童手当をもらうには何が必要？',
  ],
  '@child-add': [
    '児童手当を受給中です。次の子が生まれたらいつまでに手続き？',
    '第2子を出産予定です。児童手当の申請は必要でしょうか',
  ],
  childage: [
    '高校3年の子が就職しています。児童手当をもらえますか？',
    '今年高校を卒業しました。児童手当はどうなりますか？',
    '高校生の娘がバイトを始めた。児童手当が止まるの？',
  ],
  '@child-work': [
    '児童手当の対象の子に就労収入がある場合は？',
    '児童手当について。子本人に収入があっても大丈夫ですか',
  ],
  'childage @child-count': [
    '就職した大学生年代の長男を児童手当の第3子の人数に含める？',
    '大学生が就職したら児童手当の第3子のカウントは変わりますか',
  ],
  '@child-place': ['里帰り先で児童手当の手続きもできますか', '子供が生まれた時の児童手当の申請先はどこ？'],
  '@child-office': [
    '公務員の妻が第2子を出産しました。児童手当を受給するには？',
    '市職員を退職したら児童手当の手続きはどこ？',
  ],
  '@child-separated': [
    '夫が転勤で単身赴任。児童手当の受け取りは妻になる？',
    '離婚調停中の別居で子どもと暮らしています。児童手当の振込口座を変更したいです。',
  ],
  '@nhi-transfer': [
    '市外から転入したとき、国保にも手続が要る？',
    '他県への転出で国民健康保険の手続きはどうなるの？',
  ],
  'voluntary nhi': [
    '会社を辞めて健康保険の資格を失った。どこで手続きする？',
    '退職して今の職場の健康保険を脱退。どのような手続きが必要ですか。',
    '会社を退職します。健康保険はどうすればよいですか。',
    '退職後の健康保険の選択肢は？',
  ],
  nhi: [
    '職場の健康保険から国保に切り替える手続きを教えて。',
    '退職後は国民健康保険への加入手続きはいつまで？',
  ],
  '@after-voluntary': ['任意継続が終わったら国民健康保険に入る？', '任意継続期間の満了で必要な届出は何？'],
  '@retirement-card': [
    '退職したら会社の保険証はいつ返せばいいですか？',
    '仕事辞めたんだけど、保険証はどうする？',
  ],
  '@switch-health': [
    '退職後は国保と任意継続どちらが安い？',
    '会社を退職します。国民健康保険と任意継続の保険料を比較したい',
  ],
  '@member-family': [
    '退職後の失業給付を受けながら健康保険の扶養に入れますか？',
    '国保をやめて親の扶養に入るにはどうすればいい？',
  ],
  '@nhi-signup': [
    '夫が退職したら妻の私が夫の扶養から外れて国保に入ります。どうしますか？',
    'どうやって国民健康保険に加入すれば良いですか',
    '健康保険の扶養から外れました。どうしたらいいですか。',
  ],
  '@nhi-employment': [
    '職場の社保に加入したら、国保の脱退は自動ですか',
    '国民健康保険から勤務先の保険に切り替えたら脱退届が必要？',
  ],
  '@nhi-relative': [
    '夫が75歳になりました。夫の勤務先の健康保険で扶養家族だった私はどうすればいい？',
    '父が75歳になって会社の健康保険から後期高齢者医療へ。扶養されていた母の保険はどうなる？',
  ],
  '@nhi-aged': [
    '国保から後期高齢者医療に自動で移る？',
    '75歳になって後期高齢者医療に移行すると、国保の脱退は必要？',
  ],
  '@nhi-study': [
    '大学の進学で実家を出るため他県に転出。国保はどうなる？',
    '市外に住む学生に仕送りをしています。国保のマル学の手続きは？',
  ],
  '@nhi-reimburse': [
    '国民健康保険に入っています。病院で10割払ったら、申請が必要ですか？',
    '国保で治療用装具を作りました。どこに申請すればいいですか。',
  ],
  '@health-reimburse': [
    '医師の指示でコルセットを作ったときの協会けんぽへの申請',
    '会社の健康保険で療養費を申請する方法は？',
  ],
  '@senior-reimburse': [
    '後期高齢者医療の療養費について教えて',
    '後期高齢者医療の治療用装具の申請に必要な書類は？',
  ],
  '@health-transfer': [
    '国民健康保険から会社の健保になり、国保に医療費を全額返しました。どうすればいいの？',
    '会社の健康保険の加入後、国保で受診し国保に医療費を返還しました。どうしたらいいですか',
  ],
  'carecover @care-start': [
    '65歳になりました。介護保険料が年金天引きされず納付書が届いたのはなぜ？',
    '65歳になったら介護保険料の年金天引きはいつから？',
  ],
  '@care-unpaid': ['介護保険料を滞納したらどうなる？', '介護保険料を払えないと介護サービスは使えないの？'],
  '@fraud-refund': [
    '療養費を支払うからATMで手続きするよう電話が来ました',
    '役所から療養費を振り込むと言われ、ATMに行くように指示された',
  ],
}
const similar = [
  '会社は退職しません。任意継続の申請を考えていません',
  '会社を退職して年金の受け取り手続きは？',
  '退職したのですが雇用保険の加入条件は？',
  '健康保険の被扶養者の出産手当金の支給額は？',
  '健康保険をやめずに再就職する場合の所得税は？',
  '勤務先の倒産で退職。失業手当の受給期限を教えてください',
  '任意継続の保険料を1日だけ延滞したらどうなりますか',
  '単身赴任中ですが児童手当以外の手当を知りたい',
  '児童手当ではなく児童扶養手当を受給するには？',
  '出産しました。児童扶養手当の書類は？',
  '児童手当、就職した子の年齢は17歳ではなく19歳です',
  '高校生を雇いました。就職したら健康保険に加入しますか？',
  '就職が決まりました。国保はやめますか？',
  '国保に加入している学生です。国民年金の学生納付特例を申請する場合の手続き',
  '介護保険料を払ったのは妻ですが私の社会保険料控除は？',
  '65歳になったので介護保険料の減免を申し込むには？',
  '父は75歳。母は65歳。介護保険料の納付書は誰に届く？',
  '転入手続はオンラインだけで済みますか？',
  '引っ越しに必要な運転免許証の住所変更や車庫証明の書類は？',
  '転出届を出す前に引越し業者の選び方を知りたい',
  '日本から国外へ引っ越すときの国民健康保険の手続きを教えて',
  '国保組合に加入中です。転居の手続き先は？',
  '健康保険の療養費を支給してもらったら医療費控除では差し引きますか',
  'コルセットは会社の福利厚生で買えますか',
  '自費で海外の病院にかかりました。国保の海外療養費の必要書類は？',
  '全額自費で健康食品を購入しました。国保の給付に該当しますか',
  '治療費の貸付制度の申請先は市役所の国保ですか',
  '健康保険組合の人間ドック補助に申請したいです',
  '足を骨折しました。健康保険でなく通勤災害の療養費を請求したい',
  '病院で自費診療を受けて全額負担しました。自由診療の医療費を国保に申請できますか？',
  '健康保険証をなくしました。退職したので再発行したいです。',
  '年収5000万のそれぞれの税金と医療費控除、全額負担した医療費を控除した場合を知りたい',
  '会社を退職後の国保と任意継続の保険料、医療費控除、払い戻された療養費について教えて',
  '児童手当は不要です。高校生の子が就職したときの年金手続きは？',
  '児童手当が振込まれない。離婚して別居しているためですか？',
  '国保の学生です。留学で海外転出する時もマル学の対象になりますか？',
  '国保の加入資格を失ったが装具は医療費控除の対象でしょうか',
  '夫の扶養から外れました。税金と保険は？',
  '夫が75歳になると私の扶養控除はどうなりますか？',
  '別居の妻が介護保険料を支払っています。医療費控除の対象ですか？',
  '65歳になりました。介護保険の負担割合は何割？',
  '65歳になる母の介護保険料を私の確定申告で控除できますか？',
  '転出証明書を郵送で再発行できますか。',
  '外国に移住します。転出届を郵送したい',
  '入院の医療費が10割負担のときは高額療養費でいくら戻りますか？',
  '通勤中の事故で治療費を全額立て替えました。国保に請求するの？',
  '住民税の通知と医療費の領収書を紛失しました',
  '雇用保険を脱退したら国民健康保険の資格も失いますか',
  '会社を退職しても健康保険の傷病手当金を受給できますか？',
  'マイナンバーカードがなくても健康保険に加入できますか。',
]
function messages(q: string) {
  const direct = observe(q)
  assert.deepEqual(direct.suggestions, [], q)
  return [...direct.selected, ...guidesFor(q).map((g) => '@' + g.id)].sort()
}
function fields(q: string) {
  const x = begin(q)
  if (x.kind === 'choose') return {}
  const entries = x.kind === 'dialog' ? [x.session] : x.plan.items.map((i) => i.session)
  return Object.fromEntries(entries.map((s) => [s.rule.id, s.facts]))
}

test('生活手続の開発用71文。案内、制度の判定、複数手続を区別し、文体の変化でも関係のない判定を足さない', () => {
  const qs = new Set(Object.values(targets).flat())
  assert.equal(qs.size, 71)
  for (const [topics, questions] of Object.entries(targets)) {
    for (const q of questions) {
      for (const sample of [
        q,
        q
          .normalize('NFKC')
          .replace(/[0-9]/g, (v) => String.fromCharCode(v.charCodeAt(0) + 0xfee0))
          .replace(/。$/, '？'),
        '  ' + q.replace(/([。、「」])/g, ' $1 ') + '  ',
      ]) {
        assert.deepEqual(messages(sample), topics.split(' ').sort(), sample)
      }
    }
  }
})
test('類似の50文。国外への移住、税額控除、通勤災害、別の手当や給付などを医療保険の届出・手当の窓口と誤認しない', () => {
  assert.equal(new Set(similar).size, 50)
  for (const q of similar) {
    const { hints, guides } = lifeRequests(q)
    assert.deepEqual([...hints.keys()], [], q)
    assert.deepEqual([...guides], [], q)
    assert.ok(!guidesFor(q).some((g) => 'life' in g), q)
    assert.notEqual(missingDetails(q)?.retain?.topic, 'claimPlan', q)
  }
})
test('加入先が未記載なら受診時の制度を尋ねる。選んだ制度ごとに申請先と持ち物を照合する', () => {
  for (const q of [
    '病院で医療費を全額払いました。あとから申請できますか？',
    'コルセットを作って全額支払いました。戻ってきますか？',
    '医師の指示で治療用装具を買いました。療養費の申請先は？',
    '急病で資格確認書を持たずに病院にかかって自費で支払いました。どうすればよいですか？',
  ]) {
    const d = missingDetails(q)!
    assert.equal(d?.retain?.topic, 'claimPlan', q)
    assert.deepEqual(messages(q), [], q)
    const topics = ['nhi-reimburse', 'health-reimburse', 'senior-reimburse'] as const
    assert.equal(d.retain!.choices.length, topics.length)
    for (const [i, t] of topics.entries()) {
      const updated = detailQuestion(d, d.retain!.choices[i].detail)
      assert.deepEqual(messages(updated), ['@' + t], updated)
      const g = guidesFor(updated)[0]
      assert.equal(g.answer, claimAnswer(t))
      for (const k of ['bill', 'aid'] as const) {
        assert.ok(g.answer.includes(claimTitle[k]))
        assert.ok(claimForms[t][k].every((v) => g.answer.includes(v)))
      }
    }
  }
})
test('誰のいつの年齢か特定してから入力する。年齢から住所、保険の加入区分や認定の種類を補わない', () => {
  for (const age of [
    '65歳になりました',
    '今月65歳を迎えました',
    '65歳の誕生日がきました',
    '満６５歳の誕生日を迎えました',
  ]) {
    const q = age + '。介護保険料はどうなりますか？'
    assert.deepEqual(fields(q), { carecover: { age: 65 } }, q)
  }
  for (const age of [
    '65歳になった時',
    '来月65歳になる',
    'もし65歳になったら',
    '父が65歳になりました',
    '65歳になりましたが実は66歳です',
    '昨年65歳を迎えた',
    '65歳を迎える予定',
  ]) {
    const q = age + '。介護保険料の支払いは？'
    assert.deepEqual(fields(q), { carecover: {} }, q)
  }
  assert.deepEqual(fields('長男が生まれました。児童手当を受給するにはどうすれば？'), { childrequest: {} })
  assert.deepEqual(fields('高校生の子が働いています。児童手当の支給対象ですか？'), { childage: {} })
  assert.ok(overview('childage').summary.includes('生計を同じく'))
})
test('給与、住所と家族の医療を分離。別の家族の加入先や年収に金額を移さない', () => {
  const q = '年収5,000万円の税金と住民税の転出先。扶養している娘が進学で他県に引っ越す場合の国保は？'
  assert.deepEqual(fields(q), { salary: { gross: 50000000 } })
  assert.deepEqual(
    guidesFor(q)
      .map((g) => g.id)
      .sort(),
    ['nhi-study', 'resident-location'],
  )
  assert.deepEqual(fields('年収5000万円のそれぞれの税金と、退職後の健康保険の手続きを教えて'), {
    salary: { gross: 50000000 },
    voluntary: {},
    nhi: {},
  })
  for (const q of [
    '年収5000万円のそれぞれの税金と、病院で医療費を全額立て替えた時の申請先を知りたい',
    '年収5,000万円の税金を知りたい。病院で医療費を全額支払いました。',
    '医療費を全額立替えたらどうする？年収5000万の税金は？',
    '医療費を全額立替えた際の手続きと年収5000万のそれぞれの税金は？',
    '年収5,000万円の所得税と住民税と、病院で全額払った医療費の申請先を知りたい',
    '年収5000万の税金はいくら、医療費を全額払ったらどうする？',
  ]) {
    const rows = readRequests(q)
    assert.equal(rows.length, 2, q)
    const tax = rows.find((r) => r.question.includes('年収'))!
    const medical = rows.find((r) => r !== tax)!
    assert.deepEqual(fields(tax.question), { salary: { gross: 50000000 } }, q)
    assert.equal(missingDetails(medical.question)?.retain?.topic, 'claimPlan', q)
    assert.deepEqual(fields(medical.question), {}, q)
    assert.doesNotMatch(medical.question, /所得税|住民税|5,?000|税金/)
  }
  for (const q of [
    '年収5000万円の税金と病院で全額払った医療費の控除をあわせて考えて',
    '年収5000万の所得税と住民税と医療費の合計',
    '年収5000万円の税金に全額立て替えた医療費の影響は？',
  ]) {
    assert.equal(readRequests(q).length, 1, q)
  }
})
