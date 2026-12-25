# King Lear Quest · Sources and production credits

## Play and study material

William Shakespeare’s *King Lear* is a public-domain play. The spoken text follows the supplied NoSweatShakespeare **King-Lear-PDF.pdf**, Act I Scene I, PDF pages 2–12. The game uses short extracts and does not bundle the edition, its page designs or the original study files. Scene divisions within 1.1 serve the game. Characters’ names are shortened for the stage, and names such as King of France are expanded in citations.

The supplied *King Lear Quest* plan informed the game structure. The *RevisionMicheal* materials, including the Active Revision Quote Bank and the expanded character and Band 5 notes, informed the choice of evidence. The context notes and Act One, Scene One summary informed the teaching activities. The classroom readings, options, feedback, model answers and argument challenge were written for this game. The source PDF fixed quotation wording wherever notes differed. No examination board or teacher endorsement is implied.

The [source register](./src/content/sources.json) lists the historical and textual references used for further reading. They include the Shakespeare Birthplace Trust, the Royal Shakespeare Company, UK Parliament, the Royal Family, Internet Shakespeare Editions and the Folger Shakespeare Library. The same links appear under **Settings → Sources**.

## Illustrations

All eight illustrations were generated for this project with the built-in **OpenAI ImageGen** tool. The following are concise production prompt descriptions. The paintings use a common faceted, hand-painted paper-theatre style, with no embedded interface text. WebP conversion uses local compression. Portraits occupy three transparent sheets so that a character keeps the same appearance each time they enter. The court is a stylised setting for legendary Britain. The skyline and maps are illustrative.

| Local file | Prompt description |
| --- | --- |
| [sky.webp](./public/art/sky.webp) | Wide dawn view from above Shakespeare’s London. A winding Thames, timbered roofs, ships, steeples and a bridge lined with houses sit below deep blue sky, peach clouds, a low sun and swifts. Leave the upper centre open. |
| [archives.webp](./public/art/archives.webp) | Five tall contiguous painted panels. A quill and inkwell before a playhouse, a Tudor crown on velvet, an armillary sphere, a sealed scroll and candle, then gold and ivory theatre masks. |
| [court.webp](./public/art/court.webp) | A symmetrical royal hall with a central throne, tall Gothic windows, stonework, a deep crimson carpet and gold lions on hanging banners. Leave the foreground open for a cast. |
| [corridor.webp](./public/art/corridor.webp) | Long vaulted stone passage. Sunlight falls through arches overlooking green hills to the left. Wooden doors, lamps and red banners line the opposite wall. |
| [wrath.webp](./public/art/wrath.webp) | An elderly, commanding Lear in the left third, facing right, with wild white hair, a high gold crown, red jewel, ermine and crimson mantle. Indigo clouds, autumn leaves, warm rim light and distant castle. |
| [courtmen.webp](./public/art/courtmen.webp) | Three separate waist-up figures on transparency. Gloucester in ochre and fur, young Edmund in deep green, grey-haired Kent in silver and blue. |
| [daughters.webp](./public/art/daughters.webp) | Three adult sisters in individual court dress on transparency. Goneril in red with auburn hair, Regan in emerald with dark braids, Cordelia with honey-blonde hair and a concerned expression in blue. |
| [kings.webp](./public/art/kings.webp) | A white-haired Lear in his crown and red mantle, a regal King of France in blue and gold with fleur-de-lis, and Burgundy in plum wearing a dark velvet beret. Separate waist-up portraits on transparency. |

The original [crown favicon](./public/crown.svg), interface crown, corner ornaments, light trails, map, scales, shields, particle shaders and moving paper leaves are drawn in project code. The portraits are displayed on individually positioned planes in a Three.js perspective scene.

## Sound

The built-in **OpenAI Sound** tool generated original instrumental music and ambience for this game. The local delivery files are MP3 encodes with level adjustments and short fades. Sound is optional. There is no voice track.

| Local file | Direction |
| --- | --- |
| [sky-theme.mp3](./public/audio/sky-theme.mp3) | A light dawn chamber piece with lute, harp and warm viola da gamba. About 60 seconds. |
| [court-theme.mp3](./public/audio/court-theme.mp3) | Reserved court tension in a slower chamber texture with low strings, soft lute and wood flute. About 56 seconds. |
| [breeze.mp3](./public/audio/breeze.mp3) | Air moving gently at height with distant swifts. About 23 seconds. |

## Terms and notices

- The repository’s existing [MIT licence](./LICENSE) covers the project code and its original vector graphics.
- The generated illustrations, scores and ambience are project-specific outputs under the applicable OpenAI output terms. No third-party stock art, cast photos, film footage, licensed music tracks or recordings from a production of *King Lear* are included.
- React, React DOM, Scheduler and Three.js carry MIT licences. Lucide React carries ISC and MIT notices, including attribution for the Feather-derived portions.
- Cinzel, Cormorant Garamond, EB Garamond and DM Sans are served locally from their Fontsource packages under the SIL Open Font License 1.1. Their copyright statements and full licence text are in the [runtime notices](./public/THIRD-PARTY-NOTICES.txt).
- The build regenerates the notices from the installed packages. The hosted version includes the text file and the portable HTML embeds the same text in the `third-party-notices` block. No external font or media service runs while playing.

