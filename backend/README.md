# Ridex Backend

Simple Node.js + Express API connected to the Ridex frontend.

## Run

```bash
cd backend
npm install
npm start
```

Then open http://localhost:3000

## API

- GET `/api/cars`
- GET `/api/cars?search=BMW&maxPrice=500&minYear=2019`
- POST `/api/bookings`
- GET `/api/bookings`

Bookings are stored in memory for this demo, so they reset when the server restarts.
