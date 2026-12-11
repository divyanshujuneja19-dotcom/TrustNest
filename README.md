<div align="center">

# 🛡️ TrustNest

### Verified Before Promoted. Beyond Listings.

**A trust-first classified marketplace concept for discovering and connecting around useful listings.**

[🌐 Live Project](https://rajgahoi.github.io/trustnest/) · [📦 Repository](https://github.com/divyanshujuneja19-dotcom/TrustNest)

</div>

---

## ✨ About the Project

TrustNest is a marketplace project built around one central idea: **trust should be part of the discovery experience, not an afterthought.**

The repository's current product description outlines a marketplace direction spanning:

- 🏠 Real estate
- 🚗 Vehicles
- 📱 Mobiles
- 💻 Electronics
- 🧰 Services
- 💼 Jobs

The product direction is to help people discover relevant listings and connect with the people behind them, while making trust and listing quality central to the experience.

> **Product principle:** Verified before promoted. Clear information before decisions.

## 🎯 Product Direction

TrustNest is being shaped for a two-sided marketplace:

| Audience | Intended value |
|---|---|
| Buyers and tenants | Discover relevant listings and make better-informed decisions |
| Owners and sellers | Present listings clearly and connect with interested people |
| Agents and service providers | Reach relevant users through a structured marketplace |

The initial market focus is **India**. The product direction is a hybrid marketplace experience, with the exact feature set evolving as development progresses.

## 🧩 Intended Product Areas

The following areas describe the product direction. They should not be interpreted as confirmation that every feature is already implemented.

| Area | Product direction | Status |
|---|---|---|
| Listing discovery | Browse listings across supported categories | In development / verify in app |
| Search and filters | Narrow results by relevant listing details | Planned / verify in app |
| Trust signals | Make listing and publisher credibility easier to understand | Product focus |
| Owner and seller experience | Help publishers present accurate listing information | Planned |
| Enquiries and connections | Help interested users contact listing publishers | Planned |
| Moderation and quality | Reduce misleading or low-quality listings | Planned |

Update this table as features become available in the application.

## 🛠️ Technology

The repository currently declares the following tools and libraries in `package.json`:

| Layer | Declared technology |
|---|---|
| UI framework | React 19 |
| Language | TypeScript |
| Build tool | Vite |
| Styling | Tailwind CSS |
| Motion | Framer Motion |
| Icons | Lucide React |
| UI utilities | clsx, tailwind-merge |
| Effects | canvas-confetti |

These are the dependencies declared by the repository; this table does not claim that every dependency is used in a shipped feature.

## 🚀 Getting Started

### Prerequisites

- Node.js (a current LTS release)
- npm

### Install dependencies

```bash
npm install
```

### Start the development server

```bash
npm run dev
```

### Create a production build

```bash
npm run build
```

### Available scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the Vite development server |
| `npm run build` | Run TypeScript project checks and build with Vite |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview a production build |
| `npm run seed` | Run the declared listing-data seed script |
| `npm run validate:data` | Run the declared data validation script |

> **Build verification:** The imported application source is now present in this repository. GitHub Actions successfully completed dependency installation, listing-data validation, TypeScript checks, the Vite production build, linting, tests, and production bundle upload on Node.js 24. See the [CI workflow](./.github/workflows/ci.yml) and [latest run](https://github.com/divyanshujuneja19-dotcom/TrustNest/actions/runs/48861388234).

## ☁️ Deploying on Render

This project uses two Render services:

- **Web:** `https://trustnest-web.onrender.com` — React/Vite frontend.
- **API:** `https://trustnest-api.onrender.com` — Node.js API and health endpoint.

The root `render.yaml` Blueprint defines both services. In Render, create a **New + → Blueprint** and connect this repository's `main` branch. Review the services and costs before applying the Blueprint.

### Persistent storage

The API service attaches a 1 GB persistent disk at `/var/data`:

- SQLite database: `/var/data/trustnest.db`
- User uploads: `/var/data/uploads`

Do not remove the disk or change these paths after real user data has been stored without first backing up and migrating the data. A disk-backed service runs as a single instance.

### Environment and secrets

The Blueprint generates `JWT_SECRET` in Render; it is not stored in Git. Keep all payment, SMTP and other private credentials in the Render Dashboard's Environment settings, never in source files or frontend `VITE_*` variables.

The initial deployment disables real payments (`PAYMENT_PROVIDER=none`) and demo account seeding. Configure Razorpay only after setting up and testing the correct production credentials and webhook handling.

### Deployment checks

After deployment, verify:

1. `https://trustnest-api.onrender.com/api/v1/health` returns `HEALTHY`.
2. The health response reports SQLite and the expected persistent database path.
3. `https://trustnest-web.onrender.com` loads and can reach the API.
4. Register/login, listing reads, file uploads and a restart all work before inviting real users.

## 🗺️ Roadmap

- [ ] Commit the current application source and make the build reproducible.
- [ ] Document the real screens and implemented user journeys.
- [ ] Add listing discovery and category-specific filters.
- [ ] Define and implement listing and publisher verification workflows.
- [ ] Add clear enquiry and contact flows.
- [ ] Add moderation, reporting and listing-quality processes.
- [ ] Add automated checks for linting and production builds.
- [ ] Publish screenshots and a short product walkthrough.

## 📸 Screenshots

Screenshots will be added here once the corresponding application screens are committed and verified. This keeps the README grounded in the actual product rather than showing mockups as completed features.

## 🤝 Contributing

Suggestions, bug reports and thoughtful improvements are welcome.

1. Fork the repository.
2. Create a focused branch for your change.
3. Make and test the change.
4. Open a pull request with a clear summary and screenshots when the UI changes.

## 📄 License

See the [LICENSE](./LICENSE) file for the terms that apply to this repository.

---

<div align="center">

**TrustNest — Building a more trust-aware marketplace experience.**

</div>
