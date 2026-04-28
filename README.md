# Pirate's Dice — Landing Page

A polished, responsive landing page for **Pirate's Dice** — an online
Liar's Dice game where you can play against friends or challenge an
LLM-powered AI agent. Themed around the cinematic pirate atmosphere of
*Pirates of the Caribbean*. Built with **React + TypeScript + Vite** and
**Tailwind CSS v4**.

> Bluff, bid, and outwit your crew.

## Stack

- React 19 + TypeScript
- Vite 6 (fast dev server, instant HMR)
- Tailwind CSS v4 (via `@tailwindcss/vite`, no `tailwind.config.js` —
  theme tokens live in `src/index.css` under `@theme`)
- Pure SVG / CSS for all illustrations and icons (no external image assets)

## Getting started

```bash
npm install
npm run dev
```

Then open the URL Vite prints (usually <http://localhost:5173>).

Other scripts:

```bash
npm run build    # type-check + production build
npm run preview  # preview the production build
npm run lint     # type-check only
```

## Page structure

The page leads a brand-new player from "what is this?" through two
interactive demos and ends with concrete CTAs to play.

```
1. Navbar                       — sticky, blurs on scroll, mobile menu
2. HeroSection                  — title, tagline, CTAs, feature badges
3. WhatIsGameSection            — online + AI agent + bluffing pillars
4. PlayModesSection             — Play with Friends vs Play vs Agent cards
5. RollRevealDemo               — interactive cup-flip + random dice reveal
6. HowToPlaySection             — six revised steps (incl. "Count Wild Ones")
7. InteractiveRoundDemo         — 7-step guided round with popup explanations
8. ExampleRoundSection          — wildcard scenario on a parchment scroll
9. WildcardRuleSection          — "1s are wild" callout w/ visual proof
10. StrategyTipsSection         — tips for friends *and* the AI agent
11. QuickSummarySection         — 6-bullet checklist
12. FinalCTA                    — Play with Friends + Challenge the Agent
13. Footer
```

### Interactive demos

Both demos are **landing-page illustrations only** — no real game logic
runs. They demonstrate the mechanic and the rules:

- **`RollRevealDemo`** (`#see-roll`) — Click "Flip the Cup" and the wooden
  cup tilts up to reveal five randomly-rolled dice. The side panel
  explains the wildcard rule using the actual roll.

- **`InteractiveRoundDemo`** (`#round-demo`) — A four-pirate table viewed
  from above. Step through the round with the previous/next buttons (or
  arrow keys, or click any step dot). Each step highlights the active
  player, shows their bid as a parchment speech bubble, and displays a
  full parchment popup explaining the rule for that step. The reveal step
  shows all dice and demonstrates the wildcard counting (3 fours + 2 ones
  = five 4s).

## Project structure

```
src/
├── App.tsx                                    # Page composition
├── main.tsx                                   # React entry
├── index.css                                  # Tailwind + theme tokens
└── components/
    ├── Navbar.tsx
    ├── Footer.tsx
    ├── icons/
    │   └── PirateIcons.tsx                    # All inline SVG icons + DieIcon
    ├── sections/
    │   ├── HeroSection.tsx
    │   ├── WhatIsGameSection.tsx
    │   ├── PlayModesSection.tsx               # NEW — Friends vs AI cards
    │   ├── RollRevealDemo.tsx                 # NEW — cup flip demo
    │   ├── HowToPlaySection.tsx
    │   ├── InteractiveRoundDemo.tsx           # NEW — guided round demo
    │   ├── ExampleRoundSection.tsx
    │   ├── WildcardRuleSection.tsx            # NEW — replaces "no wild ones"
    │   ├── StrategyTipsSection.tsx
    │   ├── QuickSummarySection.tsx
    │   └── FinalCTA.tsx
    └── ui/
        ├── SectionTitle.tsx
        ├── InfoCard.tsx
        ├── RuleStepCard.tsx
        ├── WaveDivider.tsx
        ├── CupVisual.tsx                      # NEW — wooden cup, lifts on demand
        └── PopupExplanation.tsx               # NEW — parchment popup with arrow
```

## Design tokens

Pirate theme defined as Tailwind v4 theme variables in `src/index.css`:

- `ocean-*` — deep navy/teal backgrounds
- `parchment-*` — warm cream cards
- `gold-*` — gilded accents and CTAs
- `burgundy-*` — red highlights for warnings & CTAs
- `wood-*` — wooden cup / table textures
- `lantern` — warm orange glow used in the lantern sections

Custom keyframe animations: `float`, `float-slow`, `flicker`, `spin-slow`,
`rise`, `wave`.

## Buttons / links

All CTAs (Play with Friends, Challenge the Agent, Create a Table, Play vs
Agent, Practice Round, Learn the Rules) are **placeholders** — they
trigger `alert()` calls or smooth-scroll to the matching section. Wire
them to real routes when the game is ready.

## Accessibility

- Semantic landmarks (`<header>`, `<main>`, `<section>` with `aria-labelledby`,
  `<footer>`).
- Decorative SVGs marked `aria-hidden`.
- Contrast tuned: parchment text on dark ocean, dark text on parchment cards.
- Smooth scroll honors a `scroll-padding-top` so anchored sections aren't
  hidden behind the sticky navbar.
- Mobile menu uses `aria-expanded` / `aria-controls`.
- Round-demo step navigation supports keyboard (`←` / `→`) and clickable
  step dots, and dots have `aria-current="step"` for the active step.
- The cup-flip demo announces the revealed dice via `aria-live="polite"`.
