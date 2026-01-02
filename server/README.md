Backend server for Medislot

Run locally:

1. Change into the server folder:

```bash
cd server
```

2. Install dependencies:

```bash
npm install
```

3. Start server (dev):

```bash
npm run dev
```

The server expects `ServiceAccountKey.json` at the repository root (already present). It exposes:
- `GET /api/appointments` (optional `?doctorId=...`)
- `POST /api/appointments` to create an appointment
