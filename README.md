# G-ARENA WEB GAME PLATFORM

G-ARENA is an internal gamification platform designed for IT engineering teams. The platform hosts a variety of mini-games, allowing team members (Guilds) to compete, earn points, buy power-ups, and trigger real-time sabotage events against rival teams.

## Tech Stack

*   **Framework:** Nuxt 3 (Vue 3, Nitro Engine)
*   **Styling:** Tailwind CSS (Dark theme, Cyber-Gamer aesthetic)
*   **Backend & DB:** Firebase (Auth, Firestore, Realtime Database)
*   **Testing:** Vitest
*   **Deployment:** Vercel

## Core Features

*   **Secure Mini-Games:** Includes games like Minesweeper, Memory Match, and Typing Defense built into standard game containers.
*   **Item Shop & Sabotage:** Players can spend points on items. Sabotage items trigger real-time CSS effects (like screen shake or inverted controls) on rival guilds using Firebase Realtime Database.
*   **Strict Anti-Cheat System:**
    *   Cryptographic Checksums: Score submissions use SHA-256 hashing.
    *   Time-Boxing: Server signs game start times (`startHash`) and validates completion times to prevent speed hacks.
    *   Rate Limiting: Prevents API spamming.

## Environment Variables (.env)

To run this project, you will need to add the following environment variables to your `.env` file at the root of the project.

```env
# Frontend Secret: Used by the Nuxt client to generate the score submission hash
SECRET_KEY_FRONTEND="your_frontend_secret_key_here"

# Backend Secret: Used by the Nitro server to securely sign the game start time
SECRET_KEY_BACKEND="your_super_secret_backend_only_key_here"

# Firebase Admin SDK Credentials (JSON String)
FIREBASE_SERVICE_ACCOUNT='{"type":"service_account","project_id":"your-project","private_key":"...","client_email":"..."}'

# Firebase Realtime Database URL
FIREBASE_DATABASE_URL="https://your-project.firebaseio.com"
```

## Setup & Running Locally

1.  **Install dependencies:**
    ```bash
    npm install
    ```

2.  **Start the development server:**
    ```bash
    npx nuxi dev
    ```
    The application will be available at `http://localhost:3000`.

## Running Tests

The project maintains a strict >85% test coverage requirement.

*   Run tests: `npm run test`
*   Run tests with coverage report: `npm run coverage`

## CI/CD

A GitHub Actions pipeline is configured to run automatically on `push` and `pull_request` to the main branches, ensuring that tests pass and coverage requirements are met before merging.
