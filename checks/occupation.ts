import type { Probe, Suite } from './scenarios.ts'

// Use integer quotient and remainder, independent of the rule's cross product.
// Include comparator weeks whose three-quarter point is between two minutes.
function hours(p: Probe) {
  const schedule: [string, string, number][] = [
    ['ordinary', 'open', 12],
    ['ordinary', 'year', 12],
    ['night', 'open', 6],
    ['night', 'year', 6],
    ['night', 'half', 6],
  ]
  for (const [job, term, minMonths] of schedule) {
    for (const usual of [1, 2, 3, 4, 35 * 60, 35 * 60 + 1, 2250, 2399, 2400, 2401, 10080]) {
      const threshold = usual - Math.floor(usual / 4)
      for (let weekly = 1; weekly <= Math.min(usual + 1, 10080); weekly++) {
        const required = Number(weekly >= threshold)
        p({ job, term, weekly, usual }, required ? 'met' : 'unmet', { minMonths, threshold, required })
      }
    }
  }
  for (const job of ['ordinary', 'night']) {
    p({ job, term: 'review' }, 'review')
    p({ job, term: 'short' }, 'unmet', { required: 0, minMonths: job === 'night' ? 6 : 12 })
    for (const key of ['usual', 'weekly']) {
      for (const n of [0, -1, 30.25, 10081])
        p({ job, term: 'open', usual: 2400, weekly: 1800, [key]: n }, 'invalid')
      p({ job, term: 'open', [key]: 2400 }, 'missing')
      p({ job, term: 'short', [key]: 30 }, 'invalid')
    }
  }
  p({ job: 'ordinary', term: 'half' }, 'unmet', { required: 0, minMonths: 12 })
  p({ job: 'review' }, 'review')
  p({ job: 'review', term: 'year' }, 'invalid')
}
function size(p: Probe) {
  for (const place of ['floor', 'office']) {
    for (let workers = 1; workers <= 500; workers++) {
      if (workers < 30 || workers >= 50) {
        p({ place, workers }, 'calculated', { lying: workers < 30 ? 0 : 1 })
        p({ place, workers, women: 0 }, 'invalid')
      } else {
        p({ place, workers }, 'missing')
        for (let women = 0; women <= workers; women++)
          p({ place, workers, women }, 'calculated', { lying: women < 30 ? 0 : 1 })
        p({ place, workers, women: workers + 1 }, 'invalid')
        p({ place, workers, women: -1 }, 'invalid')
      }
    }
    p({ place, workers: 0 }, 'invalid')
    p({ place, workers: 1000000 }, 'calculated', { lying: 1 })
    p({ place, workers: 1000001 }, 'invalid')
  }
  p({ place: 'review' }, 'review')
  p({ place: 'review', workers: 1 }, 'invalid')
}
export const occupationSuites: Suite[] = [
  {
    rule: 'exampart',
    method:
      '本人の週分数を1分ずつ変えて比較。通常の週分数から4分の1の整数部分を引き、1分未満の差、雇用期間と特定業務の有無を独立に照合。',
    generate: hours,
  },
  {
    rule: 'examtime',
    method: '一般、特定業務、歯科の間隔・配置替え、胸部検査の特則を別々に照合。',
    generate(p) {
      p({ exam: 'regular' }, 'calculated', { interval: 12, placement: 0 })
      p({ exam: 'night' }, 'calculated', { interval: 6, placement: 1, chest: 12 })
      p({ exam: 'dental' }, 'calculated', { interval: 6, placement: 1 })
      p({ exam: 'review' }, 'review')
      p({ exam: 'voluntary' }, 'invalid')
      p({}, 'missing')
    },
  },
  {
    rule: 'examentry',
    method: '受診歴、期間経過、証明と項目の一致ごとに再検査を必要とする項目が残るかを確認。',
    generate(p) {
      for (const prior of ['none', 'old', 'missing']) p({ prior }, 'calculated', { omitSome: 0, repeat: 1 })
      p({ prior: 'some' }, 'calculated', { omitSome: 1, repeat: 1 })
      p({ prior: 'all' }, 'calculated', { omitSome: 1, repeat: 0 })
      p({ prior: 'review' }, 'review')
      p({}, 'missing')
      p({ prior: 3 }, 'invalid')
    },
  },
  {
    rule: 'examreport',
    method:
      '常時1〜500人の一般の定期分、人数を条件にしない有害業務の定期歯科健診と雇入れ時のみの健診を照合。',
    generate(p) {
      for (let workers = 1; workers <= 500; workers++) {
        p({ kind: 'period', workers }, 'calculated', { fileReport: workers <= 49 ? 0 : 1 })
        for (const kind of ['dental', 'entry', 'review']) p({ kind, workers }, 'invalid')
      }
      p({ kind: 'period' }, 'missing')
      p({ kind: 'period', workers: 0 }, 'invalid')
      p({ kind: 'dental' }, 'calculated', { fileReport: 1 })
      p({ kind: 'entry' }, 'calculated', { fileReport: 0 })
      p({ kind: 'review' }, 'review')
    },
  },
  {
    rule: 'examrecord',
    method: '通常、別の医師、自発的の3経路ごとに保存年数と有所見時の意見聴取の月数を照合。',
    generate(p) {
      for (const route of ['company', 'substitute'])
        p({ route }, 'calculated', { years: 5, opinionMonths: 3 })
      p({ route: 'self' }, 'calculated', { years: 5, opinionMonths: 2 })
      p({ route: 'review' }, 'review')
      p({}, 'missing')
      p({ route: 'special' }, 'invalid')
    },
  },
  {
    rule: 'restspace',
    method: '事務所、通常の作業場、有害な現場、坑内の例外と適用関係不明を比較。',
    generate(p) {
      for (const place of ['office', 'ordinary']) p({ place }, 'calculated', { outside: 0 })
      p({ place: 'harmful' }, 'calculated', { outside: 1 })
      for (const place of ['pit', 'review']) p({ place }, 'review')
      p({}, 'missing')
      p({ place: 'factory' }, 'invalid')
    },
  },
  {
    rule: 'liespace',
    method:
      '事務所・現場別に1〜500人を検査し、総数が30〜49人なら内数の全組合せを照合。範囲外や不要な値を拒否。',
    generate: size,
  },
  {
    rule: 'napspace',
    method: '睡眠の必要性・仮眠の機会の真理値4組と不明、不要な追加値を両方の規則で確認。',
    generate(p) {
      for (const place of ['office', 'floor']) {
        for (const chance of ['nap', 'night', 'both']) p({ place, chance }, 'calculated', { sleep: 1 })
        p({ place, chance: 'neither' }, 'calculated', { sleep: 0 })
        p({ place, chance: 'review' }, 'review')
        p({ place }, 'missing')
      }
      p({ place: 'review' }, 'review')
      p({ place: 'review', chance: 'night' }, 'invalid')
    },
  },
  {
    rule: 'standseat',
    method: '継続的な立ち仕事と座る機会の2条件、その不明と欠落を両方の規則で確認。',
    generate(p) {
      for (const place of ['office', 'floor']) {
        p({ place, standing: 'often' }, 'calculated', { chair: 1 })
        for (const standing of ['none', 'mixed']) p({ place, standing }, 'calculated', { chair: 0 })
        p({ place, standing: 'review' }, 'review')
        p({ place }, 'missing')
      }
      p({ place: 'review' }, 'review')
      p({ place: 'review', standing: 'often' }, 'invalid')
    },
  },
]
