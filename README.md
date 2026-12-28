# BITWISE

An interactive study workspace for Applied Digital Logic Design and Computer Organization. Read a lesson, change inputs in a live logic diagram, then build and test the circuit in desktop Logisim.

## Quick start

Use Node.js 24 and desktop Logisim or Logisim-evolution. The local launcher uses Node's built-in SQLite and does not require npm install.

**Windows** — Extract the archive, then double-click `START_BITWISE.cmd`. Keep the terminal open. Press Ctrl+C to stop. If port 4173 is busy, stop the earlier server or change PORT in `project/.env`.

**Terminal** — Run these commands from the repository root.

```sh
cd project
node preview.mjs
node --env-file-if-exists=.env server/preview.js
```

Open [BITWISE](http://127.0.0.1:4173/) or the address printed in the terminal. Rebuild with `node preview.mjs` after editing the frontend. The desktop launcher and local API require a running Node process. GitHub Pages alone cannot provide them.

## Try the 4:1 multiplexer

Open the multiplexer lesson in Learning Path. If Logisim is not detected, enter its executable location in Settings.

| Action | What opens |
| --- | --- |
| Practise with pins | Six inputs and a centered Y. Add gates and wires yourself. |
| Open blank canvas | A fresh project with the component libraries and no pins or wires. |
| Open wired circuit in Logisim | A completed example to test with the poke tool. |

Set S1 S0 to 10. Toggle D2 and check that Y follows it. Toggle D0, D1 and D3 individually and check that Y stays unchanged. Repeat for 00, 01 and 11, which select D0, D1 and D3.

Working copies live in `BITWISE circuits` under your home folder. Evolution working copies use the suffix `-evo5`. Classic pin exercises use `-pins-v2`. Existing unsuffixed files are preserved. Save your circuit before closing Logisim. To restart a saved pin exercise, rename its working copy first.

## Study tools

- Work through the learning path and track progress with a local account.
- Generate truth tables, simplify K-maps and explore flip-flops, counters, FSMs and number systems.
- Practise with interactive diagrams and exam questions.
- Use Decoder for optional AI assistance. Online requests send questions and relevant context to the selected provider.

## Local settings

From `project/`, run `Copy-Item .env.example .env` in PowerShell or `cp .env.example .env` in a Unix shell. Skip this if you already have a local file. Restart after changes.

| Variable | Purpose |
| --- | --- |
| PORT | Local web port, default 4173 |
| DB_PATH | SQLite file relative to project/, default ./data/logiclab.sqlite |
| LOGISIM_PATH | Optional full executable or JAR path. JARs require Java. |
| AI_PROVIDER | off by default, or groq, gemini, openrouter |
| GROQ_API_KEY, GEMINI_API_KEY, OPENROUTER_API_KEY | Set only the key for your chosen provider. |

Saved Settings take precedence over environment defaults. Keys entered in Settings are stored locally in plain text in `project/data/local-config.json`. Remove an environment key from .env and restart to disable that fallback. Never commit .env or data/. Provider availability and usage limits vary.

## Repository layout

- `project/preview.mjs` assembles the local UI from JS modules and CSS.
- `project/server/` contains the local HTTP API, SQLite schema, Logisim launcher and AI integrations.
- `project/public/circuits/` holds the editable Logisim exercises and solutions.
- `project/scripts/make-circuits.py` regenerates the circuit files and interactive diagram data. Run with Python 3 from project/.
- `project/site/` contains the landing page.

## Files not included

Textbooks, the search index, course notes, exam paper PDFs and the Logisim browser fallback are not part of this repository. Features that open those files will not work without your own copies.

## Contributors

- K.A Rohit Rushi Kaasyap (@codingmess)
- Pratham Ashok Kulkarni (@pseudoresume)
- Rushabh Gajula (@Supernova-cmd32)
- Omkar Satesh Medar (@omkarsm-647)

## Tests

From project/, run `node --test server/api.test.js` for the account and progress API. Run `python scripts/test-mux.py` for circuit template and multiplexer checks.
