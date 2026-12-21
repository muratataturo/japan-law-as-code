import { cityNotice, noticeMail, taxMail, taxTypes } from './plan/case-context.ts'
import { changedShift } from './plan/work-questions.ts'
import { roadScope } from './plan/road-context.ts'

export type ContextOption = { label: string; hint: string; question: string }
export type Clarification = {
  subject: 'road' | 'shift' | 'tax-notice' | 'support'
  prompt: string
  detail: string
  options: ContextOption[]
}

// A short copied question often loses the section heading. Never infer
// its subject from a source, a previous question or a neighbouring case.
export function clarify(text: string): Clarification | undefined {
  const q = text.trim().normalize('NFKC').replace(/\s/g, '')
  if (!q || text.length > 280) return
  if (
    noticeMail.test(q) &&
    taxMail.test(q) &&
    /納税通知書/.test(q) &&
    !cityNotice.test(q) &&
    !taxTypes.test(q) &&
    !/過去|昨年|来年|退職|転職|(?:19|20)(?!26)\d\d年度|令和(?!8年|八年)\d+年度/.test(q)
  )
    return {
      subject: 'tax-notice',
      prompt: 'どの税金の納税通知書ですか？',
      detail:
        '税目と自治体、年度で発送時期が変わります。選択すると、確認先と横浜市または神奈川県の例を表示します。',
      options: [
        ['個人住民税（普通徴収）', '自分で納付する場合'],
        ['個人住民税（給与の特別徴収）', '勤務先で通知を受け取る場合'],
        ['固定資産税・都市計画税', '土地や家屋などのある自治体'],
        ['自動車税', '軽自動車を除く、都道府県の通知'],
        ['軽自動車税', '原付や軽自動車など、市区町村の通知'],
      ].map(([label, hint]) => ({ label, hint, question: label + 'の' + text })),
    }
  if (
    /養育費/.test(q) &&
    /いくら|何円|何万|どのくらい|どれくらい|金額|月額|上限|計算|^養育費[?。]*$/.test(q) &&
    !/法定|先取|通常の養育費|増額|減額|決め方|調停|請求方法|差押|児童扶養手当|所得税|住民税|婚姻費用|相場|必要書類|いつまで|何歳|慰謝料|財産分与|年金分割|税金/.test(
      q,
    )
  )
    return {
      subject: 'support',
      prompt: 'どの養育費について確認しますか？',
      detail: '取決めの有無と、支払う額・回収できる範囲のどちらを知りたいかで使う制度が変わります。',
      options: [
        {
          label: '通常の養育費の決め方',
          hint: '合意や家裁の手続を確認',
          question: '通常の養育費の決め方について。' + text,
        },
        {
          label: 'まだ取決めがない',
          hint: '離婚後の法定養育費の月額',
          question: '法定養育費の月額について。' + text,
        },
        {
          label: '取決め後の未払い',
          hint: '先取特権の上限を確認',
          question: '養育費の先取特権の上限について。' + text,
        },
      ],
    }
  if (changedShift(q) === 'ask')
    return {
      subject: 'shift',
      prompt: 'どんなシフト変更でしたか？',
      detail: '勤務が確定していたかと、休みになった時間を確認します。会社の責任については別に伺います。',
      options: [
        {
          label: '確定後に丸1日休み',
          hint: '休業手当の条件を確認する',
          question: '確定済みの勤務日が丸1日休み。' + text,
        },
        {
          label: '確定後に一部だけ短縮',
          hint: '部分休業の確認事項を見る',
          question: '確定後に一部の時間だけ休み。' + text,
        },
        {
          label: '確定する前・わからない',
          hint: '契約とシフトの確認事項を見る',
          question: '勤務日は確定前または確定か不明。' + text,
        },
      ],
    }
  const context = roadScope(q)
  if (
    context.riding ||
    context.earlier ||
    /キック|原付|オートバイ|自動二輪|バイク|電動車|自動車|クルマ|トラック|軽車両|乗用車|二輪|普通車|徒歩|歩いて|歩行者|歩く|車いす|車椅子|車(?:を運転|で|の運転)|海外|外国の|事故|過失|違反金額|工事|通行止め|補助|駐車|自転車|踏切|高速道路|罰金額|電車|鉄道/.test(
      q,
    )
  )
    return
  const path = context.path && /通れ|通行|通って|走れ|走って|走行|歩道は|歩道を/.test(q)
  const riding =
    /指導警告|指導取締|逆走|右側通行|二段階右折|路側帯|取[り]?締.{0,26}(?:身分証|本人確認)|(?:身分証|本人確認).{0,26}取[り]?締/.test(
      q,
    )
  const device =
    /運転|走行|運転中|違反|取[り]?締/.test(q) &&
    /イヤホン|イヤフォン|ヘッドホン|骨伝導|ハンドル.{0,10}(?:荷物|バッグ|袋)|傘差し|スマホ|スマートフォン/.test(
      q,
    )
  if (!path && !riding && !device) return
  const bike = {
    label: '自転車',
    hint: '自転車に乗って通行する場合',
    question: '自転車の運転について。' + text,
  }
  const walk = { label: '徒歩', hint: '歩行者として通る場合', question: '徒歩での通行について。' + text }
  return {
    subject: 'road',
    prompt: path ? 'どのように通る場合ですか？' : '自転車についての質問ですか？',
    detail: path
      ? '歩く場合と乗って走る場合で、確認する規定が変わります。'
      : '乗り物によってルールが変わります。別の乗り物なら質問に車種を加えてください。',
    options: path ? [bike, walk] : [bike],
  }
}
