import type { Guide, Guidance } from './guides.ts'
import type { Warning, shopIssue } from '../router/consumer-safety.ts'

export type ConsumerKey = Warning | NonNullable<ReturnType<typeof shopIssue>> | 'consumer-debt'
const contact = [
  '警察への連絡',
  '緊急の事件は110番へ。急を要しない相談は最寄りの警察署か #9110 へ電話してください。',
] as const
const secure = [
  '連絡先を確かめる',
  '着信の番号やメッセージ内の連絡先は使わず、自分で調べた公的機関や銀行の公式窓口に確認してください。',
] as const
const consumer = [
  '消費者の相談',
  '困ったときは消費者ホットライン188へ。地域の消費生活相談窓口につながります。',
] as const
const possible =
  '振り込め詐欺などの銀行振込被害では、口座に残った資金から被害回復分配金を受け取れる場合があります。申請が必要で、返金や全額の回収は保証されません。'
const privateInfo =
  'この画面から通報や送金停止はできません。口座番号、暗証番号、認証コードや個人情報は入力しないでください。'
type Action = readonly [string, string]
type Help = Omit<Guidance, 'answer'> & { actions: readonly Action[] }
export const consumerHelp = {
  'fraud-refund': {
    title: '還付金を受け取るためにATMを操作させるのは詐欺の手口です',
    actions: [
      [
        '電話を切る',
        '指示に従わず、ATMの操作や送金をやめてください。すでに銀行振込をした場合は、すぐに振込先の金融機関と警察に連絡してください。',
      ],
      contact,
      secure,
    ],
    limit: privateInfo,
    refs: [],
    sources: ['fraudATM', 'fraudPhone', 'fraudBank'],
  },
  'fraud-stop': {
    title: '相手の身元を確認できるまで、送金しないでください',
    actions: [
      [
        'やり取りを中断',
        '警察が捜査名目で送金を求めることはありません。相手に口座情報や認証コードを渡さず、メッセージなどの記録を残します。すでに振り込んだ場合はすぐ振込先の金融機関と警察へ。',
      ],
      contact,
      secure,
    ],
    limit: privateInfo,
    refs: [],
    sources: ['fraudPhone', 'fraudBank', 'phishing', 'phonePolice2'],
  },
  'fraud-loan': {
    title: '融資の前に保証金や実績作りの振込を求められたら、送金を止めてください',
    actions: [
      [
        '支払う前に',
        '融資を持ちかけ、信用実績や保証金の名目で先に振り込ませる詐欺があります。相手の指示での送金は中止し、広告やメッセージを保存してください。',
      ],
      [
        '振り込んだ場合',
        '追加の送金を止め、すぐに振込先の金融機関と警察へ連絡してください。相手が指定した連絡先は使わず、公式窓口に連絡します。',
      ],
      contact,
    ],
    limit: 'この案内だけで相手が詐欺かどうかは断定できません。' + privateInfo,
    refs: [],
    sources: ['loanScam', 'fraudBank', 'phonePolice2'],
  },
  'consumer-debt': {
    title: '借金の返済が難しいときは、相談先と借入状況を整理しましょう',
    actions: [
      [
        '相談先を探す',
        '金融庁の「全国の財務局多重債務相談窓口」から、お住まいの地域の連絡先を確認してください。消費生活相談は188でも受け付けています。',
      ],
      [
        '相談の準備',
        '借入先ごとに残高、毎月の返済額、返済日をメモし、収入や生活費と一緒に相談すると状況を伝えやすくなります。手元で分かる範囲で構いません。',
      ],
      [
        '通知を受け取ったら',
        '裁判所から届いた書類や支払期限がある場合は、相談時に最初に伝えてください。氏名、口座番号、書類の写真はここに入力しないでください。',
      ],
    ],
    limit:
      '利率の上限だけでは、返済の見通しや債務整理の方法は決まりません。借金が減るかや個別の期限の判断はこの画面ではできません。',
    refs: [],
    sources: ['debtDesk', 'buyerHelp'],
  },
  'fraud-transfer': {
    title: '振込先の金融機関と警察にすぐ連絡してください',
    actions: [
      [
        'まず連絡',
        '相手への追加送金を止めてください。銀行振込の被害なら振込先の金融機関に詐欺の疑いを伝えます。決済アプリでの送金なら運営会社にも至急相談してください。',
      ],
      contact,
      [
        '手元に残すもの',
        '振込日時・金額・振込先が分かる記録、注文画面やメッセージを保存します。記録をそろえるために連絡を遅らせないでください。',
      ],
    ],
    limit: possible + privateInfo,
    refs: [],
    sources: ['fraudBank', 'fraudPhone', 'fraudStore', 'shopTrouble'],
  },
  'fraud-wallet': {
    title: '決済アプリで送金した場合は、運営会社と警察へすぐ相談してください',
    actions: [
      [
        '追加の送金を止める',
        '相手とのやり取りや画面共有を中断し、決済アプリの公式窓口で被害を伝えます。取引日時・金額・相手の表示やメッセージを保存してください。',
      ],
      contact,
      consumer,
    ],
    refs: [],
    limit:
      '送金の取消しや補償は保証されません。別に銀行振込もした場合は、振込先の金融機関にもすぐ連絡してください。' +
      privateInfo,
    sources: ['fraudApp', 'phishing', 'shopTrouble', 'fraudBank', 'fraudPhone', 'buyerHelp'],
  },
  'fraud-app': {
    title: '決済アプリの「返金」手続きで送金させる手口があります',
    actions: [
      [
        '操作をやめる',
        '相手の指示でコードを読み取ったり、送金を確定したりしないでください。通話を切り、支払い済みなら決済サービスの公式窓口にすぐ相談してください。',
      ],
      contact,
      consumer,
    ],
    limit: '相手とのやり取りや取引履歴を保存してください。' + privateInfo,
    refs: [],
    sources: ['fraudApp', 'shopTrouble', 'fraudPhone', 'buyerHelp'],
  },
  'fraud-account': {
    title: '入力した情報によって、先に連絡する窓口が変わります',
    actions: [
      [
        '支払い・口座を守る',
        '金融機関やカード会社、電子マネーの発行会社へ、公式の窓口からすぐに連絡して被害や利用停止について相談してください。',
      ],
      [
        'アカウントを守る',
        'メッセージ内のリンクを使わず、正規のサービスからパスワードを変更します。同じ情報を使う他のサービスも変更し、ログインできなければ提供会社に相談してください。',
      ],
      contact,
    ],
    limit:
      'メールや取引履歴を保存してください。データの復元や補償の可否は、利用中のサービスと状況によります。' +
      privateInfo,
    refs: [],
    sources: ['phishing', 'fraudStore', 'fraudPhone', 'shopTrouble'],
  },
  'fraud-card': {
    title: '身に覚えのない利用は、すぐカード会社に連絡してください',
    actions: [
      [
        '発行会社へ連絡',
        'カード裏面や公式サイトで調べた窓口から、不正利用の可能性と利用停止について相談してください。届いたメールのリンクや記載の電話番号は使わないでください。',
      ],
      [
        '明細と控えを確認',
        '公式の利用明細で日付・利用先・金額を確認し、購入の控えと照らします。確認できない利用があるときは、手元の情報でまず連絡してください。',
      ],
      consumer,
    ],
    refs: [],
    limit: '不正利用の有無や補償の条件はカード会社に確認してください。' + privateInfo,
    sources: ['cardFaq', 'phishing', 'buyerHelp'],
  },
  'fraud-message': {
    title: '不審なSMS・メールのリンクからは手続きしないでください',
    actions: [
      [
        '公式窓口から確認',
        'リンクを開かず、公式サイトやアプリを自分で開いて確認します。国税庁・税務署はSMSで案内を送りません。通常の電子メールの通知はあります。',
      ],
      [
        '入力した場合',
        '口座・カード情報なら金融機関やカード会社にすぐ連絡してください。パスワードは公式サイトで変更し、同じものを使った他のサービスでも変更してください。',
      ],
      contact,
    ],
    limit: 'メッセージの真偽や実際の納税義務はこの画面では確定できません。' + privateInfo,
    refs: [],
    sources: ['ntaSMS', 'phishing', 'fraudStore', 'fraudPhone'],
  },
  'consumer-unordered': {
    title: '心当たりのない荷物は、まず宛名と注文の有無を確認します',
    actions: [
      [
        '処分する前に',
        '宛名・送り主や家族の注文、贈り物、定期購入、電話での承諾の有無を確かめてください。誤配送や二重配送の可能性があれば、開封・処分せず配送会社や販売者に確認します。',
      ],
      [
        '一方的な送り付けなら',
        '自分宛てで、注文も契約もないのに事業者が代金を得るため一方的に送った商品なら、受け取っただけで支払義務は生じず、事業者は返還を請求できません。代引きは受け取りを断り、誤って払った場合は返金を求めます。',
      ],
      consumer,
    ],
    refs: ['sale.59.1', 'sale.59.2', 'sale.59_2.1'],
    limit:
      '消費者向けの案内です。事業用の申込みや契約済みの商品には、この説明をそのまま当てはめないでください。送り主の情報や配送記録を残し、判断がつかなければ保管して相談してください。',
    sources: ['unwanted', 'unwanted3', 'buyerHelp'],
  },
  'consumer-delivery': {
    title: '商品が届かないときは、注文記録と支払方法を確認します',
    actions: [
      [
        '注文を確認',
        '注文内容、約束した発送・引渡日、販売者の連絡先、支払記録とやり取りを保存します。販売者に連絡し、サイトを通じた購入なら運営者にも相談してください。',
      ],
      ['銀行振込', '詐欺が疑われる場合は、すぐに振込先の銀行に相談し、警察に被害を届け出てください。'],
      [
        'カード・電子マネー',
        'カード会社や電子マネーの発行会社に早めに相談します。偽サイトにカード番号を入力した場合は、カード会社に支払いの停止を依頼してください。',
      ],
      consumer,
    ],
    limit:
      '商品を受け取っていないときは引渡日を仮定しません。履行の催告や解除の条件、返金できるかは契約と経緯で変わります。消費者の国内通販を想定した案内です。',
    refs: ['civil.541.1', 'civil.542.1', 'sale.15_3.1'],
    sources: ['shopTrouble', 'fraudStore', 'shopTerms', 'buyerHelp'],
  },
  'consumer-quality': {
    title: '注文と違う品や不良品は、売主に不具合を知らせます',
    actions: [
      [
        '違いを記録',
        '注文した仕様と届いた商品の違いを写真や注文画面で残し、早めに売主に伝えてください。国内の通常の売買では、種類や品質の不適合は原則、気付いてから1年以内に通知が必要です。',
      ],
      [
        '売主に求めること',
        '修理・交換・不足分の引渡しを求められる場合があります。代金の減額や解除には別の要件があります。自己都合の返品特約や通販の8日間だけでは決まりません。',
      ],
      consumer,
    ],
    limit:
      '売主が引渡し時に不適合を知っていた場合、重大な過失で知らなかった場合には通知の例外があります。買主の責任、特約、海外の販売者との取引や返送料は個別に確認してください。',
    refs: ['civil.562.1', 'civil.562.2', 'civil.563.1', 'civil.564.1', 'civil.566.1', 'sale.15_3.1'],
    sources: ['shopQuality', 'shopTerms', 'fraudStore', 'buyerHelp'],
  },
} satisfies Record<ConsumerKey, Help>

// The visible steps and the portable text use a single source. A change to
// a contact or warning will invalidate an older version at re-verification.
export const consumerGuides: Guide[] = (Object.keys(consumerHelp) as ConsumerKey[]).map((id) => {
  const { actions, ...g } = consumerHelp[id]
  return { ...g, id, consumer: true, answer: actions.map(([label, body]) => label + '　' + body).join('\n') }
})
