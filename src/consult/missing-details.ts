import { splitBenefitQuestion } from '../router/job-benefits.ts'
import { describedWalkSign } from '../router/road-scenes.ts'

import { independentSubject, missingSubject, subjectJoin, type SubjectKey } from './subject-details.ts'

export type DetailPrompt = {
  title: string
  help: string
  label: string
  example: string
  retain?: {
    question: string
    kind: 'desk' | 'absence' | 'sign' | 'diagram' | 'subject'
    topic?: SubjectKey
    choices: { label: string; detail: string; hint?: string }[]
  }
}

const namedDesk =
  /相談(?:窓口|先|所|室|員|センター|コーナー)|ハローワーク|法テラス|労働|労基署|公証役場|裁判所|保健所|委員会|省庁|法務局|監督署|協会|職場|会社|就職|区役所|市役所|県庁|都庁|介護|年金|育児|障害|子ども|学校|学校生活|警察|弁護士|税|医療|生活保護|補助金|奨学金|消費者|ほっとライン|ホットライン|支援制度|DV/
const anonymousQuestion =
  /^.{0,18}(?:匿名|実名|名前を.{0,4}(?:伏せ|出さ|言わ)|短時間|時間が(?:ない|取れない)|忙し|どのような内容|どんな内容|何でも|相談した(?:後|ら)|相談すると|手続).{0,35}$/
const bareDesk =
  /^(?:こちらで|ここで|今から|今すぐ|直接|ちょっと|電話で|メールで|まず|無料で)?(?:相談(?:だけ)?(?:は|の|が|を|する|しても|するのは|したい|したいのですが|って)?)(?:無料|予約|電話|受け付け|でき|可能|していい|してよい|できます|したい|よい|したら|料金|費用|有料).{0,17}$/
const subjectlessHelp =
  /^(?:どのような|どんな|どういう|何の)(?:内容の)?(?:支援|サポート)(?:を|が|は)?.{0,6}(?:受け|利用|あります|ある|得られ|可能)/
const signPointer =
  /(?:この|その|あの|次の|下(?:記)?の|以下の|こちらの|右の|左の|写真の|画像の|図の)(?:道路|交通|規制)?標識|(?:下図|写真|画像|添付|図)の.{0,8}標識/
const figurePointer =
  /(?:図|写真|画像|イラスト|下図|上図|次の図|この図|添付|こちらの画像)(?:の(?:ような|ように|とおり|場合|無信号|信号のない|交差点|道路|道|車|自転車|信号|場所|状態|状況|例|とき)|を見て|にある|では|で示)/

function absentContext(question: string, q: string): DetailPrompt | undefined {
  if (!q || question.length > 280 || /\n補足　\S/.test(question)) return
  if (
    !namedDesk.test(q) &&
    ((/相談/.test(q) && anonymousQuestion.test(q)) || bareDesk.test(q) || subjectlessHelp.test(q))
  )
    return {
      title: 'どの窓口や制度のことですか？',
      help: '相談できる内容や匿名での利用、手続は窓口ごとに異なります。名前や地域を補ってください。個人名や連絡先は不要です。',
      label: '窓口・制度の名前',
      example: '東京都の仕事と介護の両立相談',
      retain: {
        question,
        kind: 'desk',
        choices: [
          { label: '労働条件相談ほっとライン', detail: '労働条件相談ほっとライン' },
          { label: '仕事と介護の両立相談（東京都）', detail: '東京都の仕事と介護の両立相談' },
          { label: '総合労働相談（大阪労働局）', detail: '大阪労働局の総合労働相談コーナー' },
        ],
      },
    }
  if (
    /欠勤|遅刻|早退|突然休|急に休/.test(q) &&
    /職場|会社|仕事|同僚|迷惑|肩身|申し訳/.test(q) &&
    /困|悩|続|辛い|つらい|肩身|迷惑|申し訳|ばかり|どうすれば|度々|頻繁/.test(q) &&
    !/介護|育児|看護|子供|子ども|こども|病気|怪我|けが|体調|賃金|有給|会社都合|解雇|減給|出勤率|手当|ハラスメント|労災|シフト|残業|災害/.test(
      q,
    )
  )
    return {
      title: 'どんな手助けがあるとよいですか？',
      help: '休みが必要な事情や、調べたい制度を教えてください。事情を詳しく書かずに、相談先だけを選ぶこともできます。',
      label: '状況や調べたいこと',
      example: '家族の介護をしながら仕事を続けたい',
      retain: {
        question,
        kind: 'absence',
        choices: [
          { label: '家族の介護と仕事', detail: '家族の介護をしながら仕事を続けたい' },
          { label: '子の看護等休暇', detail: '子の看護等休暇を何日取れますか？' },
          { label: '自分の傷病手当金', detail: '自分の病気で傷病手当金を受けたい' },
          { label: '職場の悩みの相談先', detail: '総合労働相談コーナーで相談したい' },
        ],
      },
    }
  // Do not identify a sign from its shape, the page it came from or a neighbouring question.
  if (
    signPointer.test(q) &&
    !describedWalkSign(q) &&
    !/止まれ|とまれ|一時停止の標識|車両進入禁止|徐行(?:の標識|と書|とあり|が書|です)|駐車禁止|車両通行止め|横断歩道の標識|最高速度|指定方向外|事故|通報|撤去|設置して|破損|海外|外国/.test(
      q,
    )
  )
    return {
      title: '標識に何と書いてありますか？',
      help: 'ここでは画像を読み取れません。確かめたい標識を1つ選ぶか、文字や記号、下の補助標識を入力してください。色や形だけで判断しません。',
      label: '標識の文字・名称と補助標識',
      example: '「止まれ」と書いてある',
      retain: {
        question,
        kind: 'sign',
        choices: [
          { label: '止まれ', detail: '「止まれ」の標識' },
          { label: '徐行', detail: '「徐行」の標識' },
          { label: '車両進入禁止', detail: '「車両進入禁止」の標識' },
        ],
      },
    }
  if (
    !describedWalkSign(q) &&
    (figurePointer.test(q) || (/この信号|その信号/.test(q) && !/赤|青|黄|点滅|矢印/.test(q))) &&
    /交差点|信号|自転車|車道|優先道路|優先(?:です|なの|か)|一時停止|止まれ|道路標示|車両|進路|追い?越|歩道|車の通行/.test(
      q,
    ) &&
    !/事故|けが人|通報|救護|救急|すでに|文字にすると|補足|状況は|宅地|共有持分|遺産|抵当権/.test(q)
  )
    return {
      title: '図の状況を言葉で教えてください',
      help: '画像を見て答えることはできません。移動手段、標識や信号、進む方向など、分かる範囲を補ってください。',
      label: '図にある条件',
      example: '自転車で直進。信号はなく「止まれ」の標識と停止線がある',
      retain: { question, kind: 'diagram', choices: [] },
    }
}

export function detailQuestion(prompt: DetailPrompt, value: string) {
  const detail = value.trim()
  if (!detail) return ''
  if (prompt.retain?.kind === 'subject') return detail + subjectJoin + prompt.retain.question
  return prompt.retain ? prompt.retain.question + '\n補足　' + detail : detail
}

export function checkDetail(prompt: DetailPrompt, value: string) {
  const detail = value.trim()
  const question = detailQuestion(prompt, detail)
  if (question.length > 300)
    return !prompt.retain
      ? '300文字以内で入力してください。'
      : '元の質問と補足を合わせて300文字以内にしてください。'
  if (!detail) return ''
  if (
    prompt.retain?.kind === 'subject' &&
    (/^(?:不詳|不明です|保険料|申請|講習|税|税金|税額|認定|その制度|分かりません|わかりません|教えて|制度|この支払[い]?|同じ|その他)[？?。!]*$/.test(
      detail,
    ) ||
      detail === prompt.retain.question)
  )
    return '制度名や目的を、分かる範囲でもう少し具体的に入力してください。'
  if (
    !/[\p{L}\p{N}]/u.test(detail) ||
    /^(?:それ|あれ|これ|はい|いいえ|分からない|わからない|不明|上記|同じ|どこか)[。!?？]*$/.test(detail) ||
    (!prompt.retain?.choices.some((c) => c.detail === detail) && !!missingDetails(detail))
  )
    return '具体的な条件や行為を補ってください。'
  if (
    prompt.retain?.kind === 'desk' &&
    /^(?:匿名|相談|支援|サービス|制度|窓口|相談窓口|こちら|ここ|その窓口|その制度)$/.test(detail)
  )
    return '利用したい窓口や制度の名前を入力してください。'
  return ''
}

// Short requests without a factual subject need a follow-up before
// running a search. Do not infer a choice, referent or tacit fact.
export function missingDetails(text: string): DetailPrompt | undefined {
  const q = text.normalize('NFKC').replace(/[\s.,、。?!・:「」]/g, '')
  const pending = absentContext(text.trim(), q)
  if (pending) return pending
  if (
    /^(?:次|以下|下記|上記|これら|この|ど|この中)(?:の)?(?:文|説明|記述|選択肢|候補|もの|中)?(?:から|の?うち|で|れ|を)?(?:で|が|は|最も|もっとも|一つ|1つ){0,3}(?:正しい|誤っている|誤り|間違っている|適切な|正解|不適切な|正しくない)(?:もの|選択肢|の|答え|記述)?(?:は|を|どれ|選んで|選択して|教えて|ください|下さい|です|か|でしょうか){0,6}$/u.test(
      q,
    )
  )
    return {
      title: 'どの選択肢について確認しますか？',
      help: '確認したい選択肢を一つ、条件と一緒に入力してください。選択肢の正解を自動で選ぶ機能はありません。',
      label: '確認したい選択肢と条件',
      example: '実働が8時間なら、休憩は何分必要ですか？',
    }
  if (
    /^(?:(?:これ|それ|あれ|この場合|その場合|こういう場合|その行為)(?:って|は|も|で)?)?(?:(?:法的|法律上|法律的)(?:に|には)?)?(?:大丈夫|違法|合法|犯罪|問題ない|許される|可能|正しい|どうなる|できます|できる|教えて|調べて|知りたい|どうすればいい|どうしたらいい|どう)(?:なん|なの|です|か|でしょうか|下さい|ください|ますか|なりますか){0,4}$/.test(
      q,
    )
  )
    return {
      title: 'どんな状況を確認したいですか？',
      help: '誰が、何をしたときのことか、知りたい点と一緒に教えてください。名前や住所は不要です。',
      label: '状況と知りたいこと',
      example: '会社が確定したシフトを前日に取り消したら、休業手当は必要ですか？',
    }
  return missingSubject(text.trim())
}

export function extendsQuestion(original: string, combined: string) {
  const retained = missingDetails(original)?.retain
  return (
    !!retained &&
    (retained.kind === 'subject'
      ? combined.endsWith(subjectJoin + original)
      : combined.startsWith(original + '\n補足　'))
  )
}

// Keep an incomplete standalone question visible even when a separate,
// fully specified question follows it. A bare fact, quotation or follow-up
// about the same subject must stay with its original question.
export function splitMissingSubject(text: string): string[] {
  const benefits = splitBenefitQuestion(text)
  if (benefits) return benefits
  // An explicit annual earnings estimate and a separate reimbursement
  // procedure need different facts, even if joined by only と.
  if (
    text.length <= 300 &&
    !/[「『“（(\n]|控除|差し引|含め|合計|関連|比較|影響|課税所得|入院日額/.test(text)
  ) {
    const coordinated = /それと|と[、,]?\s*|、それから|、あと|[、。]/g
    const clean = text.normalize('NFKC')
    if (
      /(?:年収|年俸|給与収入|額面)(?:が|は|:)?[0-9,万億千円]+/.test(clean) &&
      /税金|手取り|税額|所得税/.test(clean) &&
      /受診|医療費|病院|装具|コルセット|療養費/.test(clean)
    ) {
      for (const sep of text.matchAll(coordinated)) {
        const left = text.slice(0, sep.index).trim()
        const right = text.slice(sep.index + sep[0].length).trim()
        if (!left || !right) continue
        for (const [claim, salary] of [
          [left, right],
          [right, left],
        ]) {
          if (
            missingSubject(claim)?.retain?.topic === 'claimPlan' &&
            !/税|年収|年俸|手取り|^き|^ころ/.test(claim) &&
            /年収|年俸|給与収入|額面/.test(salary) &&
            /税金|手取り|税額|所得税/.test(salary) &&
            !/受診|医療費|装具|支払った|病院|領収/.test(salary) &&
            independentSubject('claimPlan', salary)
          )
            return [left, right]
        }
      }
    }
  }
  // A reported instruction may end in a full stop rather than a question
  // mark. Keep a separate, explicit tax or traffic question accessible.
  if (
    text.length <= 300 &&
    !text.includes('\n') &&
    /。/.test(text) &&
    /出社|出勤|来なくて|来るな|来ないで|納税通知|督促|還付|過誤納|治療用装具|コルセット|立て替え|10割|全額|保険/.test(
      text,
    )
  ) {
    const chunks = text.split(/(?<=[。?？])\s*/).filter(Boolean)
    if (chunks.length === 2) {
      for (const i of [0, 1]) {
        const incident = chunks[i],
          other = chunks[1 - i]
        if ((incident.match(/[「『]/g)?.length ?? 0) !== (incident.match(/[」』]/g)?.length ?? 0)) continue
        if (
          !/年収|所得税|住民税|贈与税|交通|運転免許|自転車|道路交通|横断歩道|放置違反金|有給休暇|最低賃金|残業代/.test(
            other,
          ) ||
          !/[?？]|教えて|いくら|知りたい|計算して|試算を|試算して/.test(other)
        )
          continue
        const kind = missingSubject(incident)?.retain?.topic
        if (
          kind &&
          ['workEnd', 'estateBill', 'refundNotice', 'arrears', 'claimPlan', 'recordScheme'].includes(kind) &&
          independentSubject(kind, other)
        )
          return chunks
      }
    }
  }
  if (
    text.length > 300 ||
    !/[?？]|(?:ですか|ますか|知りたい|教えて(?:ください)?)。/.test(text) ||
    /[「『“（(\n]/.test(text)
  )
    return [text]
  const pieces = text.split(/(?<=[?？]|(?:ですか|ますか|知りたい|教えて(?:ください)?)。)\s*/).filter(Boolean)
  if (pieces.length < 2 || pieces.length > 6) return [text]
  const pair = pieces.map((x) => missingDetails(x)?.retain)
  const independent = (context: (typeof pair)[number], other: string) => {
    const kind = context?.kind
    if (!kind || !/[?？]|教えて|知りたい|計算して|ありますか|しますか|ですか|ますか/.test(other)) return false
    if (/その(?:人|場合|窓口|相談|図|標識)|同じ|続き|さっき|先ほど|前の|この場合/.test(other)) return false
    if (kind === 'subject') return !!context.topic && independentSubject(context.topic, other)
    const fiscal = /年収|給与収入|所得税|住民税|相続税|贈与税|確定申告|課税所得/
    const road = /運転|標識|交差点|一時停止|自転車|信号機|横断歩道/
    const labor = /労働時間|年次有給休暇|介護休暇|年休|休憩時間|最低賃金|残業代|退職金|割増賃金/
    if (fiscal.test(other)) return true
    if (kind === 'desk' || kind === 'absence') return road.test(other) && !/相談|窓口|職場|通勤/.test(other)
    return labor.test(other) && !road.test(other)
  }
  // Require evidence at every boundary. A loose chain with shared
  // pronouns, a missing clause or an amount alone must not be repartitioned.
  for (let i = 1; i < pieces.length; i++) {
    if (!independent(pair[i - 1], pieces[i]) && !independent(pair[i], pieces[i - 1])) return [text]
  }
  return pieces
}

// A referenced picture cannot supply facts to any deterministic rule.
// Restrict this guard to a single question, preserving unrelated requests.
export function needsPicture(text: string) {
  if (
    !/標識|図|写真|イラスト|画像|添付|この信号|その信号/.test(text) ||
    /事故|けが人|通報|救護|救急/.test(text)
  )
    return false
  if (/(?:[？?].+)[？?]/.test(text)) return false
  const kind = missingDetails(text)?.retain?.kind
  return kind === 'diagram' || kind === 'sign'
}
