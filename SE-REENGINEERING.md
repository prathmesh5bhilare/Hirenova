# JOBHUNT to HireNova

## Original system

The React 17 client sent JSON requests to an Express API. Express routed requests to authentication, seeker, recruiter, or admin controllers. Mongoose stored users, jobs, and applications in MongoDB. Recruiter resume downloads were served by the API from disk. Passwords were hashed with bcrypt and login issued a one-hour JWT.

## Before and after

| Area | JOBHUNT | HireNova |
| --- | --- | --- |
| Startup | Source held the MongoDB URI and JWT signing secret | Startup takes both values from the environment |
| Entry | Signed-out users opened the login form | A HireNova landing page links to sign-in and registration |
| Job search | Title-only search | Keyword search across title, category and description, plus category and sort controls |
| Job cards | Sample badges and remote placeholder photos | Actual job fields and the stored application deadline |
| Profile | No seeker profile route | Authenticated seeker can view and edit supported account fields |
| Application tracking | Rejection removed the record | Future rejections keep the record and display a Rejected status |
| Admin | Two independent requests could stop the loading indicator early | Statistics and recent activity load together with an error and retry state |

## Architecture and compatibility

Existing Express route groups and MongoDB models still serve the original workflows. GET and PATCH /user/profile add self-service profile access using existing User fields. The existing recruiter reject endpoint keeps its URL and now sets the existing status field. It keeps the resume associated with the application. Historical deletions cannot be reconstructed from this change. Existing JWTs must be replaced by signing in after switching to a new secret.

## Features delivered

- Visitors can browse jobs before signing in, open job detail dialogs, search by keyword or company, filter by category, location and minimum annual package, and sort by title or posting date.
- Job seekers have a two-step signup, a personalized welcome, profile editing, PDF applications and a searchable application history. The public job board remembers the selected opening during sign-in.
- Recruiters can specify employer, location and pay when posting a job. Their navigation provides access to postings, applicant review and reports. Rejection now keeps the application and its status visible to the seeker.
- Admin sign-in opens the existing user and job management tools. The updated dashboard displays database counts and recent activity with loading, retry and empty states.
- The demo includes 100 openings across 10 fictional employers. A separate directory links to official careers sites for Google, Microsoft, Amazon, Apple and TCS.
- The homepage includes rotating workplace photographs, clearly labeled sample feedback, and links to recruiter tasks. The shared interface uses the HireNova logo, light blue backgrounds and white cards.
- Configuration now uses environment variables. The API validates role selection, restricts public registration roles, handles invalid sessions and limits PDF uploads to 5 MB.

## Backend refactoring

Refactoring improves how existing code is organized while preserving what callers observe.

| Change | Before | After |
| --- | --- | --- |
| Extract a shared role check | Three functions repeated the same role comparison and error handling | One requireRole function creates the admin, recruiter and seeker checks |
| Reuse access checks | Individual routes repeated the same three middleware functions | Each route group declares its access sequence once and reuses it on protected endpoints |
| Move the public listing query | The seeker route file contained the MongoDB query | The route maps the URL to getPublicJobs in the seeker controller |

The route and controller files have different responsibilities. For example, GET /user/public-jobs selects a controller. The controller asks Mongoose for public job fields and sends JSON to React. Protected routes additionally verify the token, load the current user's role and check access before running their controller. This refactor preserves endpoint paths, middleware order, response formats and database records.

## Local run

Use a development MongoDB instance with separate test data. In job-backend, run npm ci, copy .env.example to .env, provide a unique JWT_SECRET, and start with node --env-file=.env app.js. This command requires a Node version with --env-file support. In job-frontend, run npm ci and npm start, then open http://localhost:3000. Set REACT_APP_API_URL before starting the frontend if using a different API address.

## Manual verification

1. Check the landing page and both auth forms at desktop and mobile widths using keyboard navigation.
2. Use development accounts for all three roles and confirm each role reaches its dashboard.
3. Create a test job as a recruiter and check search, category, and sorting as a seeker.
4. Update a seeker profile, apply to a job with a small PDF, and verify the application appears.
5. Shortlist one test application and reject another. Verify the seeker can see the status and the record remains present.
6. Compare admin counts and recent activity with known development records. Stop the API and check dashboard error and retry behavior.
7. Capture original and HireNova screenshots with test data for the final submission.
