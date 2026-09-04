<div align="center">

<br/>

<a href="https://git.io/typing-svg">
  <img src="https://readme-typing-svg.herokuapp.com?font=Fira+Code&weight=600&size=30&pause=1000&color=FFFFFF&center=true&vCenter=true&width=500&lines=Ludex;Rate.+Compare.+Play." alt="Typing SVG" />
</a>

<br/>

<p>
  <img src="https://img.shields.io/badge/Java-21-ED8B00?style=flat-square&logo=openjdk&logoColor=white"/>
  <img src="https://img.shields.io/badge/Spring_Boot-4.1-6DB33F?style=flat-square&logo=springboot&logoColor=white"/>
  <img src="https://img.shields.io/badge/React-19-20232A?style=flat-square&logo=react&logoColor=61DAFB"/>
  <img src="https://img.shields.io/badge/TypeScript-6-007ACC?style=flat-square&logo=typescript&logoColor=white"/>
  <img src="https://img.shields.io/badge/Tailwind-4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white"/>
  <img src="https://img.shields.io/badge/PostgreSQL-316192?style=flat-square&logo=postgresql&logoColor=white"/>
</p>

</div>

<br/>

---

## `~/about`

```ts
const ludex = {
  type:        "Full-Stack Web Application",
  backend:     ["Java 21", "Spring Boot 4.1", "Spring Data JPA", "Spring Security", "JWT", "Flyway"],
  frontend:    ["React 19", "TypeScript", "Vite", "Tailwind CSS v4", "TanStack Query", "React Router"],
  features:    ["Game hub", "Price comparator", "Price history", "Store & checkout", "Favorites", "Dynamic RBAC"],
  market:      "Brazil-first — Steam · Epic · Nuuvem · GOG · Ludex",
  author:      "Mauro Junior · github.com/mj01px",
} as const;
```

**Ludex** is a game hub with a Brazil-focused price comparator. Users browse a
curated catalog, read critic scores, and compare live prices across Steam, Epic,
Nuuvem, GOG and Ludex's own store. Prices are ingested from the
[IsThereAnyDeal](https://isthereanydeal.com) API and tracked over time.

Ludex also sells: a game can carry its own Ludex price, and those are the only ones
that go into a cart and become an order. Everything is served by a Spring Boot REST
API with JWT auth, e-mail verified sign-up and dynamic role-based access control.

```
ludex/
├── backend/     # Spring Boot REST API  →  http://localhost:8081
└── frontend/    # React + Vite Frontend →  http://localhost:5173
```

---

## `~/features`

<table>
  <tr>
    <td valign="top" width="50%">
      <b>🎮 Players</b><br/><br/>
      <ul>
        <li>Curated catalog with genres & platforms</li>
        <li>Game pages with critic scores from ITAD</li>
        <li>Price comparison across five stores</li>
        <li>Price history tracked over time</li>
        <li>"Similar games" recommendations</li>
        <li>Favorites synced to the account</li>
        <li>Cart and checkout on Ludex's own price</li>
      </ul>
    </td>
    <td valign="top" width="50%">
      <b>🛠️ Admins</b><br/><br/>
      <ul>
        <li>Dynamic roles & permissions (RBAC)</li>
        <li>User management</li>
        <li>Add games to the catalog by ITAD lookup</li>
        <li>Set / remove Ludex's own price per game</li>
      </ul>
      <br/>
      <b>🔒 Accounts</b><br/><br/>
      <ul>
        <li>Sign-up verified by an e-mailed code</li>
        <li>JWT access + refresh tokens</li>
        <li>Rate limited login, verification and resend</li>
      </ul>
    </td>
  </tr>
</table>

---

## `~/getting-started`

### Backend

```bash
cd backend

# Requires a local PostgreSQL (defaults to localhost:5433/ludex)
# Copy the env template and fill in the values
cp .env.example .env

./mvnw spring-boot:run          # → http://localhost:8081
```

### Frontend

```bash
cd frontend
npm install && npm run dev      # → http://localhost:5173
```

> The API runs on **8081**, not 8080: Steam holds 8080 on the development machine.
> Override it with `SERVER_PORT` if that is not your case.

---

## `~/environment`

Create `.env` inside `backend/`:

```env
# IsThereAnyDeal API key — required for price ingestion
# Register an app at https://isthereanydeal.com/apps/my/
ITAD_API_KEY=your_itad_key_here

# HMAC signing secret for access/refresh JWTs
# Generate with: openssl rand -base64 32
JWT_SECRET=your_jwt_secret_here
```

<details>
<summary><b>Optional overrides</b></summary>
<br/>

```env
# Server
SERVER_PORT=8081

# Database (defaults point to localhost:5433/ludex)
SPRING_DATASOURCE_URL=jdbc:postgresql://localhost:5433/ludex
SPRING_DATASOURCE_USERNAME=postgres
SPRING_DATASOURCE_PASSWORD=postgres

# ITAD tuning
ITAD_COUNTRY=BR
ITAD_SYNC_CRON=0 0 6 * * *

# JWT lifetimes (ms)
JWT_ACCESS_TTL_MS=900000
JWT_REFRESH_TTL_MS=604800000

# E-mail. With MAIL_ENABLED=false the verification code is logged instead of
# sent, so development needs no SMTP account.
MAIL_ENABLED=false
MAIL_HOST=smtp-relay.brevo.com
MAIL_PORT=587
MAIL_USERNAME=
MAIL_PASSWORD=
MAIL_FROM=no-reply@ludex.app

# Verification code
VERIFICATION_CODE_TTL_MS=900000
VERIFICATION_MAX_ATTEMPTS=5

# CORS
APP_CORS_ALLOWED_ORIGINS=http://localhost:5173
```

</details>

---

## `~/how-it-works`

<details>
<summary><b>Pricing — ingestion, history and the Ludex price</b></summary>
<br/>

A game is added by looking it up on ITAD, which brings the metadata, the critic
scores and the current offers. From there a scheduled job re-syncs prices daily.

Every store price lives in a `StoreListing`, and every change is appended to
`PriceHistory`, so the comparison shows what a game costs now and the chart shows
what it cost before. Calls to ITAD go through Resilience4j with retry and
exponential backoff: a third-party API that blinks should not lose a sync.

`Store.LUDEX` is the fifth store and the only one Ludex controls. An admin sets or
removes that price per game, and **only a game with a Ludex price can be bought**,
since the other four prices belong to other stores and there is nothing to sell.

</details>

<details>
<summary><b>Store — cart and checkout</b></summary>
<br/>

The store is simulated on purpose: no payment provider is involved, and placing the
order is the entire flow. The cart is scoped to the authenticated user, and a
mutation returns the whole cart so the client replaces its cached copy instead of
firing a second request.

Checkout turns the cart into a `PurchaseOrder` with its items, freezing the price
paid at that moment. Prices move daily, so an order that pointed at the live listing
would rewrite its own history.

</details>

<details>
<summary><b>Access — roles, permissions and verified sign-up</b></summary>
<br/>

Roles and permissions live in tables, not in an enum, so granting access is data and
not a deploy. Two roles are seeded, `ADMIN` and `USER`, over three permissions:
`games.manage`, `users.manage` and `roles.manage`. An admin creates new roles and
picks their permissions from the panel.

Sign-up is verified by a code sent by e-mail, and an unverified account cannot log
in. The code expires, has a maximum number of attempts, and both the login and the
resend are rate limited by Resilience4j.

Sessions are JWT: a short access token and a longer refresh token, with the refresh
tokens stored so logging out can actually revoke one.

</details>

<details>
<summary><b>API</b></summary>
<br/>

Everything under `/api/v1/`.

| Route | What it does |
|---|---|
| `POST /auth/register` · `/verify-email` · `/resend-code` | Sign-up verified by e-mail |
| `POST /auth/login` · `/refresh` · `/logout` | Session, with access and refresh tokens |
| `GET /auth/me` | Who is logged in |
| `GET /games` · `/games/{slug}` | Catalog and game page |
| `GET /games/genres` · `/games/{slug}/similar` | Filters and recommendations |
| `GET /games/lookup` | Search ITAD before adding a game |
| `PUT/DELETE /games/{slug}/ludex-price` | Set or remove Ludex's own price |
| `PUT/DELETE /favorites/{slug}` | Favorite a game |
| `GET /cart` · `PUT/DELETE /cart/items/{slug}` | Cart |
| `POST /orders` · `GET /orders` | Checkout and order history |
| `GET/POST/PUT/DELETE /admin/roles` · `GET /admin/permissions` | RBAC panel |
| `PATCH /admin/users/{id}/role` | Change someone's role |

</details>

---

## `~/stack`

<div align="center">

| Layer | Technologies |
|-------|-------------|
| **Backend** | ![Java](https://img.shields.io/badge/Java_21-ED8B00?style=flat-square&logo=openjdk&logoColor=white) ![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat-square&logo=springboot&logoColor=white) ![Spring Security](https://img.shields.io/badge/Spring_Security-6DB33F?style=flat-square&logo=springsecurity&logoColor=white) ![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white) ![Flyway](https://img.shields.io/badge/Flyway-CC0200?style=flat-square&logo=flyway&logoColor=white) |
| **Frontend** | ![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind_v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white) ![React Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white) |
| **Database** | ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat-square&logo=postgresql&logoColor=white) |
| **Resilience** | ![Resilience4j](https://img.shields.io/badge/Resilience4j-2F2F2F?style=flat-square&logoColor=white) |
| **Data Source** | ![ITAD](https://img.shields.io/badge/IsThereAnyDeal-2F2F2F?style=flat-square&logoColor=white) |
| **Deploy** | ![Vercel](https://img.shields.io/badge/Vercel-000000?style=flat-square&logo=vercel&logoColor=white) ![Render](https://img.shields.io/badge/Render-46E3B7?style=flat-square&logo=render&logoColor=white) |

</div>

---

<div align="center">
  <br/>
  <sub>
    Built by <a href="https://github.com/mj01px"><strong>Mauro Junior</strong></a>
    &nbsp;·&nbsp;
    <a href="https://www.linkedin.com/in/mauroapjunior/">LinkedIn</a>
  </sub>
  <br/><br/>
</div>
