# MediSlot Practical — AI Handoff

Use this file to continue the user's Set B practical without repeating completed work.

## Project and exam

- Project: MediSlot Clinic Appointment Booking System (ITUE301 AWDF, Set B).
- Workspace/project directory: `C:\Users\patel\Downloads\AWDF\itue301-exam-24dce092-A`
- Public repository: https://github.com/24dce092-dotcom/itue301-exam-24dce092-A
- Branch: `main`
- Latest verified code commit before this handoff document: `bdf7a6632ad8102c29d896a0e288917e15468955` (`Show doctor appointments in Doctor Panel`). That commit was pushed to `origin/main`.
- Exam PDFs are in the parent workspace folder, not in this project repository. Read them if the user asks for an exam-compliance review.
- Follow `Instructions.pdf`: keep code minimal, implement only exam requirements, use React/JSX, preserve genuine commits, avoid committing `.env`, and leave manual Postman screenshots/report submission to the student.

## What is implemented

### Frontend

- Vite + React + React Router application.
- Login and patient registration UI; auth context persists the session in browser local storage.
- Protected patient routes for booking and appointment history; doctor-only lazy-loaded Doctor Panel.
- Appointment booking with doctor/date/time/visit type controls, live client-side fee display, server submission, and response/error display.
- Patient appointment history loaded from the API, loading/error states, combined client-side status/type filters, presentational appointment cards, and cancel action without a full refresh.
- Doctor Panel loads assigned appointments, displays patient, slot, visit, fee, and status, and advances status one permitted step at a time.
- Reusable status badge and video tag; API requests attach Bearer tokens.

### Backend

- Express API at `/api/v1`; MongoDB/Mongoose models use `users`, `doctors`, and `appointments` collections.
- Patient registration (bcrypt hash, always patient) and login (one-hour JWT; password hashes excluded from responses).
- Public doctor listing, 60-second `node-cache` with `X-Cache: MISS/HIT`, and doctor availability toggle with cache invalidation.
- Appointment create/list/cancel/status endpoints, request validation, calculated server-side fee, duplicate-slot `409`, owner check on patient cancellation, and forward-only doctor status updates.
- Doctor-only `GET /appointments/doctor` returns appointments for the doctor's profile and populates patient/doctor details.
- Request logger, auth/role middleware, structured 404/error handling, Mongoose error mapping, and asynchronous EventEmitter reminder.
- Idempotent seed script inserts three doctors, including an unavailable one.
- `.env.example`, `.gitignore`, and setup/analysis sections in `README.md` are present.

## Important doctor-account behavior

The exam requires doctor users to be assigned directly in MongoDB. This implementation links a doctor login to a Doctor profile by matching the user `name` exactly to the profile `name`. The local demo doctor was linked to the seeded `Dr. Rahul Shah` profile; the already-existing patient appointment for that profile then appeared on the Doctor Panel. The API also prevents a doctor from listing/updating another doctor's appointments/profile.

If configuring another doctor, first register a user, then set the user's `name` to exactly match a document in `doctors` and set `role` to `doctor`. Keep this documented constraint in mind if changing the account/profile model.

## Checks already performed

- `npm run build` in `frontend` succeeded. After the Doctor Panel was implemented, output showed main JS `274.08 kB` and separate `DoctorPanel` chunk `2.29 kB`. The pre-lazy main bundle was `272.88 kB`; README now reflects the latest build values.
- `node --check` succeeded for backend JavaScript files.
- Local MongoDB seed completed and returned the three doctor profiles.
- API integration checks passed for patient-only registration, login, fee calculation, duplicate slot (`409`), populated patient appointments, cancellation and rebooking, and sequential status progression.
- Cache behavior was verified as `MISS` then `HIT`.
- Reminder logs showed the booking HTTP response log before `[REMINDER] done`.
- Doctor login, doctor appointment listing, live display of the existing booked appointment, and status update were verified. A temporary integration booking was removed.
- A browser smoke check confirmed the Doctor Panel shows the existing booked appointment.
- The last checked Git state was clean and `main` matched `origin/main` at code commit `bdf7a6632ad8102c29d896a0e288917e15468955`.

## Remaining work — required manual exam evidence/submission

- Run three real Postman `GET /api/v1/doctors` MISS timings and three HIT timings. Calculate both averages and replace the `Record` placeholders in `README.md`; do not invent measurements.
- Capture the required screenshots for `[24dce092_SetB_Report.pdf]`:
  1. MyAppointments with appointment cards/status badges and both filters.
  2. Postman appointment create response (`201`).
  3. Postman double-booking conflict (`409`).
  4. Production build output showing the separate DoctorPanel chunk and DevTools Network under Slow 3G showing it downloads only at `/doctor`.
  5. Postman `X-Cache: MISS` and `HIT` headers.
  6. Console logs showing the POST response before `[REMINDER] done`.
  7. MongoDB Compass/Atlas showing a saved Appointment.
- Put the real measurements and one-sentence interpretation in `README.md`.
- Prepare the required PDF named `24dce092_SetB_Report.pdf` with those screenshots; the report has not been generated.
- Submit the public GitHub URL and final commit SHA plus the PDF through the faculty Google Form. Do not claim submission is complete.
- After making any changes, run the relevant build/checks, commit genuine changes, push to `main`, and report the resulting SHA.

## Starting the local app

The local servers were **not running** at the last environment check. Start MongoDB, copy `.env.example` to the project root `.env`, set `MONGO_URI` and a private `JWT_SECRET`, then use two terminals from the project directory:

```powershell
cd backend
npm install
npm run seed
npm start
```

```powershell
cd frontend
npm install
npm run dev -- --host 127.0.0.1
```

Open `http://127.0.0.1:5173/`. The demo login details were shared with the user in the chat; do not add passwords or secrets to this handoff, source code, or GitHub.

## Guidance for the next AI

Start by checking `git status`, reading this file and `README.md`, and identifying the user's next request. Do not reset/rewrite history or overwrite their work. The core practical implementation and GitHub push are done; focus on the remaining real measurements, screenshots, and report only if the user asks for help with them.
