# Role and permission specification

| Resource | Student (Regular User) | Manager | Administrator |
| --- | --- | --- | --- |
| /app/results and /app/results/:attemptId | Own five attempts | All 5,000 | All 5,000 |
| /app/overview, /app/library, /app/plan, /app/profile | Yes | No | No |
| /app/review and GET /api/review | No | Yes | Yes |
| /app/admin and POST /api/catalog | No | No | Yes |
| GET /api/catalog | Yes | Yes | Yes |
| POST /api/workspace | Own plan and settings | No | No |

The login names are student, manager and admin. An unauthenticated page shows Sign in at the requested address. The API returns 401 for protected data. Sign-out revokes the token and discards the Redux store.

The shared policy in src/domain/access.js denies unknown permissions. Each protected route checks its permission before rendering a child. The server uses the session account instead of accepting a role or learner ID from query parameters. A forbidden operation returns 403. Unknown and out-of-scope attempts both return 404. A client-side denial screen does not change the HTTP status of the HTML document.

## Routing architecture

![Routes and permission boundaries](routes.png)

The /app layout owns the navigation and renders a child through Outlet. The index redirects to results. Unknown paths show a 404 screen. Detail links preserve the list query string. A user who follows a link while signed out must sign in before opening the original path.
