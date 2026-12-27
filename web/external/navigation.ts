const pages = {
  first: ['初めて見る質問での評価', '外部FAQ 1,371問で、最初のテーマ選びを調べました。'],
  again: ['修正前後の比較', '取りこぼしを修正後、同じ質問を再測定しました。'],
  second: ['新しい質問での評価', '新たな588問で、必要な計算や案内を選べたか比較しました。'],
  third: [
    '別の出典での初見評価',
    '労働・地方税・家事事件・個人情報の357問で、最初の計算の選択と案内を検査しました。',
  ],
  'ninth-confirm': [
    '質問への応答を検証',
    '第9回　初回とは別の発行元から選んだ212問と、分野をまたぐ39組で検証しました。',
  ],
  ninth: ['質問への応答を検証', '第9回　公的FAQの210問と、分野をまたぐ45組で最初の応答を比べました。'],
  'eighth-confirm': [
    '質問への応答を検証',
    '第8回　初回と異なる10資料から159問を選び、改善した版を複合19組でも検査しました。',
  ],
  eighth: ['質問への応答を検証', '第8回　初見の393問と複合76組で、聞き違いと見落としを調べました。'],
  seventh: ['質問への応答を検証', '初見の375問と別件79組。期待した判定・案内と、最初の応答を比べました。'],
  sixth: ['質問への応答を検証', '生活相談183問と自転車98問で、初回に選んだ判定と案内を検査しました。'],
  fifth: [
    '初見の質問での判定と案内',
    '第5回　相談40問と交通28問。質問を読んだ直後に、どの判定と案内を開くかを検査しました。',
  ],
  'fifth-known': [
    '第5回の再検査',
    '初見で取りこぼした質問をもとに修正し、同じ68問を再検査しました。新しい質問への精度は測っていません。',
  ],
  fourth: ['初見の質問での判定と案内', '第4回　公式FAQの135問で、最初に選んだ判定と案内を検査しました。'],
  'fourth-known': [
    '第4回の再検査',
    '修正に使った公式FAQで、改善した項目・残った空白・未採点の案内を確認できます。',
  ],
  'third-known': [
    '第3回の再検査',
    '修正に使った質問で、初見からの変化と、今も案内できない範囲を調べました。',
  ],
  known: ['同じ質問で再検査', '2回の初見評価を終え、改善に使った質問を固定版で試し直しました。'],
  retrieval: ['条文検索の初回検査', '法令QAの140問で、質問文だけから出典の一部を含む条を探しました。'],
  try: ['手元の質問で試す', '期待するテーマを先に指定して、公開中の版が最初に選ぶテーマと比べます。'],
} as const
export function assessment(fragment: string) {
  const [, , name, id, child] = fragment.split('/')
  const key = Object.hasOwn(pages, name) ? (name as keyof typeof pages) : 'first'
  const [title, description] = pages[key]
  const section = key === 'again' ? id : name
  const suffix = ['audit', 'focus', 'municipal', 'two', 'mixed'].includes(section) ? '/' + section : ''
  const links = [
    ['first', '初回の結果', suffix],
    ['again', '修正前後の比較', '/again' + suffix],
    ['second', '新しい588問', '/second'],
    ['known', '同じ質問で再検査', '/known'],
    ['third', '第3回 357問', '/third'],
    ['third-known', '第3回の再検査', '/third-known'],
    ['fourth', '第4回 135問', '/fourth'],
    ['fourth-known', '第4回の再検査', '/fourth-known'],
    ['fifth', '第5回 68問', '/fifth'],
    ['fifth-known', '第5回の再検査', '/fifth-known'],
    ['sixth', '第6回 281問', '/sixth'],
    ['seventh', '第7回 375問', '/seventh'],
    ['eighth', '第8回 初回', '/eighth'],
    ['eighth-confirm', '第8回 別資料', '/eighth-confirm'],
    ['ninth', '第9回 初回', '/ninth'],
    ['ninth-confirm', '第9回 別資料', '/ninth-confirm'],
    ['retrieval', '条文検索 140問', '/retrieval'],
  ] as const
  return { key, name, id, child, title, description, links }
}
