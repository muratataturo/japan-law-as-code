import { licenceContext, pastDeadline, notExpired } from '../router/renewal.ts'
import type { Guidance } from './guides.ts'

// Each specific explanation keeps the guide ID and carries its own sources
// into both the evidence drawer and the downloaded transcript.
export const licenceSteps = {
  'renew-abroad': {
    id: 'renew-papers',
    title: '海外で暮らし、日本の免許を一時帰国中に更新するとき',
    answer:
      '海外に生活の本拠がある人は、更新期間に本人が帰国し、滞在中の生活の本拠となる実家などを住所地として更新できる場合があります。免許証上の住所と違う場合は住所変更も行います。本人宛ての郵便物や世帯主などが作成した滞在証明を用意し、必要書類を管轄の免許センターに確認してください。\n代理での更新申請はできません。外国籍で住民基本台帳法の適用を受けない人は、法令で定める例外を除き更新できません。',
    limit:
      '有効な日本の免許を本人が更新する場合です。更新期間前、期限切れ、外国免許の切替は別の手続です。氏名や滞在先はここに入力しないでください。',
    refs: ['traffic.101.1', 'traffic.94.1', 'trafficRules.29.1'],
    sources: ['licAbroad', 'renewOffice'],
  },
  'renew-move': {
    id: 'renew-papers',
    title: '免許更新の時期に住所も変わったら',
    answer:
      '群馬県警は更新と住所変更を同時に受け付けています。通常の更新書類に加え、新住所を確認できる書類が必要です。新住所記載のマイナンバーカードなど、使える書類を新住所地の警察で確認してください。',
    limit:
      '実際に転居したときの変更届は原則として速やかに行います。更新まで先延ばしできるという意味ではありません。住所地以外の経由申請や、マイナ免許証の自動変更は別に確認します。',
    refs: ['traffic.94.1', 'traffic.101.1', 'trafficRules.29.1'],
    sources: ['licMerge', 'licAddress', 'renewJapan', 'renewOffice'],
  },
  'renew-child': {
    id: 'renew-place',
    title: '子どもを連れて免許更新に行くとき',
    answer:
      '群馬県警は子どもの同伴を認めています。講習を続けられず退出を求められた場合は、後日、講習を受け直します。群馬県の総合交通センターでは、子どもを見てくれる人が同行すればベビールームを利用できます。',
    limit:
      '群馬県の案内です。託児を保証するものではありません。会場ごとの同伴や授乳スペース、予約の扱いは下の警察一覧から確認してください。',
    refs: ['traffic.101.1'],
    sources: ['licMerge', 'renewOffice'],
  },
  'renew-suspension': {
    id: 'renew-papers',
    title: '免許停止中も更新期限を確かめてください',
    answer:
      '群馬県警は、停止中でも更新の手続はでき、免許証の交付は停止期間の終了後と案内しています。更新連絡書、手数料、停止処分通知書と申請用写真を用意し、手続先で必要なものを確認してください。更新しないまま有効期間を過ぎると失効します。',
    limit:
      '更新しても停止中に運転はできません。取消しや既に失効した免許は別の手続です。地域ごとの必要書類や交付方法は住所地の警察で確認してください。',
    refs: ['traffic.101.1', 'traffic.64.1'],
    sources: ['licMerge', 'renewJapan', 'renewOffice'],
  },
  'lic-proxy-return': {
    id: 'lic-quit',
    title: '本人以外が運転免許を返納したいとき',
    answer:
      '自主返納には本人の意思確認が必要です。群馬県警は原則本人とし、病気やけがで外出できないときは代理人が手続できる場合があるため、事前に総合交通センターへ相談するよう案内しています。',
    limit:
      '家族だけの判断で取り消せるわけではありません。本人の意思、有効な免許、停止処分の有無、委任方法などを住所地の警察に確認してください。死亡後の返納は別の手続です。',
    refs: ['traffic.104_4.1', 'trafficOrder.39_2_4.1'],
    sources: ['licMerge', 'licReturn', 'renewOffice'],
  },
  'lic-replace': {
    id: 'lic-lost',
    title: '運転免許証の再交付は住所地の窓口に確認',
    answer:
      '群馬県警の案内では、再交付は本人に限られます。現在は群馬県内に住んでいて免許証が県外の住所のままであれば、県内の住所への変更と同時に再交付を申請します。',
    limit:
      '有効な従来の免許証をなくした場合などの例です。ほかの地域、マイナ免許証の再記録は扱いが異なるため、住所地の警察で確認してください。有効な免許証等を携帯できるまで運転は控えてください。',
    refs: ['traffic.94.1', 'traffic.94.2', 'traffic.95.1'],
    sources: ['licMerge', 'licLost', 'renewOffice'],
  },
} satisfies Record<string, Guidance & { id: 'lic-quit' | 'lic-lost' | 'renew-papers' | 'renew-place' }>

const proxy = /代理|本人(?:以外|でなく|じゃな|でな[いく]|しか|のみ|だけ|に限)|家族(?:が|でも|に)|代わりに/
export function otherApplicant(q: string) {
  if (
    !/免許/.test(q) ||
    /亡くな|死亡|死去|遺族|国際|国外|仮免|船舶|医師|経歴証|取消処分|返納を?強制|マイナ|外国|有効期限切|失効|免許状|教員/.test(
      q,
    )
  )
    return
  if (/返納/.test(q) && proxy.test(q) && !/一部|部分/.test(q)) return 'lic-proxy-return'
  if (/再交付|再発行/.test(q) && (proxy.test(q) || /住所(?:変更|は|が|地と)|県外の住所|住所.*県外/.test(q)))
    return 'lic-replace'
}
export function renewalStep(q: string) {
  if (
    !/更新|書[き]?換/.test(q) ||
    !/免許|免停/.test(q) ||
    /取消し?処分|外国(?:の|人の)?(?:運転)?免許|国[際外](?:運転)?免許|経由|更新ではな|更新でなく|免許証以外|仮免|返納|経歴証|期限切れ|再取得|一時停止|停止距離|免許状|教員|失効後|パスポートの更新|在留カードの更新|免許.*更新(?:は不要|じゃな|ではな|とは関係な)/.test(
      q,
    ) ||
    (pastDeadline.test(q) && !notExpired.test(q))
  )
    return
  if (
    /免許(?:の|証の)?停止(?:処分)?(?:の?期間|中|が|を)|免停(?:の?期間|中|が|を)/.test(q) &&
    !/停止中ではな|免停ではな|免停じゃな|解除後|終了後|更新(?:とは関係な|不要)|パスポート|契約|医師|船舶|無線|マイナンバーカードの更新/.test(
      q,
    )
  )
    return 'renew-suspension'
  if (!licenceContext(q)) return
  if (
    /一時帰国|(?:海外|国外)(?:に|で)?(?:居住|在住|住んで|暮らし|暮らす|在留|滞在)|海外生活/.test(q) &&
    !/期間前|前倒し|早[めく]|失効|免許を持っていな/.test(q)
  )
    return 'renew-abroad'
  if (
    /子連れ|子ども|子供|赤ちゃん|こども|乳児|幼児|ベビールーム|子を連れ/.test(q) &&
    /連れ|つれ|同行|同伴|ベビールーム|授乳/.test(q)
  )
    return 'renew-child'
  if (
    /住所(?:の|を)?(?:変[え更]|書き?換)|転居|引[っき]?越/.test(q) &&
    /同時|一緒|いっしょ|併せ|合わせ|まとめ|更新(?:時|(?:の|する)?とき|(?:の|する)?時)|ついで/.test(q) &&
    !/合併|転居してい?な|住所変更は不要|自動変更|ワンストップ|マイナンバーカードの/.test(q)
  )
    return 'renew-move'
}
