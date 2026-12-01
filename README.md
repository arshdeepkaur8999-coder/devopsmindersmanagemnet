# DevOpsMinders GrowthOS AI — Frontend (MVP v1.0)

Frontend application for **DevOpsMinders GrowthOS AI**, built with **Next.js (App Router)**, **React**, **TypeScript**, and **Tailwind CSS** following the Revised Light Theme specification.

## Brand Colour Tokens (Light Theme)
- **Lemon Yellow** `#D9EF45` — Primary buttons & active navigation indicator
- **Light Green** `#BFE6C7` / **Soft Green** `#EEF6EF` — Secondary accents & selected navigation state
- **Forest Green** `#244735` — Headings, KPI values, button text, and logo mark
- **Off-white** `#F7F9F5` — Main page background
- **White** `#FFFFFF` — Sidebar, cards, forms, and modals
- **Slate** `#617168` / **Muted** `#87958C` / **Border** `#E2EAE2`

## Routes & Screens
| Order | Screen | Route |
| :--- | :--- | :--- |
| 1 | Overview | `/dashboard` |
| 2 | Content Studio | `/content` |
| 3 | Publishing Calendar | `/calendar` |
| 4 | Market Research | `/research` |
| 5 | Leads & CRM | `/leads` |
| 6 | Analytics | `/analytics` |
| 7 | Integrations & Brand Settings | `/settings` |

## Running Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser (automatically redirects to `/dashboard`).

## Production Build & Lint

```bash
npm run lint
npm run build
npm run start
```
