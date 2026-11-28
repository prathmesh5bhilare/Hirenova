# HireNova

HireNova reengineers the JOBHUNT recruitment platform for job seekers, recruiters, and administrators.

See [SE-REENGINEERING.md](SE-REENGINEERING.md) for the architecture, changes, and verification checklist.

## Project Overview

The Job Portal project allows users to:

- Browse and search for job listings
- Create an account to apply for jobs
- Post job openings for employers
- Manage job applications

## Technologies Used

- **React**: Frontend library for building user interfaces.
- **Node.js**: JavaScript runtime for building scalable network applications.
- **Express.js**: Web application framework for Node.js.
- **MongoDB**: NoSQL database for storing application data.

### Additional Packages Used

- **bcryptjs**: Library for hashing passwords securely.
- **Formik & Yup**: Form library for React applications with validation using Yup.
- **react-bootstrap**: Bootstrap components as React components for easy UI development.
- **react-router-dom**: Declarative routing for React applications.

## Getting started

Use Node.js with support for `--env-file` and a separate MongoDB development database. The example configuration expects MongoDB on port 27017.

In a PowerShell terminal opened in the project copy:

```powershell
cd job-backend
npm.cmd ci
Copy-Item .env.example .env
```

Edit `job-backend/.env` and set `JWT_SECRET` to a unique random value. Then start Express from the backend directory:

```powershell
node --env-file=.env app.js
```

In a second PowerShell terminal opened in the project copy:

```powershell
cd job-frontend
npm.cmd ci
npm.cmd start
```

Open http://localhost:3000. The API uses port 8080 by default. Set `REACT_APP_API_URL` before starting React if the API URL differs.