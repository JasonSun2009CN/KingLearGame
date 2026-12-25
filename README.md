# King Lear Quest

**Open [Play King Lear.html](./Play%20King%20Lear.html) in a browser to play.** Double-click the file in Finder, or drag it into an open browser window. It contains the game, fonts, illustrations, music and ambience. It runs offline with JavaScript enabled. The links under Sources need internet access if you choose to follow them.

This English-language revision game covers a context prologue and **Act 1 Scene 1**. You are an unseen witness to a family dispute. Your task is to decide how far Lear alone is responsible for the disorder. The five named sections are divisions of the same scene. The dialogue is abridged.

| The Sky Archive | The love test |
| --- | --- |
| ![Five illustrated cards above London at dawn. Shakespeare’s card is ready to open.](./docs/sky-archive.jpg) | ![Cordelia speaks an aside while Lear and her sisters stand at court.](./docs/love-test.jpg) |

## First play

1. Start with the glowing **Shakespeare** card. Tap the events in date order. Tap a placed item to undo it. Each seal opens the next activity. You need four of five correct answers at the archive check. Missed questions come back.
2. Enter the palace. Use **Next**, **Previous line**, or the arrow keys. **Auto** advances the lines and pauses for an activity. Select any visible character to pause and read a possible interpretation. **Plain English** adds an explanation below the text.
3. Explore five moments. Listen to Gloucester, divide Lear’s map, answer as Cordelia, weigh the two suitors’ priorities and compare the sisters’ public and private language. Imagined choices let you compare motives. The play follows Shakespeare’s outcome.
4. Inspect the characters or open evidence cards. Collect at least one card to open a section’s notes. Find all four for fuller notes. Each checkpoint asks three new questions and needs two correct answers. Complete each short close reading by comparing your own idea with a model. You can write or rehearse aloud.
5. In **Lear’s Wrath**, choose a position. For each shield, match a point to a collected quotation and a reading. The second shield asks you to address the other side. If a useful quotation is missing, follow the link to the notebook. Collect it and close the notebook to return to your argument.
6. At **Your verdict**, use **Download outline** to save a text file, or draft your answer first and use **Download plan & draft**. **Print notes** opens the browser print dialogue, including Save as PDF where supported. Review your argument before replacing it with another.

The crown opens **Journey** from any screen. The book opens the **Witness’s Notebook**. Escape closes a dialogue. On phones, landscape gives the stage more space. Scroll for longer passages and panels. Sound starts off. Settings offers volume, reduced motion, larger text and plain English. The stage has a static illustrated fallback for browsers without WebGL 2.

## Use the game for revision

- **Find a quotation** in the notebook works from the start. Search 66 verified extracts by word, phrase, speaker or section. Each result shows the speaker and PDF page. **Copy** adds a citation. If clipboard permission is unavailable, select the line manually.
- **Quote practice** uses cards you have collected. Try to name the speaker and explain a word or method before revealing the answer. Choose **Again** to put a line at the end of the deck.
- **Mistakes** records missed questions and explains the answers. A missed question can return as an echo. Once the last checkpoint is complete, you can retry remaining mistakes in the notebook. The results separate first attempts from recovered answers.
- **Print notes** includes earned context, collected evidence, gaps, close readings, reviewed models, corrections, and any completed outline or draft. The game gives feedback on matching and recall. The writing is for self-assessment and teacher discussion.

## Keep your progress

Autosave uses this browser’s local storage under `king-lear-quest:v1`. Keep playing from the same file and browser. A different file location, another browser, private mode, clearing site data or switching between the file and the web version may give you a different save.

In **Settings**, choose **Download backup** before moving devices, replacing a file or clearing storage. To resume elsewhere, open the game, choose **Restore backup**, select the JSON file and confirm. A backup contains your own writing and answers. Keep it private. Invalid files do not replace the current game. If storage is unavailable, download a backup before closing the tab. **Restart** has a confirmation step and keeps your preferences.

No sign-in, analytics, remote grading, uploads or external assets are needed. The game and its backups stay on your device.

## Text and teaching notes

The text follows the supplied **NoSweatShakespeare King-Lear-PDF.pdf, Act I Scene I, pages 2–12**. No class set edition was specified. Spelling and punctuation are edition-specific. For example, Goneril uses the plural *words* on page 4. Some revision materials use the singular. The full play PDF takes precedence here. The game gives page references because line numbering varies between editions.

The stage uses 59 extracts. The index adds seven for comparison. All extracts come from one quotation table. A reading, a character interpretation or a hypothetical choice is labelled separately. The prompts and final question are original practice. The game does not assign an exam-board mark.

The intended play time is 25–35 minutes before the extended writing. This estimate still needs a classroom trial. Before using the game for assessment, compare a few passages with the class edition, discuss alternative interpretations and have a teacher review the question bank. A small trial should check time to the first seal, whether learners can recover an omitted card, and how easily they can explain their counterargument. No teacher sign-off or student trial is claimed.

## Publish on GitHub Pages

For the existing branch deployment, select **Deploy from a branch → main → / (root)** under the repository’s **Settings → Pages**. Include both the root `index.html` and `Play King Lear.html` in the commit. The homepage forwards to the portable game using a relative URL, which also works under `/KingLearGame/`.

After editing game code or content, run `npm run package` and commit the regenerated `Play King Lear.html` with the source changes. GitHub Pages serves the already built file. It does not run Vite or compile TSX in this deployment mode. `.nojekyll` keeps this a static deployment.

The Vite source entry is `app/index.html`. `npm run build` still produces `dist/index.html` with separate assets for other static hosts. The source entry should be processed by Vite before publishing.

## Run from source

Use Node.js 22.12+ or Node.js 24 and npm. The portable file needs neither.

```sh
npm ci
npm run dev
```

Open the local address Vite prints. Use `npm run package` after editing to validate content, type-check, build the hosted version in `dist/` and regenerate the portable file. Use `npm run preview` to check the hosted build locally. The root `index.html` opens the portable game. Vite uses `app/index.html` for development and builds.

| Location | Contents |
| --- | --- |
| `src/content/archives.json` | Prologue activities, answers, hints and context |
| `src/content/quotes.json` | Stable quotation ID mapped to speaker, PDF page and exact text |
| `src/content/scenes.json` | Cast, stage readings, dialogue IDs, activities, cards and close readings |
| `src/content/supplement.json` | Section and commentary for the seven index-only extracts |
| `src/content/questions.json` | Checkpoints, options, correct responses and feedback |
| `src/content/boss.json` | Positions, point-to-evidence links, readings and essay task |
| `src/content/sources.json` | Edition, study materials and further reading |
| `src/game.ts`, `src/progress.ts`, `src/App.tsx` | Game rules, save validation, navigation and persistence |
| `src/art/`, `src/components/`, `src/styles/` | Three.js theatre, audio, React interface, layouts and printing |
| `public/` | Local artwork, sound, favicon and licence notices |
| `scripts/`, `tests/` | Text verification, packaging and browser tests |

### Verification

```sh
npm run verify
npm run verify -- --pdf "/path/to/King-Lear-PDF.pdf"
npm run package
npm test
npm run performance
```

- The first command checks the recorded edition snapshot, scene references, questions, card coverage and all 2,548 permitted three-link outlines. A changed quotation fails the snapshot check.
- The optional PDF command uses Poppler’s `pdftotext` to verify the wording, punctuation, speaker and page for every extract directly against the play. It folds whitespace and line wrapping only. The PDF stays outside the game. After an intentional text edit, run `node scripts/text-check.mjs "/path/to/King-Lear-PDF.pdf" --record` to update the snapshot only after direct verification succeeds. Changing editions also requires reviewing page ranges, speaker headings, prompts and citations.
- The Playwright suite uses installed Google Chrome and starts its own local Vite server. With Playwright Chromium installed, use `CHANNEL=chromium npm test`. It checks the full journey, wrong answers, every stance, backup and restore, fallback portraits, several screen sizes, accessibility and offline play. Set `SHOTS=1` to keep screenshots in `tmp/checks/`.
- The performance check samples browser animation-frame timing locally. You can also set `GAME_URL` to the local preview address to measure initial hosted resources. A real classroom device remains the best test of responsiveness.

See [Credits and art direction](./CREDITS.md), the [project licence](./LICENSE) and [runtime notices](./public/THIRD-PARTY-NOTICES.txt).

