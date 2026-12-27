// Ordinary review of an administrative disposition and an action to revoke it
// have different clocks. Patent examination and insurance billing reuse these
// words. Bind the requested time to a specific procedure before using either.
export const patent =
  /特許|実用新案|意匠(?:登録|出願)|商標(?:登録|出願)|出願審査|審査請求料|早期審査|審決|無効審判|審判請求|拒絶査定|出訴附?加期間/
export const pensionReview =
  /日本年金機構|(?:年金|年金額|年金給付)(?:の|が|についての|に関する)?(?:決定|裁定|不支給|支給停止|処分)|社会保険審査官|社会保険審査会|障害年金|厚生年金|国民年金|年金の(?:免除|納付猶予|不服|審査請求)|学生納付特例|年金に関する処分/
export const revenueReview =
  /国税(?:不服|通則|局|の審査請求|処分)|税務署(?:長)?|税務処分|課税処分|滞納処分|税の更正/
export const receipt = /レセプト|診療報酬|審査支払機関|支払基金/
export const specialReview = new RegExp(
  [
    patent,
    pensionReview,
    revenueReview,
    receipt,
    /再審査請求|人事委員会|公平委員会|不利益処分|雇用保険|労災|労働保険|健康保険|介護保険|国保|医療保険|生活保護|個人情報|情報公開|開示請求|開示等請求|開示決定|公文書公開|地方独立行政法人|固定資産評価|入管|不服審判|審査請求前置|労働審判/,
  ]
    .map((re) => '(' + re.source + ')')
    .join('|'),
)
const committee =
  /審査会|答申|諮問|審理員|主張書面|弁明書|反論書|参加人|審査請求人|意見陳述|口頭審理|資料の?閲覧|合議制/
const filing =
  /書き方|書式|書類|様式|記載|窓口|申請先|審査請求先|提出先|どこ[へにで]|どちら[へにで]|誰に|口頭で|書面で|手続|郵送|メール|ファクシミリ|FAX|押印|オンライン|手数料|必要なもの|費用|請求料|方法|見られ|見ること|裁判所の管轄|どんな制度|とは何|仕組み/
const secondary =
  /課税|源泉徴収|所得税|債権譲渡|弁護士費用|和解金|損金算入|公表|連絡が|印紙代|同意が必要|開示等|取下げ|取り下げ|通知が来/
const deadline =
  /いつまで|何日(?:以内|まで)|何か月|何カ月|何ヶ月|何箇月|期限|期間|締[め切]|間に合|何月何日|時効/
const appeal = /審査請求(?!人|料)|不服申(?:し)?立(?:て)?/
const suit = /取消(?:し)?訴訟|行政訴訟|出訴|裁判(?:は|の|を|いつまで)|訴訟を?(?:提起|起こ)/
export const generalReview =
  /通常の|一般の|一般的な|行政不服審査法|行政事件訴訟法|行政(?:庁の)?処分|役所の処分/
const otherTime =
  /答申|主張書面|閲覧|諮問|補正期限|審査期間|審理期間|通知期限|裁決期限|資料.{0,8}提出|書面の提出|出訴附加|意見書/
const subjectTime =
  /(?:審査請求(?!人)(?:書)?|不服申し?立て|取消(?:し)?訴訟|行政訴訟|出訴)(?:する|できる|の)?(?:提出|申立て)?(?:の|は)?(?:期限|期間|いつまで|何[日かヶカ箇]|締[め切])/
export function reviewContext(s: string, topics: Map<string, string>, notices: string[], withheld: string[]) {
  if (!topics.has('appeal') && !topics.has('suit')) return
  const parts = s
    .split(
      /[。!?;]|それと|それから|、(?:別に|一方|また|あと)|一方、?|[、と](?=(?:通常の|一般の|一般的な|行政不服審査法))/,
    )
    .filter(Boolean)
  for (const [id, name] of [
    ['appeal', appeal],
    ['suit', suit],
  ] as const) {
    if (!topics.has(id)) continue
    const special = specialReview.test(s)
    const side = committee.test(s) || filing.test(s) || secondary.test(s)
    if (!special && !side) continue
    const valid = parts.some((p) => {
      if (!name.test(p) || !deadline.test(p) || specialReview.test(p)) return false
      if (special && !generalReview.test(p)) return false
      if (otherTime.test(p) && !subjectTime.test(p)) return false
      return !secondary.test(p) || subjectTime.test(p)
    })
    if (valid) continue
    topics.delete(id)
    if (!withheld.includes(id)) withheld.push(id)
    const message = special
      ? '制度ごとに手続や期限が異なります。行政処分一般の期間をそのまま当てはめず、決定通知などに記載された提出先と期限を確認してください。'
      : '申立ての手続と期間は別に確認します。一般の行政処分について期限を調べる場合は、審査請求か取消訴訟かを指定してください。'
    if (!notices.includes(message)) notices.push(message)
  }
}
