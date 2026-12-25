// Keep the licences next to the hosted game and in the self-contained file.
import { readFile, writeFile } from 'node:fs/promises'

const packages = [
  'react',
  'react-dom',
  'scheduler',
  'three',
  'lucide-react',
  '@fontsource/cinzel',
  '@fontsource/cormorant-garamond',
  '@fontsource/eb-garamond',
  '@fontsource-variable/dm-sans',
]
const sections = [
  'KING LEAR QUEST · LICENCE AND THIRD-PARTY NOTICES',
  (await readFile('LICENSE', 'utf8')).trim(),
  'Play text · William Shakespeare, King Lear, Act I Scene I. Excerpts transcribed from the supplied NoSweatShakespeare PDF, pages 2–12.\nArtwork created with OpenAI ImageGen. Music and ambience created with OpenAI Sound.\nThe game’s Sources panel lists its reading material. The project contains additional production credits.',
]
for (const name of packages) {
  const location = 'node_modules/' + name + '/'
  const manifest = JSON.parse(await readFile(location + 'package.json', 'utf8'))
  const license = (await readFile(location + 'LICENSE', 'utf8')).trim()
  sections.push(name + ' · ' + manifest.version + '\n\n' + license)
}
await writeFile('public/THIRD-PARTY-NOTICES.txt', sections.join('\n\n' + '─'.repeat(50) + '\n\n') + '\n')
console.log('Included project licence and ' + packages.length + ' runtime licences.')
