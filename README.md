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
  features:    ["Game hub", "Ratings & reviews", "Price comparator", "Price history", "Wishlist", "Dynamic RBAC"],
  market:      "Brazil-first — Steam · Epic · Nuuvem · GOG · Ludex",
  author:      "Mauro Junior · github.com/mj01px",
} as const;
```

**Ludex** is a game review hub with a Brazil-focused price comparator. Users rate
and review games, browse a curated catalog, and compare live prices across Steam,
Epic, Nuuvem, GOG and Ludex's own store. Prices are ingested from the
[IsThereAnyDeal](https://isthereanydeal.com) API and tracked over time, all served
by a Spring Boot REST API with JWT auth and dynamic role-based access control.

```
ludex/
├── backend/     # Spring Boot REST API  →  http://localhost:8080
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
        <li>Game pages with ratings & user reviews</li>
        <li>Price comparison across stores</li>
        <li>Price history tracked over time</li>
        <li>"Similar games" recommendations</li>
        <li>Personal wishlist synced to account</li>
        <li>Register & login — JWT + refresh tokens</li>
      </ul>
    </td>
    <td valign="top" width="50%">
      <b>🛠️ Admins</b><br/><br/>
      <ul>
        <li>Dynamic roles & permissions (RBAC)</li>
        <li>User management</li>
        <li>Game catalog management</li>
        <li>Set / remove Ludex's own price per game</li>
      </ul>
      <br/>
      <b>💸 Price Engine</b><br/><br/>
      <ul>
        <li>Ingestion from IsThereAnyDeal (ITAD)</li>
        <li>Scheduled daily price sync</li>
        <li>Resilient calls — retry + backoff (Resilience4j)</li>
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

./mvnw spring-boot:run          # → http://localhost:8080
```

### Frontend

```bash
cd frontend
npm install && npm run dev      # → http://localhost:5173
```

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

# CORS
APP_CORS_ALLOWED_ORIGINS=http://localhost:5173
```

</details>

---

## `~/stack`

<div align="center">

| Layer | Technologies |
|-------|-------------|
| **Backend** | ![Java](https://img.shields.io/badge/Java_21-ED8B00?style=flat-square&logo=openjdk&logoColor=white) ![Spring Boot](https://img.shields.io/badge/Spring_Boot-6DB33F?style=flat-square&logo=springboot&logoColor=white) ![Spring Security](https://img.shields.io/badge/Spring_Security-6DB33F?style=flat-square&logo=springsecurity&logoColor=white) ![JWT](https://img.shields.io/badge/JWT-000000?style=flat-square&logo=jsonwebtokens&logoColor=white) ![Flyway](https://img.shields.io/badge/Flyway-CC0200?style=flat-square&logo=flyway&logoColor=white) |
| **Frontend** | ![React](https://img.shields.io/badge/React_19-20232A?style=flat-square&logo=react&logoColor=61DAFB) ![TypeScript](https://img.shields.io/badge/TypeScript-007ACC?style=flat-square&logo=typescript&logoColor=white) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=white) ![Tailwind](https://img.shields.io/badge/Tailwind_v4-38B2AC?style=flat-square&logo=tailwind-css&logoColor=white) ![React Query](https://img.shields.io/badge/TanStack_Query-FF4154?style=flat-square&logo=reactquery&logoColor=white) |
| **Database** | ![PostgreSQL](https://img.shields.io/badge/PostgreSQL-316192?style=flat-square&logo=postgresql&logoColor=white) |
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
