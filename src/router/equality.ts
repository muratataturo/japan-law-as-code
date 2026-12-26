// Legal questions often quote a word (e.g. dismissal or harassment)
// as background. Identify the actual request before proposing any facts.
export const equalityIds = new Set([
  'visitweeks',
  'pregend',
  'sexbias',
  'powercheck',
  'customercheck',
  'reportharm',
  'equalpart',
  'explainpart',
  'unionharm',
  'bargain',
  'strikevote',
])
const baby = /妊娠|妊婦|出産後|産後(?!パパ)/
const medical = /妊(?:産)?婦(?:健康診査|健診|検診)|母性健康管理|健康診査|健診|検診|保健指導/
const sex =
  /男女(?:の)?差|男女で|男性.{0,8}女性|女性.{0,8}男性|(?:女性|男性|女|男)(?:である|という|だから|にだけ|だけ|しか|のみ|を理由|に限|なら|は|限定)|性別/
const job =
  /募集|採用|求人|応募|配置|昇進|昇格|降格|教育訓練|業務の配分|職種|正社員登用|雇用形態|退職勧奨|定年|解雇|雇止め|契約(?:の)?更新/
const customer = /カスハラ|カスタマーハラスメント/
const power = /パワハラ|パワーハラスメント/
const harass = /ハラスメント|パワハラ|カスハラ|マタハラ|セクハラ/
const elements =
  /[3三]つ|[3三]要素|定義|要素|要件|該当|あたる|当たる|あたり|当たり|成立|判断(?:の)?基準|(?:の|になる|と(?:な|認め))条件|どういう|どのような(?:こと|もの|行為|言動|場合)|何を.{0,14}(?:ハラ|ハラスメント)と(?:いい|言い)|どこから|境界|線引|どんな|何が|かどうか|とは([?。]|$|何)|なりますか|になる[?のか]/
const training =
  /勉強会|啓発資料|研修|事例集|セミナー|動画|ポスター|統計|論文|件数|の意味を英語|対策マニュアル/
const contact =
  /どこ(?:へ|に|で)|相談窓口|相談先|電話番号|誰に|どなたに|どこが|どう対応|対処法|防止措置|義務化|施行日|罰則|証拠を集め|対策方法|慰謝料の相場/
const harm =
  /不利(?:益)?|扱いが悪|報復|仕返し|降格|処分|減給|異動|配置転換|左遷|解雇|クビ|雇い?止め|シフト.{0,8}(?:減|外)|減ら|更新.{0,5}(?:断|拒|されな)/
const exitPressure =
  /辞めさせられ|辞めざるを|退職(?:せざる|に追い込|を迫ら)|(?:問題児|トラブルメーカー)(?:として)?扱/
const union =
  /労働組合|労組|組合(?:の|へ|への)?加入|組合員|組合活動|組合を(?:結成|作|つく)|(?:労働)?組合に(?:入|加入)|労働委員会.{0,9}(?:救済|申立|申し立)/
const part =
  /(?<!ア)パート(?!ナ|代|マンション|タイム職員の年金)|アルバイト|バイト|非正規|契約社員|有期(?:雇用|契約|労働|社員)|短時間(?:労働者|社員|雇用|勤務者)/
const treatment =
  /待遇|同一労働|均等(?:待遇)?|同じ(?:仕事|業務)|職務内容|仕事(?:の)?内容|労働条件|給料|賃金|ボーナス|賞与|手当/
const explaining = /説明|理由(?:を|が|は|も|[?]|について)|根拠を(?:聞|尋|知)|聞け|聞い|教えてもら|尋ね|開示/
const money =
  /扶養|住宅ローン|確定申告|課税|所得税|年金|失業|基本手当|休業給付|年末調整|税金|健康保険|雇用保険|社会保険|加入要件/
export function equalityRequests(raw: string) {
  const s = raw.normalize('NFKC').replace(/\s/g, '')
  const picked = new Map<string, string>()
  function add(id: string, hit?: string) {
    if (hit && !picked.has(id)) picked.set(id, hit)
  }
  const qs = s.split(/[。?!;]+/).filter(Boolean)
  for (const [i, q] of qs.entries()) {
    if (/公務員|船員|外国法|海外の会社|他国の|勤務先のない/.test(q)) continue
    const prev = qs[i - 1] ?? ''
    const last = prev.slice(-45)
    const pair = last + q
    const previousPregnant = baby.test(last) && !/友人|同僚|奥さん|妻が|予定日|出産祝い/.test(last)
    if (
      (baby.test(q) || previousPregnant || /母性健康管理/.test(q)) &&
      medical.test(q) &&
      !/健診費|健診の費用|検診料|補助券|助成|病院選び|何が分かる|医療費|検査結果|検査の内容|給付|自己負担|予約方法|切迫|診断書の料金/.test(
        q,
      ) &&
      /通院|休み|休め|休暇|会社|職場|時間|確保|仕事|勤務|受けに行|行け|何週|何回|何日|間隔|頻度|回数|どれくらい|認め|取れる/.test(
        q,
      )
    )
      add('visitweeks', q.match(medical)?.[0])
    if (
      (baby.test(q) || previousPregnant) &&
      /解雇|クビ|首に(?:な|さ)/.test(q) &&
      !/退職勧奨|妊娠を理由に解雇された人の割合|妊娠検査|退職証明|解雇理由証明/.test(q) &&
      (!/予告(?:手当)?|何日前|解雇制限|産前産後休業/.test(q) ||
        /均等法|特則|原則無効|他の理由|(?:解雇|クビ).{0,8}(?:手当も|、|。|、?予告手当も)|妊娠(?:したこと|中)を理由/.test(
          q,
        ))
    )
      add('pregend', q.match(/妊娠中|妊娠した|妊婦を|解雇(?!予告)|クビ|首に/)?.[0] ?? q.match(baby)?.[0])
    if (
      sex.test(q) &&
      job.test(q) &&
      !/性的言動|セクハラ|契約更新料|性別欄|労災|税金|年金|統計|求人(?:サイト|情報)|産休|妊娠|出産|休業/.test(
        q,
      ) &&
      /差別|違い|性別|(?:男女で|男性と女性|女性と男性).{0,12}(?:分け|違う|異な)|だけ|に限|限定|のみ|女性という|男性という|は昇進|しか/.test(
        q,
      )
    )
      add('sexbias', q.match(sex)?.[0])
    const reported =
      harass.test(pair) &&
      /相談|調査|協力|申告|告発|通報|事実を(?:話|述べ)|証言/.test(pair) &&
      (harm.test(q) ||
        (exitPressure.test(q) &&
          !/友人|別会社|同僚が|本人の希望|別件|他の件|家族が|別の職場|わけでは|ではな(?:い|く)|迫られてい(?:な|ませ)/.test(
            q,
          ))) &&
      !training.test(q)
    if (reported && !/どこ(?:へ|に)|慰謝料|不当解雇の賠償/.test(q))
      add('reportharm', q.match(harass)?.[0] ?? q.match(harm)?.[0] ?? q.match(exitPressure)?.[0])
    const twoGoals =
      /(?:要件|要素|該当(?:性|するか)|あたるか|当たるか|定義|になるか|かどうか)(?:と|や|、|も)|(?:相談先|窓口)(?:と|や|、|も).{0,15}(?:要件|要素|定義|該当)/.test(
        q,
      )
    if (!training.test(q) && (!contact.test(q) || twoGoals) && (!reported || elements.test(q))) {
      if (
        power.test(q) &&
        (elements.test(q) ||
          /(?:これ|それ|暴言|行為|叱責|要求|嫌がらせ|勤務|上司|同僚).{0,22}(?:パワハラ|カスハラ|ハラスメント)$/.test(
            q,
          ) ||
          (/上司|同僚|叱責|叱ら|部下|この言動|職場.{0,6}(?:暴言|無視)/.test(q) &&
            /ハラ(?:ですか|か$|になる|でしょ|に該当)/.test(q)))
      )
        add('powercheck', q.match(power)?.[0])
      if (
        customer.test(q) &&
        (elements.test(q) ||
          /(?:これ|それ|暴言|行為|叱責|要求|嫌がらせ|勤務|上司|同僚).{0,22}(?:パワハラ|カスハラ|ハラスメント)$/.test(
            q,
          ) ||
          (/顧客|利用者|お客|取引先|暴言|クレーム/.test(q) && /ハラ(?:ですか|か$|になる|でしょ)/.test(q)))
      )
        add('customercheck', q.match(customer)?.[0])
    }
    if (
      (part.test(q) || part.test(last) || /パートタイム・有期雇用労働法|待遇差|同一労働同一賃金/.test(q)) &&
      treatment.test(q) &&
      !/短時間勤務の制度|パートナー|労働条件通知書|育休|産休|労働契約書|在職証明/.test(q) &&
      (!money.test(q) || /均等待遇|待遇差/.test(q))
    ) {
      const explain =
        explaining.test(q) && /待遇|賃金.{0,6}(?:差|違)|給料.{0,6}(?:違|差)|正社員との違い|待遇の相違/.test(q)
      if (explain) add('explainpart', q.match(/待遇差|待遇の違い|待遇|給料|賃金|正社員との違い/)?.[0])
      if (
        /均等待遇|同一労働同一賃金|均等な待遇/.test(q) ||
        (!explain &&
          /待遇差|差別|待遇も同じ|待遇(?:は|に|が).{0,5}違|(?:賞与|ボーナス|賃金|給料|基本給|手当).{0,8}(?:差をつけ|差は|格差|が違う|に差|同じで)|同じ待遇/.test(
            q,
          ))
      )
        add('equalpart', q.match(/均等待遇|同一労働同一賃金|待遇差|賞与|賃金|手当|待遇|給料|ボーナス/)?.[0])
    }
    if (
      union.test(pair) &&
      harm.test(q) &&
      !/健康保険組合|管理組合|協同組合|共済組合|任意継続|税金|組合費|株主総会|団交拒否の救済/.test(pair) &&
      /加入|組合員|組合活動|結成|不当労働行為|救済申立|労働委員会に|組合.{0,3}(?:入|作|つく)/.test(pair)
    )
      add('unionharm', q.match(union)?.[0] ?? q.match(harm)?.[0])
    if (/団体交渉|団交/.test(q) && /断|拒|応じ|開催しな|拒否|無視|拒む|拒ん|応諾/.test(q))
      add('bargain', q.match(/団体交渉|団交/)?.[0])
    if (
      /同盟罷業|ストライキ|スト(?:権|決議|を決|の賛成|の投票|の決議)/.test(q) &&
      /無記名|投票|賛成|決議|過半数|何人|多数|何票|何割/.test(q) &&
      !/野球|ゲーム|ボウリング|ストライク|ベスト|テスト|コスト|イラスト/.test(q)
    )
      add('strikevote', q.match(/同盟罷業|ストライキ|スト(?:権|決議|を決|の賛成|の投票|の決議)/)?.[0])
  }
  return picked
}
