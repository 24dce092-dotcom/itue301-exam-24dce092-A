# MediSlot Clinic Appointment Booking System

## Requirements

- Node.js 20 or newer and npm
- MongoDB running locally or a MongoDB Atlas connection string

## Setup

1. Copy `.env.example` to `.env` and set `MONGO_URI` and a private `JWT_SECRET`.
2. Install and start the backend:

   ```powershell
   cd backend
   npm install
   npm run seed
   npm start
   ```

3. In another terminal, install and start the frontend:

   ```powershell
   cd frontend
   npm install
   npm run dev
   ```

The API listens on `http://localhost:5000`; Vite reads `VITE_API_URL` from the root `.env`.
Register a patient in the app. To make a doctor login as required by the exam, register that
account using exactly the same name as a profile in the `doctors` collection, then set its
role directly in MongoDB. For example, to link a doctor account to the seeded Dr. Rahul Shah
profile:

```javascript
db.users.updateOne(
  { email: "doctor@example.com" },
  { $set: { name: "Dr. Rahul Shah", role: "doctor" } }
)
```

Doctor profiles are separate documents in the `doctors` collection; `npm run seed` inserts
three sample profiles, including one unavailable doctor. The doctor name links an account to
its profile so the Doctor Panel only shows and updates appointments for that doctor.

## API

All endpoints use `/api/v1`. The API implements patient registration/login, doctor listing
and availability updates, appointment booking/listing/cancellation/status progression.
The API reaches **Richardson Maturity Model Level 2**: it uses resource-oriented URLs and
standard HTTP methods/status codes with JSON representations, but does not use hypermedia links.

## Lazy-load bundle sizes

Record the main JavaScript bundle from actual `npm run build` output before and after adding
the lazy-loaded DoctorPanel. Do not estimate these values.

| Build | Main JavaScript bundle |
|---|---|
| Before lazy loading | 272.88 kB |
| After lazy loading and Doctor Panel implementation | 274.08 kB |

The final lazy build also produced a separate `DoctorPanel` chunk (2.29 kB). The main bundle
grew slightly because the panel is small and dynamic-import code has overhead. Capture the
build output and the Slow 3G Network tab after verifying that this chunk loads only at `/doctor`.

## Doctor-list cache response times

Record three actual `GET /api/v1/doctors` response times for each cache state in Postman.

| Request | 1 | 2 | 3 | Average |
|---|---:|---:|---:|---:|
| MISS (ms) | 10 | 15 | 16 | 13.67 |
| HIT (ms) | 8 | 8 | 6 | 7.33 |

In these measurements, cached HIT requests averaged 7.33 ms versus 13.67 ms for MISS requests, about 6.34 ms faster.

## Scaling analysis

With three backend instances, each `node-cache` is private to one process, so cache contents
and invalidation can disagree; use a shared cache such as Redis. An in-process EventEmitter
only reaches listeners in the instance that emitted it; use a shared queue/broker such as
Redis Streams or RabbitMQ for cross-instance work. Two instances can both pass the slot-clash
read before either writes; use a MongoDB transaction/atomic reservation strategy backed by a
unique slot key or a centralized booking lock. Shared state and durable messaging keep service
instances stateless and interchangeable behind the load balancer.

## Evidence and submission

Run Postman/Thunder Client checks manually and capture the screenshots and report required by
the examination. In particular, verify appointment creation and the 409 clash response,
`X-Cache: MISS`/`HIT`, and that the reminder completes after the HTTP response. The final
report must be named `24dce092_SetB_Report.pdf`. Submit it and the public repository URL plus
final commit SHA through the faculty Google Form.
