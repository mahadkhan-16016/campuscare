# CampusCare

Smart Campus Complaint and Maintenance Management System.
Built with Next.js, React, Bootstrap, Express and MongoDB.

## You need

- Node.js 20.19 or newer (22 LTS advised)
- MongoDB Community Server, running on port 27017
- Optional: MongoDB Compass and Postman

## Run it

Terminal 1, the backend:

```
cd backend
npm install
npm run seed
npm run dev
```

Terminal 2, the frontend:

```
cd frontend
npm install
npm run dev
```

Open http://localhost:3000

`npm run seed` deletes all old data and adds sample data. Run it again shortly before a presentation.

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@campus.com | admin123 |
| Technician | bilal@campus.com | tech123 |
| Student | ali@campus.com | student123 |
| Student | sara@campus.com | student123 |

## What is new

Dashboard with sidebar, photo proof, duplicate detector, technician role and work board, comments,
notifications, analytics with CSV report, automatic escalation, smart suggestions and dark mode.

## Put it online

MongoDB Atlas plus two Vercel projects (`backend` and `frontend`).

| Vercel project | Environment variables |
|---|---|
| backend | `MONGO_URI`, `JWT_SECRET`, `CLIENT_URL` |
| frontend | `NEXT_PUBLIC_API_URL` |

Never run `npm run seed` on the live database. To make the first admin, register on the website and change
that user's `role` to `admin` in Atlas Data Explorer.

## Documents

- `docs/CampusCare_Documentation` explains the whole project, the setup and common problems
- `docs/CampusCare_Presentation_Script` has the speech and likely questions
- `postman/` has the API collection to import into Postman

The settings are in `backend/.env`. Change `JWT_SECRET` before using this project on a real server.
