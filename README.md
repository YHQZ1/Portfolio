<div align="center">

<img src="public/logo.png" alt="Uttkarsh Ruparel" width="96" height="96" />

# Uttkarsh Ruparel

**Portfolio of a backend and infrastructure engineer.**
Projects, skills and background, built as a fast, data-driven single page app.

![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)
![Vite](https://img.shields.io/badge/Vite-6-646CFF?style=flat-square&logo=vite&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)
![React Router](https://img.shields.io/badge/React_Router-7-CA4245?style=flat-square&logo=reactrouter&logoColor=white)
![Vercel](https://img.shields.io/badge/Deployed_on-Vercel-000000?style=flat-square&logo=vercel&logoColor=white)
![Docker](https://img.shields.io/badge/Docker-nginx-2496ED?style=flat-square&logo=docker&logoColor=white)

[Live site](https://uttkarsh.dev) &nbsp;|&nbsp; [Resume](public/Resume.pdf) &nbsp;|&nbsp; [GitHub](https://github.com/YHQZ1)

</div>

---

## Contents

- [Overview](#overview)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Editing the content](#editing-the-content)
- [Deployment](#deployment)
- [Testing](#testing)
- [Code quality](#code-quality)

---

## Overview

This site is the single place that presents my work: the systems I have built, the technologies I use and how deeply, and the experience behind them. Every list on the site (projects, skills, tools and social links) is plain data in `src/data`, so updating the portfolio means editing a file, not touching components.

It is a client-rendered React application with a handful of pages, a small dependency footprint and one small serverless function (the contact form). All pages ship in one bundle, so a reload or a page change never waits on a second download. The contact form posts to that function, which sends the message through Resend.

| Route             | Page                                                                                                                 |
| ----------------- | -------------------------------------------------------------------------------------------------------------------- |
| `/`               | Home: a short introduction, an interactive diagram of nine featured tools, three featured projects and visit numbers |
| `/projects`       | Projects: selected work, smaller builds and GitHub activity                                                          |
| `/stack`          | Stack: technical skills and tools                                                                                    |
| `/projects/:slug` | A selected project: the problem, targets, system and delivery diagrams, tech stack, decisions and how it works       |
| `/about`          | About: introduction and portrait, key figures, core competencies, work experience and community roles                |
| `/contact`        | Contact: direct channels, call booking and a message form delivered through Resend                                   |
| `*`               | Not found                                                                                                            |

## Features

- **Skills index.** Skills are grouped by what they are used for (languages, backend, frontend, data stores, cloud and DevOps, big data, AI and data science, testing) and drawn as a grid of logos with level and start date. Hovering or tapping one enlarges it, dims the others and reveals what it is used for. A row of category links stays at the top while you scroll.
- **Stack diagram.** The home page draws nine featured tools as blocks joined by wires. Clicking a block lifts it into a card that says why the tool is used and where; the text is in `src/data/stackStories.ts`.
- **Project showcase.** Selected projects appear as line drawings that dim the others on hover. Focused projects live in an expandable list. Each links to its repository and, when one exists, a live site.
- **Project pages.** Each has its own animated artwork, a section row that follows the page, and two diagrams of the intended design: the system itself, and how it is built, deployed and monitored. The text and figures are in `src/data/caseStudies.ts`; the figures are design targets until measured.
- **Tools and workflow.** The editors, API clients, package managers and collaboration tools I work with, grouped the same way on a second tab of the stack page.
- **GitHub activity.** Total contributions, active days, longest streak and busiest month for the last 12 months, above a grayscale contribution grid (hover or tap a day for its count; phones show the latest six months). Data comes from the public contributions API.
- **Command palette.** Press `Ctrl+K` or `Cmd+K` on the projects and about pages to jump to any section, with full keyboard navigation.
- **Light and dark themes.** Follows the system preference on first visit, then remembers your choice.
- **Search and sharing metadata.** Open Graph and Twitter card tags, a JSON-LD `Person` schema, a sitemap and a `robots.txt`.

## Tech stack

| Area      | Technology                                                           |
| --------- | -------------------------------------------------------------------- |
| UI        | React 19                                                             |
| Language  | TypeScript 6 in strict mode                                          |
| Routing   | React Router 7                                                       |
| Build     | Vite 8 with the React plugin                                         |
| Styling   | Tailwind CSS 4, PostCSS, self-hosted Raleway                         |
| Icons     | React Icons, plus local and remote logos for skills                  |
| Data      | Public GitHub contributions API                                      |
| Email     | Resend, called from a Vercel function (`api/contact.ts`)             |
| Quality   | tsc, ESLint 9, Prettier, Vitest with Testing Library, GitHub Actions |
| Packaging | Docker multi-stage build served by nginx, or Vercel                  |

## Project structure

```text
.
├── public/
│   ├── fonts/               Self-hosted Raleway (preloaded, no flash of unstyled text)
│   ├── projects/            Light and dark logo variants for selected projects
│   ├── skills/              Local logos for skills and tools (mostly small WebP, some SVG)
│   ├── contact/             Logos on the contact page
│   ├── experience/          Organization logos on the about page
│   ├── Resume.pdf
│   ├── sitemap.xml
│   └── robots.txt
├── src/
│   ├── components/
│   │   ├── ui/              Small reusable pieces: Container, SectionHeading, TextLink,
│   │   │                    LinkRow, CodeLink, ThemedImage, ProjectLogo, Collapse,
│   │   │                    StackSections, CategoryNav, BookingDialog, PageHeader, HoverHeading
│   │   ├── layout/          PageLayout, ErrorBoundary, nav/ (Navbar and its parts),
│   │   │                    ScrollProgress, ScrollToTop, ScrollToTopButton,
│   │   │                    CommandPalette, ShortcutHint
│   │   ├── home/            FluidName, ProjectDrawing, RightNow, SiteStats, StackCluster, StackCard
│   │   ├── project/         ProjectShowcase, ProjectArchive, GitHubActivity,
│   │   │                    HeroArt, SystemDiagram, ProjectPager
│   │   └── about/           Organization
│   ├── context/             ThemeProvider and SoundProvider with their hooks
│   ├── data/
│   │   ├── skills.ts        Skills, tiers, levels and topics
│   │   ├── tools.ts         Tools and workflow
│   │   ├── projects.ts      Selected and focused projects
│   │   ├── caseStudies.ts   Text, figures and diagrams for the project pages
│   │   ├── featured.ts      Projects and skills shown on the home page
│   │   ├── stackStories.ts  Text on the home page's tool cards
│   │   ├── about.ts         About page copy, competencies and roles
│   │   ├── links.ts         Social and contact links
│   │   ├── site.ts          Site URL, email and GitHub username
│   │   ├── stackGroups.ts   Skills and tools grouped for display
│   │   ├── logos.ts         Logo lookup by name
│   │   └── types.ts         Shared data shapes
│   ├── hooks/               usePageMeta, useContributions and other hooks
│   ├── lib/                 sounds.ts (Web Audio sound engine) and motion.ts
│   ├── pages/               Home, Projects, Stack, ProjectDetail, About, Contact, NotFound
│   ├── App.tsx              Routes
│   ├── main.tsx             Application entry point
│   ├── test/                Vitest setup, helpers and tests that need mocked data
│   └── index.css            Tailwind import, color tokens, the eyebrow and body-text utilities and global styles
├── api/                     contact.ts and visits.ts, the Vercel functions (one self-contained file each)
├── .github/                 CI workflow, Dependabot config and PR template
├── Dockerfile               Vite build, then nginx
├── nginx.conf               SPA fallback and long-lived asset caching
├── vercel.json              SPA rewrite for Vercel
├── eslint.config.js
├── tsconfig.json            Strict TypeScript settings
├── vite.config.ts
└── .env.example             Contact form environment variables
```

## Getting started

You need Node.js 22.22 or newer (24 is what CI uses).

```bash
git clone https://github.com/YHQZ1/Portfolio.git
cd Portfolio
npm install
npm run dev
```

The dev server starts on [http://localhost:5173](http://localhost:5173) with hot reloading.

To build and preview the production bundle:

```bash
npm run build
npm run preview
```

## Scripts

| Command                | What it does                                |
| ---------------------- | ------------------------------------------- |
| `npm run dev`          | Start the Vite dev server                   |
| `npm run typecheck`    | Type-check the project with `tsc`           |
| `npm run build`        | Type-check, then create the build in `dist` |
| `npm run preview`      | Serve the production build locally          |
| `npm run lint`         | Run ESLint and fail on any warning          |
| `npm test`             | Run the Vitest suite once                   |
| `npm run test:watch`   | Run Vitest in watch mode                    |
| `npm run coverage`     | Run the tests and require 100% coverage     |
| `npm run format`       | Format the repository with Prettier         |
| `npm run format:check` | Check formatting without writing changes    |

## Editing the content

All content lives in `src/data`. Add, change or remove an entry and the page updates.

### Skills

`src/data/skills.ts`

```ts
{
  name: "Go",
  tier: "core",
  logo: "https://cdn.simpleicons.org/go/00ADD8",
  level: "Intermediate",
  experienceStart: "2026-03",
  category: ["Goroutine Concurrency", "Microservices", "Systems Programming"],
  group: "languages",
}
```

| Field              | Notes                                                                                                                                                            |
| ------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `tier`             | `core`, `applied` or `exploration`. Sets the order within its category, `core` first.                                                                            |
| `level`            | `Beginner`, `Intermediate` or `Advanced`.                                                                                                                        |
| `experienceStart`  | `YYYY-MM`. Shown as the start date, for example `Since Mar 2026`.                                                                                                |
| `category`         | Exactly three short descriptive tags.                                                                                                                            |
| `group`            | Where the skill is listed: `languages`, `frontend`, `backend`, `database`, `cloud`, `devops`, `observability`, `big-data`, `data-science`, `ai-ml` or `testing`. |
| `logo`, `darkLogo` | A URL or a path under `public/skills` (use a small WebP, 96px on the longest side). `darkLogo` is optional and used in dark mode.                                |

### Projects

`src/data/projects.ts`

```ts
{
  slug: "hatch",
  title: "Hatch",
  category: "selected",
  summary: "Render-style deploys into your own AWS account...",
  tags: ["Distributed Systems", "Cloud Infrastructure", "DevOps"],
  github: "https://github.com/YHQZ1/Hatch",
  live: null,
  logo: { light: "/projects/hatch-light.svg", dark: "/projects/hatch-dark.svg" },
  status: "Being rebuilt",
}
```

`category` is `selected` or `focused`. Selected projects get a drawing on the projects page (add one for the new slug in `src/components/home/ProjectDrawing.tsx`) and a detail page at `/projects/<slug>`, which also needs an entry in `caseStudies.ts` and artwork in `src/components/project/HeroArt.tsx`. Focused projects only need `slug`, `title`, `summary`, `description`, `tags`, `github` and `live`, and appear in the expandable list. When `live` is `null`, a selected project's page shows "Offline for now" and the list hides the link.

Diagrams are plain data. `zones` are the labelled boxes, each node has an `id`, a `col` and `row` (rows can be fractional), a `title`, short `lines`, an optional `icon` (the name of a skill or tool, so its logo is reused) and an optional `external` flag, and each edge joins two node ids with a `label`. `both` draws arrows at both ends, and `shift`, `startDy` and `endDy` nudge a line or its label when two would overlap. Every technology named in `stack` needs a matching skill or tool so it has a logo.

### Tools and links

`src/data/tools.ts` lists tools with a `name`, a `group`, a `logo` and three `category` tags. `src/data/links.ts` holds the social links shown in the navbar and on the contact page, plus the Discord shortcut. The navbar menus also copy the address in `site.ts`.

### Contact form

The form posts to `api/contact.ts`, a Vercel function that validates the message and sends it with [Resend](https://resend.com). The API key never reaches the browser.

The notification is a hand-written, email-safe HTML template (table layout, inline styles, dark-mode support, plain-text fallback) built by `buildEmail` in the same file, so it needs no extra dependency. Its "Reply" button and `reply_to` header both point at the visitor, so replying from your inbox answers them directly.

What the function does: accepts `POST` only, caps the request at 16 KB, limits one sender to 5 messages per 10 minutes (per serverless instance, so add a Vercel firewall rule for a hard limit), validates every field, strips line breaks from header fields, escapes HTML, silently drops submissions that fill the hidden `website` honeypot field, and sets the visitor's address as `Reply-To` so you can answer directly.

Messages are always delivered to the address in `api/contact.ts` (`rupareluttkarsh2309@gmail.com`, the email of the Resend account). The recipient is deliberately not configurable, so it cannot be redirected through the environment. Set these environment variables (see `.env.example`):

| Variable             | Required | Purpose                                                                                                                                                   |
| -------------------- | -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `RESEND_API_KEY`     | Yes      | Your Resend API key.                                                                                                                                      |
| `CONTACT_FROM_EMAIL` | No       | The sender. Defaults to `Portfolio Contact <onboarding@resend.dev>`. Use an address on a domain you have verified in Resend to send from your own domain. |

On Vercel, add them under Project Settings, Environment Variables (Production and Preview). Locally, put `RESEND_API_KEY` in `.env.local` (git-ignored); `npm run dev` serves `/api/contact` from the same function, so no extra tooling is needed.

## Deployment

### Visit counter

The home page shows the count ("2,041 people have stopped by"), which starts at 2,000 and adds the visitors counted. It comes from `api/visits.ts`, a small function backed by Upstash Redis. It is optional: without the database the endpoint answers 503 and the home page says "Thanks for stopping by." instead.

It is cookieless. A visitor is counted once per day, identified only by a SHA-256 hash of IP, user agent and date that expires after a day, so no IP is ever stored. Crawlers are ignored, and the country comes from Vercel's `x-vercel-ip-country` header. To turn it on, add the Upstash Redis integration to the Vercel project from the Marketplace, which sets `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (the `KV_REST_API_*` names also work), then redeploy.

### Vercel

Import the repository and keep the Vite defaults. `vercel.json` rewrites every path to `index.html`, so direct visits to `/about` and `/contact` work with client-side routing, while `/api/*` is left to the serverless functions.

### Docker

The image builds the site with Node, then serves the static output from nginx. It has no serverless runtime, so the contact form needs the function hosted elsewhere (for example on Vercel) when you deploy this way. `nginx.conf` falls back to `index.html` for client-side routes and caches hashed assets for a year.

```bash
docker build -t portfolio .
docker run --rm -p 8080:80 portfolio
```

The site is then available at [http://localhost:8080](http://localhost:8080).

## Testing

Tests use Vitest with Testing Library and live next to the code they cover.

```bash
npm test
npm run coverage
```

`npm run coverage` measures every file in `src` and `api` and fails if statements, branches, functions or lines fall below 100%. It prints a summary and writes a browsable report to `coverage/index.html`. The thresholds are set in `vite.config.ts`.

The suite renders every route, drives the interactive parts (navigation, the command palette, the tool cards, the GitHub grid, the contact form), tests both serverless functions, and checks the data: project slugs are unique, project diagrams are consistent, diagram icons resolve to logos and every local logo file exists. Coverage shows that code ran under test; it does not check how the pages look.

## Code quality

- **TypeScript** runs in strict mode. `npm run build` type-checks before bundling, so a type error fails the build. Skills, tools, projects and links are typed in `src/data`, so a mistyped tier, level or group is a compile error.
- **ESLint** runs the recommended rules with typescript-eslint, React Hooks and React Refresh checks. `npm run lint` fails on any warning.
- **Prettier** formats the whole repository. Its settings are in `.prettierrc`, and `.prettierignore` skips build output, dependencies and static assets.
- **Design tokens.** Colours are semantic tokens (`bg`, `face`, `surface`, `raised`, `line`, `line-strong`, `fg`, `muted`, `faint`) defined once in `src/index.css` for light (warm cream) and dark, and used as Tailwind classes such as `bg-surface` or `text-muted`. Switching theme flips a class on the page. Brand colours for logos and projects are the exception. Shared recipes such as `eyebrow`, `body-text` and `link-line` (the underline that draws in on hover) sit next to the tokens. `index.html` repeats the two background colours so the page does not flash before the CSS loads; keep them in sync.
- **Screen sizes.** Layouts adapt from small phones to wide monitors. Below 1024px the navbar becomes a full-screen menu that locks page scroll and closes on Escape or navigation. The contribution grid shows the latest 18 weeks on phones and can be scrubbed by dragging across it, and the project diagrams scroll sideways to keep its text readable.
- **Theme switching.** The theme change spreads across the page in a circle from the toggle button (the View Transitions API, with a half-second clip-path animation on the new theme; the toggle icon turns in step). It falls back to an instant switch in browsers without the API, when the person prefers reduced motion, or if the browser never renders the transition (a safety timeout applies the theme anyway). CSS transitions are paused for the swap (the `theme-switching` class), so every colour changes in the same frame.
- **Sound (opt-in).** The speaker button in the navbar turns on small synthesized sounds (Web Audio, so no audio files): a pitched tick as you move across the contribution grid, a sweep with the theme change, a soft click when you open or close a tool card, a quiet note as you hover a skill or tool on the stack page, a click when you copy the Discord handle, a chime when a message sends and a low tone when it fails. It is off by default, remembers your choice, stays silent until you have interacted with the page, and never plays in a background tab. The engine is in `src/lib/sounds.ts` and the opt-in state in `src/context/SoundContext.tsx`.
- **Resilience.** An error boundary in `PageLayout` shows a reload prompt if a page throws, and resets when you navigate.
- **CI** (`.github/workflows/ci.yml`) runs a clean install, the formatting check, type check, lint, the tests with the coverage requirement and a production build on every pull request and on pushes to `main`. Dependabot proposes grouped weekly dependency updates and monthly GitHub Actions and Docker updates.
