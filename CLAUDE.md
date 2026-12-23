# fdimer.github.io: projects site

Static GitHub Pages site (plain HTML + `style.css`, no build step) listing all of
fdimer's projects. Live at https://fdimer.github.io.

## Site structure

The projects are split into three groups, each with its own section page:

| Page | What goes there |
|---|---|
| `index.html` | Hub only: one card per group, linking to the three section pages, plus the Publications and Favourite books cards. No project cards here. |
| `emulators/index.html` | **Emulators**: Z80 Bench and every emulator built on it or derived from it (6502 Bench, 8080 Bench, Altair 8800, Osborne Executive, Sinclair ZX80/ZX81, ZX81 ULA Test Bench, ZX Spectrum, Spectrum ULA Test Bench, MSX, Amstrad CPC, TRS-80 Model I, MicroBee, Commodore PET, Apple II Plus, SYM-1, Acorn Atom). |
| `personal/index.html` | **Miscellaneous projects**: the user's other personal hobby tools that are neither emulators nor part of the aWkward sn@ail business. The folder keeps its old name `personal/` so existing links work; its title is "Miscellaneous projects". |
| `awkward-snail/index.html` | **aWkward sn@ail projects**: apps published under the aWkward sn@ail software label (Microsoft Store apps). |
| `publications/index.html` | **Publications**: the user's research papers, taken from their Google Scholar profile (user `nXwTI4cAAAAJ`), grouped by field. Linked from its own card on `index.html`. Citation counts are a dated snapshot; when refreshing, update the stats line, the counts and the card's publication count. Google Scholar blocks automated fetching, so read it through the user's browser. **Never list** "Desenvolvimento de Pacotes de Auto-Aprendizagem e Avaliação no ISUTC" (F Oliveira, CO Smith, CLME'08): Scholar attributes it to the user, but it isn't theirs. Also leave out "Phase transition in the Dicke model: Phase space approach": an internal communication, not a publication. **Keep** the items that aren't on Scholar when refreshing: the 2015 Adelaide earthquake loss scenario paper and the whole "Articles and talks" section (found by web search or supplied by the user, and approved by the user; "Tails of Woe" is Risk Frontiers Newsletter 15(2), Nov 2015). |
| `books/index.html` | **Favourite books**: the user's own list of favourite books, grouped by kind (Science and mathematics, Computers, Fiction, Comics). Linked from its own card on `index.html`; update the card's book count when the list changes. Only list books the user has chosen: don't add guesses from their orders or profile without asking. |

> **Released one app at a time.** The aWkward sn@ail apps are being released
> in the Microsoft Store one per day, and each app appears on the site only from
> its release day. Released so far: **Chain Calc** (free; Store page https://apps.microsoft.com/detail/9NS3M6ZN477C), **Simple Music Melody** (A$1.50; Store page https://apps.microsoft.com/detail/9PGSX2ZGBBPG), **SimpleLetters** (free; Store page https://apps.microsoft.com/detail/9PGWL7R7W6P1), **SimpleLetters Fun** (the SimpleFunLetters project, `fun-letters/`; A$1.50; Store page https://apps.microsoft.com/detail/9N6SR02K0G0W), **Simple Web Text Browser** (the TextBrowser project, `text-browser/`; free; Store page https://apps.microsoft.com/detail/9MVZ3GBZG15T), **SimplePDF Editor** (`pdf-editor/`; A$4.05; Store page https://apps.microsoft.com/detail/9P11J3R4HXNP; its public source link is the engine repo AwkwardSnail/PdfEngine, separated from the app so other projects can reuse it). The hub card on
> `index.html` and `awkward-snail/index.html` are visible. Unreleased apps
> (SimpleMusic Rhythm; SimpleMusic Pro, `simplemusic-pro/`, whose browser
> version is a test for friends: its app is the `SimpleMusicPro` repo's Blazor
> WebAssembly build, `dotnet publish src/SimpleMusicPro.Web -c Release
> -p:CompressionEnabled=false`, the `wwwroot` output copied to
> `simplemusic-pro/app/` with `<base href="/simplemusic-pro/app/" />` in its
> `index.html`)
> have their cards on `awkward-snail/index.html` wrapped in an `UNRELEASED`
> HTML comment, and their project pages carry `<meta name="robots" content="noindex">`.
> To release an app: remove the comment wrapper around its card, remove the
> `robots` meta line from its project page, change "coming soon to the
> Microsoft Store" on that page to say it's in the Store (add a "Get it from the Microsoft Store"
> button with the Store link, https://apps.microsoft.com/detail/<Store ID>, once the user has it), update the app count and summary on the hub card, and
> add it to the apps list on awkwardsnail.com.au (see Related). Only release an
> app when the user says it's out.

Each project keeps its own folder at the site root (for example `z80-bench/`,
`chain-calc/`), with its page at `<folder>/index.html` and any browser version at
`<folder>/app/`. Folders are **not** moved into the section folders, so existing
links keep working.

### Which group a project belongs to

- **aWkward sn@ail:** the project's repo is mirrored to the `AwkwardSnail` GitHub
  organisation (github.com/AwkwardSnail). Currently: SimpleMusic (`music-editor/`),
  SimpleMusic Rhythm (`music-rhythm/`), TextBrowser (`text-browser/`),
  Chain Calc (`chain-calc/`), SimpleLetters (`simple-letters/`),
  SimpleLetters Fun (`fun-letters/`), SimplePDF Editor (`pdf-editor/`),
  SimpleMusic Pro (`simplemusic-pro/`; source link `AwkwardSnail/SimpleMusicPro`,
  as `fdimer/SimpleMusicPro` is private).
  **Games line:** Musical Snail Race (`musical-snail-race/`, formerly Beat Runner;
  repo `fdimer/musical-snail-race`, mirrored to `AwkwardSnail/musical-snail-race`;
  its app is the repo's `index.html` copied to `musical-snail-race/app/index.html`;
  `beat-runner/` and `beat-runner/app/` only redirect there). Games are free browser
  games, not Store apps, so they are listed under the Games heading on
  `awkward-snail/index.html` from the start; their licence is the game's own
  (free derivatives allowed, no commercial use), not the apps' open-source terms.
- **Emulators:** personal (repo only under `fdimer`) and an emulator. Currently:
  Z80 Bench (`z80-bench/`), 6502 Bench (`6502-bench/`), 8080 Bench (`8080-bench/`, repo `fdimer/8080-bench`; its app is the repo's standalone build from `python3 build.py`, copied to `8080-bench/app/index.html`; documentation page `8080-bench/docs/`, screenshots from `_tools/docs-shots/8080-bench.js`), Altair 8800 (`altair/`, built on 8080 Bench, `altair` branch of `fdimer/8080-bench`; its app is the branch's standalone build from `python3 build.py`, copied to `altair/app/index.html`; documentation page `altair/docs/`, screenshots from `_tools/docs-shots/altair.js`, no ROMs needed), Osborne Executive
  (`osborne-executive/`; the `menu-rom/` folder of the `osborne` branch is a replacement boot ROM for the real machine (a 27512 behind a latch, which the emulator's Load ROM accepts as a 64K file): the page describes it and links to its source, but no ROM image goes on the site, because the full image contains the original ROM; its timing bench at `osborne-executive/timing/` is a separate stand-alone page, the `osborne-timing` branch of `fdimer/z80-bench`: `python3 timing/build.py` writes `timing/osborne-timing.html`, copied to `osborne-executive/timing/index.html`), Sinclair ZX80/ZX81 (`zx80/`), MSX Sony HB-55P (`msx/`), Amstrad CPC 464 (`cpc/`, `cpc` branch of `fdimer/z80-bench`; documentation page `cpc/docs/`, screenshots from `_tools/docs-shots/cpc.js` with `CPC_ROMS` set to the folder holding `OS_464.ROM` and `BASIC_1.0.ROM`), Commodore PET 2001-N (`pet/`, built on 6502 Bench, `pet` branch of `fdimer/6502-bench`), Apple II Plus (`apple2/`, built on 6502 Bench, `apple2` branch of `fdimer/6502-bench`, RFI board; its app is the branch's standalone build from `python3 build.py`, copied to `apple2/app/index.html`; documentation page `apple2/docs/`, screenshots from `_tools/docs-shots/apple2.js` with `A2_ROMS` set to the folder holding the II Plus ROM images), Synertek SYM-1 (`sym1/`, built on 6502 Bench, `sym1` branch of `fdimer/6502-bench`; its app is the branch's standalone build from `python3 build.py`, copied to `sym1/app/index.html`; documentation page `sym1/docs/`, screenshots from `_tools/docs-shots/sym1.js` with `SYM_ROMS` set to the folder holding SUPERMON, `symon1_1.bin`), Acorn Atom (`atom/`, built on 6502 Bench, `atom` branch of `fdimer/6502-bench`, following circuit diagram 202,000 issue 3 (the drawing's issue, not a board issue: the user's board is issue 4), with the colour board; its app is the branch's standalone build from `python3 build.py`, copied to `atom/app/index.html`; documentation page `atom/docs/`, screenshots from `_tools/docs-shots/atom.js` with `ATOM_ROMS` set to the folder holding `abasic.ic20`, and `afloat.ic21` and the Toolbox ROM if available), Sinclair ZX Spectrum 48K (`spectrum/`, `spectrum` branch of `fdimer/z80-bench`, issue 4A/4B board; documentation page `spectrum/docs/`, screenshots from `_tools/docs-shots/spectrum.js` with `SPEC_ROM` set to a 48K ROM image). ZX81 ULA Test Bench (`zx81-ula/`, `zx81-ULA` branch of `fdimer/z80-bench`): a ZX81 run from the gate-level Ferranti ULA, for testing; its app is one generated file, `ula/zx81-ula.html` in that branch (built by `node ula/build_page.js`), copied to `zx81-ula/app/index.html`; its documentation page is `zx81-ula/docs/`, screenshots from `_tools/docs-shots/zx81-ula.js` with `ZX81_ROM` set to an 8K ZX81 ROM image; its project page and the app's footer must keep the Ferranti archive's non-commercial terms and sources. Spectrum ULA Test Bench (`spectrum-ula/`, `spectrum-ULA` branch of `fdimer/z80-bench`): a Spectrum 48K run from the gate-level Ferranti 6C001E-7; its app is `ula6c/spectrum-ula.html` in that branch (built by `node ula6c/build_page.js`), copied to `spectrum-ula/app/index.html`; its documentation page is `spectrum-ula/docs/`, screenshots from `_tools/docs-shots/spectrum-ula.js` with `SPEC_ROM` set to a 48K ROM image; the same Ferranti terms and sources rule applies. TRS-80 Model I (`trs80/`, `trs80` branch of `fdimer/z80-bench`, board and chip numbers from the 1978 Technical Reference Handbook): its app is the branch's standalone build from `python3 build.py`, copied to `trs80/app/index.html` (the branch's page is generated from main's by `tools/make_trs80_page.py`); documentation page `trs80/docs/`, screenshots from `_tools/docs-shots/trs80.js` with `TRS_ROM` set to a Level I (4K) or Level II (12K) ROM image. MicroBee (`microbee/`, `microbee` branch of `fdimer/z80-bench`, the 1982 kit's main and core boards, 16K or 32K): its app is the branch's standalone build from `python3 build.py`, copied to `microbee/app/index.html` (the branch's page is generated from main's by `tools/make_microbee_page.py`); documentation page `microbee/docs/`, screenshots from `_tools/docs-shots/microbee.js` with `BEE_BASIC` set to a 16K BASIC ROM image and no character ROM, so the pictures show the bench's stand-in characters; the user's MicroBee ROMs and manuals from the Microbee Technology repository are for their own use only and must never go on the site or in a repo. Z80 Bench and the
  emulators built on it are never part of aWkward sn@ail.
- **Miscellaneous:** any other personal project (repo only under `fdimer`).
  Currently: Font Developer (`font-developer/`), Three-Cell FPGA (`three-cell-fpga/`, repo `fdimer/ThreeCellFPGA`; its app is the repo's `index.html` copied to `three-cell-fpga/app/index.html`, and `three-cell-fpga/guide/` is the repo's `docs/FPGAs-for-beginners.md` rendered as a page.), SerialShell (`win-serialshell/`, repo `fdimer/win-serialshell`; a Windows program, so no browser version: the page links to the repo), Watford IDE boot delay issue (`watford-ide-boot-delay/`; a repair write-up, not software, so no repo and no browser version: the A3000's CF adapter held the IDE slave-present line low; its two photos are the user's own, cropped; never publish the Watford ROM or its disassembly, or the patched partition ROM; what is public, with the user's agreement, is the changes alone: `watford/two_partitions.py` in the ArcDrive repo, a script that applies them to the reader's own dump, linked from this page and the ArcDrive page), ArcDrive (`acorn-archimedes-drive/`, repo `fdimer/acorn-archimedes-drive`; a Windows program in Python for Acorn Archimedes ADFS hard discs, so no browser version: the page links to the repo), Osborne Executive repair and menu ROM (`osborne-executive-repair/`; write-ups, not software: an overview page and three sub-pages, `repair/`, `dram/` and `menu-rom/`, with pictures in `img/`; they are the Repair record, Dynamic RAM reference and Menu ROM tabs of the user's Claude Doc "Osborne Executive board test ROM", exported as Word, converted with pandoc and rebuilt by a script, so when the doc changes rebuild the pages from it; the machine's serial number and the byline are left out; the photos and scope captures are the user's own; it links to the `osborne-executive/` emulator and its timing bench, and the emulator page links back; no ROM image and none of Osborne's schematics go on it), Altair 8800 clone (`altair-clone/`, repo `fdimer/altair-clone`; hardware, not the `altair/` emulator: KiCad boards generated by scripts, so no browser version; its page carries a build status line to keep current, and its two pictures are the repo's `fp/face/preview.png` and `cpu/pcb/preview-top.png`, shrunk)
- If it's unclear which group a new project belongs to, ask the user.

## Adding or updating a project

1. Create or update the project's folder at the root: `<folder>/index.html`
   (copy an existing project page as the template) and optionally `<folder>/app/`.
2. Add a card to the right section page (`emulators/index.html`,
   `personal/index.html` or `awkward-snail/index.html`). Card links go up one level: `href="../<folder>/"`.
3. In the project page, point the back links at its section:
   - top: `<a class="back" href="../emulators/">&larr; Emulators</a>`,
     `<a class="back" href="../personal/">&larr; Miscellaneous projects</a>`
     or `<a class="back" href="../awkward-snail/">&larr; aWkward sn@ail projects</a>`
   - footer: `<footer><a href="../<section>/">&larr; Back to …</a> · <a href="../">All projects</a></footer>`
4. On `index.html`, update the project count in that group's card tag
   (for example `6 emulators`, `6 apps`), and the card's one-line summary if the new project
   changes it.
5. aWkward sn@ail projects: also push the project's code to both
   `fdimer/<repo>` and `AwkwardSnail/<repo>` so the mirrors stay identical.

## Emulator documentation

Each emulator has a documentation page at `<folder>/docs/index.html` (user guide, then
hardware reference), linked by a "Documentation" button (`class="button secondary"`,
`href="docs/"`) placed right after "Open the emulator" on the project page.

- Screenshots live in `<folder>/docs/img/` and carry numbered markers; the numbered
  list under each screenshot (`<ol class="keyed">`) explains the markers in order.
- The screenshots are generated, not edited by hand: `_tools/docs-shots/<folder>.js`
  opens the app with Playwright, draws the markers from live element positions and
  saves the crops; then `python3 _tools/docs-shots/compress.py <folder>/docs/img`
  shrinks them. Re-run both when the app's layout changes, and keep the lists in step
  with the markers.
- The machine emulators (Osborne, ZX80/ZX81, MSX, PET) describe what the machine adds
  and link to the Z80 Bench or 6502 Bench documentation for the shared debugging tools.
- Check every claim against the app's code before writing it.
- **ROMs are copyrighted and must not leak into the pictures.** The memory bitmap draws
  ROM bits as pixels, so a screenshot of it is a copy of the ROM: cover every ROM band
  with `S.cover(...)` before taking any shot that includes the bitmap (the overview
  too), and point the hex view at RAM. The scripts for the machines take the ROM path
  from an environment variable; never copy a ROM into the repo.

## On-screen keyboard

Every emulator with a keyboard or a terminal shows an on-screen keyboard on phones and tablets (a tick box
elsewhere). Except in the Osborne, it is one shared block, `<!-- on-screen keyboard: ... -->`, at the end of each
branch's page (for the TRS-80 and the MicroBee it is `tools/osk.html`, added by the page generator; for the two ULA
benches it ends `page.src.html`). It sends ordinary key events to the screen, so it needs no per-machine key table.
When changing it, change the block in every branch. The Osborne has its own, in its key matrix's layout.

## Related

- The aWkward sn@ail business website is a separate site:
  `AwkwardSnail/awkwardsnail.github.io`, live at https://awkwardsnail.com.au.
  Its "apps" section lists each app on its release day (name, price, one-line
  description, and a link to the app's `AwkwardSnail/<repo>` source); keep it
  in step with the released apps here.
