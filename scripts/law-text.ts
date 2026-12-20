import type { LawNode, ElementNode } from './source-format.ts'

// Shared by the decision ledger and the independent, larger text index.
// Hide the reading of ruby text and the paragraph label. Keep item titles, line breaks and cell boundaries.
export function* find(node: LawNode, tag: string): Generator<ElementNode> {
  if (typeof node === 'string') return
  if (node.tag === tag) yield node
  else for (const child of node.children) yield* find(child, tag)
}
export function render(node: LawNode): string {
  if (typeof node === 'string') return node
  if (['Rt', 'ParagraphNum'].includes(node.tag)) return ''
  const delimiter =
    node.tag === 'TableRow'
      ? ' ｜ '
      : ['Table', 'Paragraph', 'List', 'Item', 'TableStruct', 'Subitem1', 'Subitem2'].includes(node.tag)
        ? '\n'
        : node.tag === 'ItemSentence'
          ? '　'
          : ''
  return node.children.map(render).filter(Boolean).join(delimiter).trim()
}
