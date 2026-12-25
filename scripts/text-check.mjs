// Verify every excerpt against a user's copy. No source PDF is distributed.
import { readFileSync, writeFileSync } from 'node:fs'
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { pathToFileURL } from 'node:url'
import assert from 'node:assert/strict'

const root = new URL('../src/content/', import.meta.url)
const load = (file) => JSON.parse(readFileSync(new URL(file, root), 'utf8'))
const quotes = load('quotes.json')
const sealFile = new URL('./edition.json', import.meta.url)
const compact = (s) => s.replace(/\s+/g, ' ').trim()
const checksum = (s) => createHash('sha256').update(s).digest('hex')
const inventory = Object.fromEntries(
  Object.entries(quotes).map(([id, row]) => [id, checksum(JSON.stringify(row))]),
)

// Keep speaker state across page breaks. "SCENE II" is on the last relevant page.
function readScene(pdf) {
  const text = execFileSync('pdftotext', ['-layout', '-f', '2', '-l', '12', pdf, '-'], { encoding: 'utf8' })
  const aliases = { 'KING LEAR': 'Lear', LEAR: 'Lear', 'KING OF FRANCE': 'France' }
  const cast =
    /^(KENT|GLOUCESTER|EDMUND|KING LEAR|LEAR|GONERIL|REGAN|CORDELIA|BURGUNDY|KING OF FRANCE|ALBANY CORNWALL)$/
  const chunks = []
  let speaker = ''
  for (const [i, block] of text.split('\f').entries()) {
    let lines = []
    const flush = () => {
      if (speaker && lines.length) chunks.push({ page: i + 2, speaker, text: compact(lines.join(' ')) })
      lines = []
    }
    for (const line of block.split('\n').map((line) => line.trim())) {
      if (line.startsWith('SCENE II.')) break
      if (!line || /^\d+$/.test(line)) continue
      if (cast.test(line)) {
        flush()
        speaker = aliases[line] || line[0] + line.slice(1).toLowerCase()
      } else if (/^(Enter |Exit|Exeunt|Sennet|Flourish|Giving |Laying |To [A-Z])/.test(line)) {
        flush()
      } else lines.push(line.replace(/^\[Aside\] /, ''))
    }
    flush()
  }
  return chunks
}
export function checkQuotes(pdf, update = false) {
  if (pdf) {
    const source = readScene(pdf)
    const problems = []
    for (const [id, [who, page, words]] of Object.entries(quotes)) {
      const excerpt = compact(words)
      const found = source.find(
        (row) => row.page === page && row.speaker === who && row.text.includes(excerpt),
      )
      if (!found) problems.push(`${id} · ${who}, p. ${page} · ${excerpt}`)
    }
    assert(!problems.length, 'Text / page / speaker mismatch:\n' + problems.join('\n'))
    const edition = {
      source: 'King-Lear-PDF.pdf · NoSweatShakespeare, Act I Scene I, pp. 2–12',
      textDigest: checksum(JSON.stringify(source)),
      inventory,
    }
    if (update) writeFileSync(sealFile, JSON.stringify(edition, null, 2) + '\n')
    console.log(
      'Checked words, punctuation, speaker and page for ' +
        Object.keys(quotes).length +
        ' excerpts against the PDF.',
    )
  }
  const reference = JSON.parse(readFileSync(sealFile, 'utf8'))
  assert.deepEqual(
    inventory,
    reference.inventory,
    'Quotes have changed. Verify with the source PDF before updating edition.json.',
  )
  console.log(
    'All ' + Object.keys(inventory).length + ' quotation records match the verified edition snapshot.',
  )
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  checkQuotes(process.argv[2], process.argv.includes('--record'))
}
