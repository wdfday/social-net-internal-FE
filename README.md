# FlowX Frontend

React single-page application for the FlowX platform. Connects to the FlowX backend REST API for auth, projects, tasks, messaging, and files.

**Prerequisites**

- Node.js 18+ (LTS recommended)
- Yarn

**Setup**

1. Install dependencies:

```bash
yarn install
```

2. Configure environment. Copy the example file and set the backend API URL:

```bash
cp .env.example .env
```

Edit `.env` and set:

- `VITE_SERVER_URL` – backend base URL (e.g. `http://localhost:8080`). All API requests use this.
- `VITE_GOOGLE_CLIENT_ID` – optional; for Google OAuth if enabled.

**Development**

Start the dev server:

```bash
yarn dev
```

App runs at `http://localhost:5173` (or the port Vite prints). Ensure the backend is running at the URL set in `VITE_SERVER_URL`.

**Build**

Production build:

```bash
yarn build
```

Output is in `dist/`. Serve with any static host. Configure the backend URL via `VITE_SERVER_URL` at build time or ensure the deployed app is built with the correct API base URL.

---

## Screenshots

**Newsfeed**

![Newsfeed](image/newsfeed.png)

**Profile**

![Profile](image/profile.png)

**Message Page**

![Message Page](image/message_page.png)

**Project (Group/Like)**

![Project Group Like](image/project-grouplike.png)
