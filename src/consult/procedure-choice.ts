import type { Clarification, ContextOption } from './clarify.ts'

// A fragment may have lost its heading. Ask about the procedure, never
// choose a particular prefecture or regard a mention of a person as proof.
const licenceChange: ContextOption = {
  symbol: 'id',
  label: '運転免許証',
  hint: '住所・氏名・本籍の変更',
  question: '運転免許証の記載事項変更で氏名・住所・本籍が変わった時の必要書類は？',
}
const changeNow: ContextOption = {
  symbol: 'id',
  label: '運転免許証',
  hint: 'いつ届け出るか、何が必要か',
  question: '運転免許証の住所変更はいつまで？必要書類も教えて',
}
const sameCity: ContextOption = {
  symbol: 'home',
  label: '同じ市区町村で引っ越し',
  hint: '住民票の転居届',
  question: '同じ市内での転居届は何日以内に出せばいい？',
}
const newCity: ContextOption = {
  symbol: 'city',
  label: '別の市区町村へ引っ越し',
  hint: '住民票の転入届',
  question: '別の市から引っ越しました。転入届は何日以内に出す？',
}
const move: ContextOption = {
  symbol: 'id',
  label: '免許更新と住所変更',
  hint: '一緒にできるか、必要な書類',
  question: '免許更新と住所変更を同時にするときの必要書類は？',
}
const office: ContextOption = {
  symbol: 'desk',
  label: '免許更新の窓口',
  hint: '受付時間と予約の調べ方',
  question: '免許更新の受付時間と予約の調べ方は？',
}
const garage: ContextOption = {
  symbol: 'car',
  label: '普通車の車庫証明',
  hint: '窓口と申請書類を確認',
  question: '登録車の車庫証明の申請窓口と必要書類は？',
}
const wardenChange: ContextOption = {
  symbol: 'person',
  label: '駐車監視員資格者証',
  hint: '記載事項を変えるときの書換え',
  question: '駐車監視員資格者証の記載事項が変わったら、どんな手続が必要？',
}
const noPersonal = '手続名だけ選べます。氏名や住所、免許証の番号は入力しないでください。'
const nonDesk =
  /罰金|罰則|遺言|税|保険|給付|受給|不動産|法人|会社|商業登記|銀行|在留|旅券|パスポート|クレジット|カード|電気|ガス|郵便|郵送|事業|労働|健康|雇用|勤務|年金|年収|時給|契約|携帯|ローン|通販|予約の変更|ホテル|病院|保育|学[校生]|運賃|病気|病児|育児|日程|自転車|駐車監視員|実印|印鑑|死亡|相続|外国の|結婚|離婚|出産|戸籍|氏名の振り仮名|本人確認|事故|罰則|違反|青切符|反則|別件|別の話|(?<!本人)以外|ではない|じゃない|関係ない|質問ではな/
const clearDesk =
  /免許|免停|車庫|保管場所|車検|警察署での|住民票の写し|転居届|転入届|転出届|役所|業務|許可証|認可|資格|届出書|納付書/
export function procedureChoice(q: string): Clarification | undefined {
  if (q.length > 114 || nonDesk.test(q)) return
  const ask = (
    subject: Clarification['subject'],
    prompt: string,
    detail: string,
    ...options: ContextOption[]
  ): Clarification => ({ subject, prompt, detail, options })
  if (
    !clearDesk.test(q.replace(/^(?:この|その)?資格者講習/, '講習')) &&
    /講習|受講/.test(q) &&
    !/高齢|教習所|学校|安全衛生|教員|宅建|消防|介護|フォークリフト|衛生|医師|簿記|学科|衛生管理|運行管理|検定|研修/.test(
      q,
    )
  ) {
    const away = /他県|他の都道府県|県外|別の都道府県|別の県/.test(q)
    const exam = /講習考査|修了考査|講習の考査|難易度/.test(q)
    if (away || exam)
      return ask(
        'road',
        '何の講習について知りたいですか？',
        '講習によって受けられる場所や考査の内容が変わります。該当しない場合は制度名を補ってください。',
        {
          symbol: 'person',
          label: '駐車監視員資格者講習',
          hint: away ? '他の都道府県での受講と交付申請' : '時間・筆記考査と地域の例',
          question: away
            ? '駐車監視員資格者講習は他の都道府県で受講可能ですか？'
            : '駐車監視員資格者講習の修了考査の内容と難易度は？',
        },
        ...(away
          ? [
              {
                symbol: 'id' as const,
                label: '運転免許の更新',
                hint: '住所地以外での更新と講習',
                question: '運転免許の更新は他の都道府県でもできますか？',
              },
            ]
          : []),
      )
  }
  if (!clearDesk.test(q)) {
    if (
      /普通(?:自動)?車|登録車/.test(q) &&
      /軽自動車|軽四輪|軽(?:の|は|で|と|[、,。])/.test(q) &&
      /手続|届出|申請/.test(q) &&
      /違い|違う|違く|異な|比較|どう変わ|どう違|同じ/.test(q) &&
      !/所有権|名義|変更登録|譲渡|ナンバー|廃車|重量|移転|取得|購入|通行/.test(q)
    ) {
      return ask(
        'road',
        '普通車と軽自動車のどの手続を比べますか？',
        '車庫の手続なら、普通車と四輪の軽自動車を分けて確認できます。ほかの手続は名前を書き足してください。',
        {
          symbol: 'files',
          label: '車庫の申請と届出',
          hint: '窓口と必要書類を見比べる',
          question: '登録車と軽四輪で車庫証明の手続と必要書類はどう違う？',
        },
        {
          symbol: 'car',
          label: '車庫証明が必要か',
          hint: '使い方と登録の事情を確認',
          question: '普通自動車と軽自動車の車庫証明の要否を判定',
        },
        {
          symbol: 'map',
          label: '車庫の適用地域',
          hint: '対象の区域を確かめる',
          question: '普通車と軽自動車の車庫の届出の適用地域',
        },
      )
    }
    const address = /住所|本籍|氏名/.test(q)
    const change = address && /変更|変わ|変え|かわっ|改め/.test(q)
    const identity = /本籍|氏名/.test(q)
    const update = /更新|書き?換え/.test(q)
    if (
      change &&
      update &&
      /一緒|一度|同時|兼ね|同じ日|併せ|合わせ|あわせ|まとめ|ついで|更新時/.test(q) &&
      !identity
    )
      return ask('renewal', '更新と住所変更をしたいのはどの手続ですか？', noPersonal, move, {
        symbol: 'files',
        label: '住所変更だけ先に確認',
        hint: '免許の変更届の時期と書類',
        question: changeNow.question,
      })
    if (
      change &&
      !update &&
      !/業者|支払|地番|再交付|地名|変更日|登記|名義|住居表示|合併|変更したくな|偽|勝手に|職権|DV|閲覧|犯罪|通称|公表|地図|住所録|ふりがな|ローマ字/i.test(
        q,
      ) &&
      /変更|必要|するには|手続|届|いつ|どう|まで|すぐ|何日|急/.test(q)
    )
      return ask(
        'certificate',
        'どの手続の変更についてですか？',
        '免許の記載事項と、引っ越し後の住民票の届出では、期限も窓口も異なります。' + noPersonal,
        identity ? licenceChange : changeNow,
        ...(identity && /届/.test(q) ? [wardenChange] : []),
        ...(/住所/.test(q) ? [sameCity, newCity] : []),
      )
    if (
      update &&
      /海外|国外|日本に住所|国内に住所|一時帰国/.test(q) &&
      !/登録車|ドメイン|免除|更新料|入国/.test(q)
    )
      return ask(
        'renewal',
        '海外で暮らす方の、どの更新手続ですか？',
        noPersonal,
        {
          symbol: 'globe',
          label: '日本の運転免許を更新',
          hint: '一時帰国中の住所と必要書類',
          question: '運転免許証の更新手続は海外在住で一時帰国中でも可能？',
        },
        {
          symbol: 'clock',
          label: '出国前に免許を早めに更新',
          hint: '更新期間に海外出張する場合',
          question: '海外出張で運転免許の期間前更新をするときの必要書類は？',
        },
      )
    if (
      /代理|本人(?:以外|でなく|でな[いく]|しか|じゃな|だけ)|家族.*代わり/.test(q) &&
      /再交付|再発行/.test(q)
    )
      return ask(
        'certificate',
        'どの書類を本人以外が申請しますか？',
        noPersonal,
        {
          symbol: 'id',
          label: '運転免許証を再交付',
          hint: '本人が窓口に行く必要があるか',
          question: '運転免許の再交付は代理人に頼める？',
        },
        {
          symbol: 'files',
          label: '住民票の写しを取得',
          hint: '代理請求と委任状を確認',
          question: '住民票の写しを代理人が請求するときの委任状は必要？',
        },
      )
    if (
      (/他県|県外|別の(?:県|都道府県)|ほかの県/.test(q) &&
        /申請(?:書|用紙)|書式|申請の様式/.test(q) &&
        /使|利用|受理|提出|有効|可能|通用/.test(q)) ||
      (/運輸支局/.test(q) && /申請書|書類|証明書/.test(q) && /訂正|直し|直せ|間違|誤記/.test(q))
    )
      return ask(
        'certificate',
        'どの申請書や証明書を確認しますか？',
        '用紙の利用可否と、交付された証明書の訂正は別に確認します。書類名だけを選んでください。',
        {
          symbol: 'car',
          label: '車庫証明の申請用紙',
          hint: 'ほかの都道府県の様式が使えるか',
          question: '車庫証明の申請に他県の様式は使えますか？',
        },
        {
          symbol: 'files',
          label: '交付された車庫証明',
          hint: '間違いに気づいた場合の訂正',
          question: '交付後に車庫証明の誤記を訂正したい。どうすればいい？',
        },
      )
    if (
      /^(?:来週|明日|今日|本日|平日|土日|土曜日|日曜日|そちら|窓口)?(?:の)?(?:申請(?:の)?|窓口(?:の)?)?受付(?:は|の)?(?:時間|何時|曜日)|^何時まで(?:受付|申請)/.test(
        q,
      ) &&
      !/大会|応募|時給|申し込み|整理券|抽選|募集|当選|予約を変更|変更したい|[0-9]/.test(q)
    )
      return ask(
        'certificate',
        'どの手続の受付窓口を探していますか？',
        '当日の営業状況は確認できません。案内から該当する窓口と、最新の受付時間の確認先を探します。',
        office,
        garage,
      )
    if (
      /小さい子|子ども|子供|こども|幼児|乳児|赤ちゃん|子連れ/.test(q) &&
      /連れて(?:い|行|って)|同伴|一緒に行/.test(q) &&
      !/行く(?:先|場所)|危険|旅行|公園|飛行機|新幹線|飲食|裁判|事件|相談会|面会|海外|勤務|店|施設|結婚式|現場|法廷|保護者|保護|親権|免除|ツアー|見学|酒|映画|入場|図書館|試験/.test(
        q,
      )
    )
      return ask(
        'certificate',
        '子どもと一緒に行く窓口や手続を教えてください',
        '同伴できるかは訪問先ごとに違います。手続名を選ぶか、元の質問に訪問先の種類を加えてください。',
        {
          symbol: 'person',
          label: '運転免許の更新講習',
          hint: '子どもの同伴と会場への確認',
          question: '子どもを連れて免許の更新講習に行けますか？',
        },
      )
  }
}
