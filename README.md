<div align="center">

<img src="public/favicon.svg" width="88" alt="Velvet Traces logo: a fingerprint inside a brass magnifier, with a claret bow" />

# Velvet Traces

**A forensic investigation game built on real UK procedure.**
Preserve the evidence, question the witnesses, read the artefacts, and prove what happened.

*Every contact leaves a trace.*

[![CI](https://github.com/Ammu-yuu/VelvetTraces/actions/workflows/ci.yml/badge.svg)](https://github.com/Ammu-yuu/VelvetTraces/actions/workflows/ci.yml)

</div>

---

![The scene: choosing how to handle the victim's phone](docs/screenshots/02-scene-choice.png)

## About

Velvet Traces is a single-player, browser-based detective game for forensics students and people starting out in the field. It plays like a case, not a quiz: you arrive at a scene, make the calls a real examiner would make, and live with the consequences.

The focus is **digital forensics** and **questioned document examination**, set in England and Wales. The game follows real practice: the ACPO principles for digital evidence, the Forensic Science Regulator's Code of Practice, chain of custody, live acquisition, and careful evaluative wording in the final report.

The game never highlights the right answer. Some mistakes show straight away: a phone left online gets wiped remotely. Others only surface at the debrief: a notepad sent for fingerprints before ESDA loses its indented writing for good.

## Case 002: *Every Contact*

> A 29-year-old researcher is found dead in her flat in Wyndhurst. Empty pill packets, a handwritten note, and a goodbye text sent at 02:47. Everyone at the scene thinks it's suicide. Her laptop is still on.

The case runs over seven chapters:

| # | Chapter | What you do | Status |
|---|---|---|---|
| 1 | Call-out | Decide whether the death is unexplained | ✅ Playable |
| 2 | The scene | Search four rooms against the clock and choose how to handle each item | ✅ Playable |
| 3 | First accounts | Question four people, with three questions each. Leads unlock new questions | ✅ Playable |
| 4 | The lab | Work the bench: examine the six results the case depends on | ✅ Playable |
| 5 | The breakthrough | Decide whose device was in the flat, and whether the evidence supports it | ✅ Playable |
| 6 | The interview | Choose what to disclose before Vell is interviewed under caution | ✅ Playable |
| 7 | The report | Lock the UTC timeline, choose your finding and record its limitations | ✅ Playable |

The case closes with a debrief that scores five areas — scene handling, laboratory, breakthrough, interview and report — and explains every scene decision against real practice. The final rating depends on what you preserved, what you proved, and how honestly you wrote it up.

## Screenshots

| | |
|---|---|
| ![Chapter 1: the call-out from DS Khatri](docs/screenshots/01-call-out.png) | ![The study: a live laptop and a notepad](docs/screenshots/03-scene-study.png) |
| **Call-out.** The briefing arrives as messages from the detective sergeant. | **The scene.** Every action costs in-game minutes, and the clock is running. |
| ![The remote wipe arriving on the victim's phone](docs/screenshots/05-remote-wipe.png) | ![Questioning the supervisor with limited questions](docs/screenshots/04-first-accounts.png) |
| **Consequences.** Spend too long on the laptop and the phone erases itself. | **First accounts.** Three questions each. Some only unlock once someone else has talked. |

<details>
<summary><strong>Spoilers: the timeline board</strong></summary>

<br />

Each source keeps time differently, and the case falls on the night the UK clocks go forward. Read as each device shows it, the order of events looks harmless:

![Timeline, with times as each source shows them](docs/screenshots/06-timeline-as-shown.png)

Set each source's time zone correctly and normalise to UTC, and the story changes:

![Timeline normalised to UTC, with the clock-change marker](docs/screenshots/07-timeline-utc.png)

</details>

## What makes it realistic

- **Volatile evidence first.** Isolate phones in a Faraday bag, capture RAM before shutdown, and export router logs before pulling the power.
- **Real artefacts.** WhatsApp `msgstore.db` rows, Chrome history, `$UsnJrnl` deletions, Volume Shadow Copies, `WifiConfigStore.xml`, randomised MAC addresses.
- **Time zones are part of the puzzle.** Devices record in UTC or local time, and the case night includes the BST changeover.
- **Order of examinations.** ESDA must come before chemical fingerprint treatment.
- **Evaluative reporting.** Conclusions are scored on wording strength and stated limitations, not just on naming a suspect.

> The forensic content is written from published guidance and practitioner knowledge. It is being reviewed for accuracy, and corrections from people working in the field are welcome. Please open an issue.

## Getting started

Requires Node.js 20 or later.

```bash
git clone https://github.com/Ammu-yuu/VelvetTraces.git
cd VelvetTraces
npm install
npm run dev
```

Then open the URL Vite prints (usually `http://localhost:5173`). The game is designed for desktop screens, at least 1280 px wide.

Progress is saved in your browser. Use **Restart case** at the bottom of the chapter rail to start again. Add `?dev` to the URL to unlock every tool and examine any exhibit while developing.

| Command | What it does |
|---|---|
| `npm run dev` | Start the dev server with hot reload |
| `npm run build` | Type-check and build for production into `dist/` |
| `npm run preview` | Serve the production build locally |
| `npm run lint` | Run ESLint |
| `npm test` | Run the test suite once |
| `npm run test:watch` | Run the test suite in watch mode |

## Project structure

```
src/
├── game/
│   ├── case/
│   │   ├── index.ts       # The active case
│   │   └── case002/       # Case 002: Every Contact
│   │       ├── index.ts   # Assembles the case module
│   │       ├── story.ts   # Chapters, messages, key story times
│   │       ├── scene.ts   # Rooms, items, choices and grades
│   │       ├── interviews.ts
│   │       ├── analysis.ts # Lab, breakthrough, interview and report configs
│   │       └── evidence.ts
│   ├── engine.ts          # Pure state machine: every rule, no React
│   ├── debrief.ts         # Scoring and decision review
│   ├── useGame.ts         # React binding and localStorage save
│   ├── time.ts            # UTC and UK local time conversion (BST rules)
│   ├── objectives.ts      # Objectives shown for each chapter
│   └── types.ts           # Shared types, including CaseModule
└── components/            # Screens: CallOut, Scene, Interviews, Lab, Debrief, ...
```

All case content is a single module that implements `CaseModule`. The engine and every screen read only from `activeCase`, so adding a case is mostly writing, not code.

## Adding a case

1. Copy `src/game/case/case002/` to `src/game/case/case003/` (or start a new folder).
2. Replace the story, scene, interview and evidence data.
3. Implement `CaseModule` in the new folder's `index.ts`.
4. Point `activeCase` in `src/game/case/index.ts` at the new module.

`npm test` includes data-integrity checks for the case: exhibit references, degraded-evidence flags, lead prerequisites, message ids, timeline sources, choice grades, and the lab/breakthrough/interview/report configuration.

## Testing

```bash
npm test          # run once
npm run test:watch
```

The suite covers the UTC/BST conversion, the game rules in `engine.ts` (wipe timing, interviews, lab gating, late-game transitions, save repair), the scoring in `debrief.ts`, and the integrity of the case data. GitHub Actions runs lint, tests and the production build on every push and pull request.

## Built with

React 19, TypeScript and Vite. No backend: everything runs in the browser.

## Disclaimer

All people, places, organisations, publications and events in this game are fictional. Any resemblance to real persons or cases is coincidental. The laws, forensic methods and device artefacts are real.

This game deals with a death presented as suicide. If you are affected by any of the themes, Samaritans are available 24 hours a day on **116 123** (UK and ROI).

## Author

Created by [Anya](https://github.com/Ammu-yuu).
