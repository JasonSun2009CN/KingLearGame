import { readFileSync, statSync } from 'node:fs'
import { checkQuotes } from './text-check.mjs'
import assert from 'node:assert/strict'
const data = (id) => JSON.parse(readFileSync(new URL('../src/content/' + id + '.json', import.meta.url)))
const [scenes, quotes, archives, questions, boss] = ['scenes', 'quotes', 'archives', 'questions', 'boss'].map(
  data,
)
const pdf = process.env.LEAR_PDF || (process.argv[2] === '--pdf' ? process.argv[3] : undefined)
checkQuotes(pdf)
const unique = (a) => new Set(a).size === a.length
function permutation(order, items) {
  assert.deepEqual(
    [...order].sort(),
    items.map((_, i) => i),
  )
}
const cards = scenes.flatMap((s) => s.cards.map((c) => c[0]))
assert.equal(scenes.length, 5)
assert.equal(archives.length, 5)
assert.equal(questions.length, 20)
assert(unique(questions.map((q) => q.id)))
assert(unique(cards))
for (const entry of archives) {
  if (entry.items) permutation(entry.order, entry.items)
  if (entry.matches) assert.equal(entry.matches.length, entry.items.length)
  if (entry.options) assert(entry.options[entry.answer])
}
for (const id of ['p', ...scenes.map((s) => s.id)]) {
  const group = questions.filter((q) => q.id[0] === id)
  assert.equal(group.length, id === 'p' ? 5 : 3)
  for (const q of group) {
    assert(q.prompt && q.explanation && q.options.length >= 3 && unique(q.options))
    if (Array.isArray(q.answer)) permutation(q.answer, q.options)
    else assert(q.options[q.answer])
    for (const word of [q.prompt, ...q.options]) {
      for (const [, key] of word.matchAll(/\{(\w+)\}/g)) assert(quotes[key], 'Missing quote ' + key)
    }
  }
}
let beats = 0
for (const scene of scenes) {
  const { id, cast, lines, cards, puzzle } = scene
  assert.equal(lines.filter((l) => l[0] === '!').length, 1)
  assert.deepEqual(new Set(cards.map((c) => c[1])), new Set(['Character', 'Theme', 'Quotation', 'Language']))
  for (const [key, type, title, person, analysis] of cards) {
    assert(quotes[key] && type && title && analysis && scene.people[person], id + ' card ' + key)
  }
  for (const [i, [key, gloss]] of lines.entries()) {
    if (key === '!') continue
    const active = scene.change && i >= scene.change.at ? scene.change.cast : cast
    assert(quotes[key] && gloss, id + ' dialogue ' + i)
    assert(active.includes(quotes[key][0]), 'Off-stage speaker ' + id + ' ' + key)
    assert(
      active.every((name) => scene.people[name]),
      'Missing reading in ' + id,
    )
    beats++
  }
  if (puzzle.quote) assert(quotes[puzzle.quote])
  if (puzzle.target) assert(quotes[puzzle.quote][2].split(' ').includes(puzzle.target))
  if (puzzle.quotes) assert(puzzle.quotes.every((key) => quotes[key]))
  if (puzzle.actual) assert.equal(puzzle.actual, lines[lines.findIndex((l) => l[0] === '!') + 1][0])
  if (puzzle.outcomes) assert.equal(puzzle.options.length, puzzle.outcomes.length)
}
const supplement = data('supplement')
const spoken = scenes.flatMap((s) => s.lines.map((l) => l[0]).filter((k) => k !== '!'))
assert.deepEqual(
  [...spoken, ...Object.keys(supplement)].sort(),
  Object.keys(quotes).sort(),
  'The index must cover every extract exactly once',
)
for (const [lane, text] of Object.values(supplement)) assert(scenes.some((s) => s.id === lane) && text)
console.log(
  archives.length +
    ' archives, ' +
    beats +
    ' spoken extracts, ' +
    scenes.length +
    ' scene interactions, ' +
    cards.length +
    ' cards, ' +
    questions.length +
    ' questions checked.',
)
assert(unique(boss.points.map((p) => p.id)))
for (const point of boss.points) {
  for (const id of point.links)
    assert(cards.includes(id) && boss.readings[id], point.id + ' missing evidence ' + id)
}
// Enumerate the entire decision tree. Every legal partial outline must have
// at least one completion, and every complete one must include both sides.
let paths = 0
for (const pos of boss.positions) {
  let solutions = 0
  function walk(used, ids) {
    if (used.length === 3) {
      assert.equal(new Set(used.map((p) => p.side)).size, 2)
      solutions++
      return
    }
    const side = pos.sides[used.length]
    const options = boss.points.filter((p) => (side === 'either' || p.side === side) && !used.includes(p))
    const before = solutions
    for (const option of options) {
      const links = option.links.filter((id) => !ids.includes(id))
      assert(links.length, 'No unused evidence for ' + option.id)
      for (const link of links) walk([...used, option], [...ids, link])
    }
    assert(solutions > before, 'Dead end in ' + pos.label)
  }
  walk([], [])
  console.log(pos.label + ' · ' + solutions + ' valid outlines')
  paths += solutions
}
assert(paths > 0)
for (const file of [
  'art/sky.webp',
  'art/corridor.webp',
  'art/court.webp',
  'art/wrath.webp',
  'art/courtmen.webp',
  'art/daughters.webp',
  'art/kings.webp',
  'art/archives.webp',
  'audio/breeze.mp3',
  'audio/sky-theme.mp3',
  'audio/court-theme.mp3',
]) {
  assert(statSync(new URL('../public/' + file, import.meta.url)).size > 5000, 'Missing asset ' + file)
}
console.log('All content checks passed.')
