import { execFileSync } from 'node:child_process'
import { mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import ts from 'typescript'
import { pinnedExamples } from './external-history.ts'
import plan from '../checks/external/sixth-plan.json' with { type: 'json' }

// Parse values, not regexes, comments or executable statements. This deliberately
// does not call the app's search, router or fact extraction with any question.
const japanese = /[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}]/u
export function literals(name: string, raw: string) {
  const found = new Set<string>()
  const add = (value: string) => {
    if (japanese.test(value)) found.add(value)
  }
  if (/\.jsonl?$/.test(name)) {
    for (const text of name.endsWith('.jsonl') ? raw.trim().split(/\r?\n/) : [raw])
      if (text.trim())
        JSON.parse(text, (key, value) => {
          add(key)
          if (typeof value === 'string') add(value)
          return value
        })
  } else if (/\.tsx?$/.test(name)) {
    const walk = (node: ts.Node) => {
      if (ts.isStringLiteralLike(node) || ts.isTemplateLiteralToken(node) || ts.isJsxText(node))
        add(node.text)
      ts.forEachChild(node, walk)
    }
    walk(ts.createSourceFile(name, raw, ts.ScriptTarget.Latest))
  } else if (name.endsWith('.css')) {
    for (const [, t] of raw.matchAll(/['"]([^'"\r\n]+)['"]/g)) add(t)
  }
  return found
}

export async function sixthExamples(candidate = plan.candidate) {
  const { examples, sources } = await pinnedExamples(candidate)
  const dir = resolve(mkdtempSync('.local/external/sixth-inputs-'))
  const values = new Set<string>()
  try {
    const roots = ['src', 'web', 'checks', 'test', 'e2e']
    const tar = dir + '/fixed.tar'
    execFileSync('git', [
      'archive',
      '--format=tar',
      '-o',
      tar,
      candidate,
      ...roots,
      'data/salary-sources.lock.json',
    ])
    execFileSync('tar', ['-xf', tar, '-C', dir])
    for (const root of roots) {
      const files = readdirSync(dir + '/' + root, { recursive: true, withFileTypes: true })
      for (const f of files) {
        if (!f.isFile()) continue
        for (const t of literals(f.name, readFileSync(resolve(f.parentPath, f.name), 'utf8'))) values.add(t)
      }
    }
    const docs: { url: string }[] = JSON.parse(
      readFileSync(dir + '/data/salary-sources.lock.json', 'utf8'),
    ).documents
    return {
      examples,
      literals: [...values].sort(),
      sources: [...new Set([...sources, ...docs.map((s) => s.url)])].sort(),
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}
