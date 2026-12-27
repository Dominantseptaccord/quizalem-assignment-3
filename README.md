# QuizAlem — Assignment 3

React, Redux Toolkit and React Router. This is a standalone continuation of the optimized Assignment 2 application. It uses its own port, session cookie and local storage directory. The assessment fixture contains 5,000 synthetic attempts, five per learner.

## Run locally

Use Node.js 22.12+ or 24 LTS with npm. Extract the ZIP first. On Windows double-click START_QUIZALEM.cmd. The first run downloads packages from npm. Alternatively run these commands in this directory.

```sh
npm ci
npm run dev
```

Open [QuizAlem](http://localhost:5183/app/results). Select an account and click **Sign in**. Use **Sign out** before changing accounts. All demo accounts use the local password `quizalem-demo`. Browser tabs on the same host share a cookie. Use separate browser profiles for concurrent roles.

## Walkthrough

1. **Student** sees QA-0001 through QA-0005. Open [admin](http://localhost:5183/app/admin) to see the route guard. [Review API](http://localhost:5183/api/review) returns HTTP 403.
2. **Manager** sees all attempts. In Cohort review, select the Databases practice link. Clear filters, search for QA-5000, choose Web Development and Highest score. Open the ID, reload and select Back to results. The URL restores all filters.
3. Open [a controlled failure](http://localhost:5183/app/results?demo=error) and select Try again. Network shows 503 then 200. The server delays assessment responses by 450 ms to make pending and cancellation observable.
4. **Admin** can publish a material in Catalog admin. A student sees it in Library after signing in.

## Implementation

- [Route tree](docs/routes.png) and [permissions](docs/permissions.md)
- [Technical report](docs/QuizAlem-Assignment-3-Report.pdf) and [browser evidence](docs/evidence/browser.json)
- `src/app/App.jsx` defines lazy screens, nested outlets and the route guard. SessionApp handles sign-in and creates a new store for each session.
- `src/features/results/Results.jsx` reads q, subject and sort from the URL. `src/app/useAssessment.js` delays list requests for 300 ms and aborts superseded work. `src/app/store.js` ignores stale request IDs. Only one assessment screen is active at once.
- `server/assessments.js` scopes records before counting, filtering and resolving IDs. `server/mockApi.js` implements HTTP sessions and writes. Published materials and study plans persist in .quizalem/db.json. Sessions expire after eight hours or server restart.
- The API runs inside Vite for development and preview. A static file host alone cannot serve it. The demo uses test passwords and synthetic data. Do not use it for real student records.

## Verification

```sh
npm test
npm run build
npm run test:browser
```

The Playwright check uses installed Google Chrome and a temporary database on 127.0.0.1:5193. For Playwright Chromium run `npx playwright install chromium` and set BROWSER_CHANNEL=chromium. Run `npm run test:browser -- --evidence` to regenerate the screenshots and request log. The tests do not update the demo database.
