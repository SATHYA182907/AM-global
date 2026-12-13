# AM Global Groups — design plan

**Subject:** a family-run group of five companies in Ambasamudram, Tirunelveli: websites, business advice, land, royal weddings and spice powders.
**Audience:** local families planning a wedding, shop and business owners, land buyers, caterers buying spices in bulk. Most arrive on a phone.
**Primary job:** send each visitor to the right company in a few seconds, then to WhatsApp or a phone call.

## Concept: five worlds, one orbit
The gold swoosh in the AM logo becomes an orbit. Five beads, one for each company, travel around it in the hero. As you scroll, each company takes over the screen in its own colour and material. The orbit is the one bold, memorable element. Everything around it stays quiet.

## Colour
| Name | Hex | Role |
|---|---|---|
| Royal | `#1B36C9` | Brand blue from the logo; hero and AM Infotech |
| Deep royal | `#0A1660` | Dark surfaces (a saturated blue, not near-black) |
| Marigold | `#F5A524` | The orbit, focus rings, key actions. Marigold garlands are what every Tamil wedding looks like |
| Porcelain | `#EEF1F8` | Light sections (cool white, not cream) |
| Kumkum | `#8E0F2A` | A² Royal Events |
| Paddy | `#1F6B45` | AM Real Estate's (Tirunelveli paddy land) |
| Indigo ink | `#2C2475` | AM Consultancy |
| Turmeric | `#E39B12` with chilli `#A3170F` | SB Food Production |

## Type
- **Bricolage Grotesque** (variable weight 200–800, width 75–100) for everything. The width axis is animated: headlines condense as they scroll away. That gives the page its personality without a second family.
- **Anek Tamil** only for the few Tamil words (வணக்கம், நன்றி), so local visitors feel addressed.
- Scale (1.25 ratio, fluid): 14 / 16 / 20 / 25 / 31 / 39 / 61 / 96 / clamp up to 190px for the hero.
- Sentence case everywhere. No all-caps eyebrows, no single highlighted word in headlines, no arrows appended to buttons.

## Layout
```
HERO          [nav: logo ............ Companies Weddings Estimate Visit  (WhatsApp us)]
              Five companies,                    .-~~~~~~~~-.   beads orbit
              one roof in                     (  ● ● ●  ●  ● )  around the
              Ambasamudram.                    '-~~~~~~~~-'     headline
              [Find your company] [Call]
STATEMENT     big paragraph, words light up as you read (porcelain)
COMPANIES     5 full-screen sticky panels, each slides over the last; left text / right photo
WEDDINGS      arch-shaped photo grows to full screen; car brands roll past; 10 services
ONE CALL      "your event" node with 4 companies wired in (lines draw on scroll)
ESTIMATE      company > size > extras → price range, send on WhatsApp
GALLERY       horizontal strip moved by scroll, opens full screen on tap
REGISTERED    MSME certificate card, NIC codes by company
REVIEWS / FAQ / VISIT / CONTACT (form writes a WhatsApp message) / FOOTER
```
Text is left-aligned throughout; only the footer sign-off is centred.

## Motion
- One load sequence: the orbit draws itself, then the headline rises line by line.
- Scroll moments that each carry meaning: reading the statement, panels stacking, the wedding arch opening, wires connecting the event.
- Everything else moves only when the visitor acts (estimator, FAQ, gallery, certificate tilt).
- `prefers-reduced-motion`: no smooth scroll, no pinning or scrubbing; content is fully visible.

## Self-review against generic defaults
- First instinct was near-black with neon gradients and glass cards. Replaced with brand royal blue and per-company colour worlds.
- Dropped 01/02/03 numbering on companies: they aren't a sequence.
- Dropped big-number stat counters: a company founded in 2026 shouldn't lead with numbers.
- Dropped fade-up on every section. Motion is spent on four scroll moments instead.
