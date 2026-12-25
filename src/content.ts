import { resource } from './assets'
import quotesRaw from './content/quotes.json'
import archiveRaw from './content/archives.json'
import storyRaw from './content/scenes.json'
import questionsRaw from './content/questions.json'
import bossRaw from './content/boss.json'
export { default as sources } from './content/sources.json'

export type Quote = [speaker: string, page: number, text: string]
export type Card = [id: string, type: string, title: string, person: string, reading: string]
export type Puzzle = {
  type: 'tag' | 'divide' | 'choice' | 'scales' | 'compare'
  title: string
  task: string
  intro: string
  reveal: string
  hint?: string
  quote?: string
  target?: string
  options?: string[]
  outcomes?: string[]
  actual?: string
  items?: string[]
  targets?: string[]
  order?: number[]
  quotes?: string[]
}
export type Scene = Omit<(typeof storyRaw)[number], 'people' | 'cards' | 'lines' | 'puzzle'> & {
  cards: Card[]
  people: Record<string, string>
  lines: [id: string, gloss: string, aside?: string][]
  puzzle: Puzzle
}
export type Archive = (typeof archiveRaw)[number]
export type Question = (typeof questionsRaw)[number]

export const quotes = quotesRaw as unknown as Record<string, Quote>
export const archives = archiveRaw
export const scenes = storyRaw as unknown as Scene[]
export const questions = Object.fromEntries(questionsRaw.map((q) => [q.id, q]))
export const boss = { ...bossRaw, readings: bossRaw.readings as Record<string, string> }
export const allCards = scenes.flatMap((s) => s.cards)
export const cardById = Object.fromEntries(allCards.map((card) => [card[0], card]))
export const numerals = ['I', 'II', 'III', 'IV', 'V']
export const lanes = ['p', ...scenes.map((s) => s.id)]
export const totalQuestions = questionsRaw.length
export const targetScore = (id: string) => (id === 'p' ? 4 : 2)
export const chapterName = (id: string) => scenes.find((s) => s.id === id)?.title || 'The Sky Archive'
export const compact = (s: string) => s.replace(/\s+/g, ' ').trim()
export const quotation = (id: string) => '“' + compact(quotes[id][2]) + '”'
export const insertQuotes = (text: string) => text.replace(/\{(\w+)\}/g, (_, id) => quotation(id))
export const label = (person: string) =>
  person === 'Lear' ? 'King Lear' : person === 'France' ? 'King of France' : person
export const asArray = (answer: number | number[]) => (Array.isArray(answer) ? answer : [answer])
export const correct = (attempt: number[], key: number | number[]) => {
  const answer = asArray(key)
  return answer.length === attempt.length && answer.every((v, i) => v === attempt[i])
}
export const responseText = (q: Question, selection: number[]) =>
  selection.map((i) => insertQuotes(q.options[i])).join(' → ')
export const art = (id: string) => resource('./art/' + id + '.webp')

// UV windows in the three transparent, hand-composed portrait sheets.
export const portraits: Record<string, [string, number, number, number, number]> = {
  Lear: ['kings', 0, 548, 5, 925],
  France: ['kings', 566, 1101, 55, 925],
  Burgundy: ['kings', 1122, 1672, 65, 925],
  Gloucester: ['courtmen', 0, 560, 75, 875],
  Edmund: ['courtmen', 564, 1097, 75, 875],
  Kent: ['courtmen', 1108, 1672, 72, 875],
  Goneril: ['daughters', 0, 566, 52, 924],
  Regan: ['daughters', 578, 1140, 58, 924],
  Cordelia: ['daughters', 1148, 1672, 76, 924],
}
export const archiveBounds = [0, 393, 791, 1191, 1586, 1983]
