const express = require('express');
const cors = require('cors');
const path = require('path');

const cars = require('./data/cars');
const bookings = require('./data/bookings');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Serve the Ridex frontend from the same Express server.
app.use(express.static(path.join(__dirname, '..')));

app.get('/api', (req, res) => {
  res.json({ message: 'Ridex API is running' });
});

// Get cars, with optional search filters.
app.get('/api/cars', (req, res) => {
  const search = (req.query.search || '').toLowerCase().trim();
  const maxPrice = Number(req.query.maxPrice);
  const minYear = Number(req.query.minYear);

  const filteredCars = cars.filter((car) => {
    const matchesSearch = !search || car.name.toLowerCase().includes(search);
    const matchesPrice = !maxPrice || car.price <= maxPrice;
    const matchesYear = !minYear || car.year >= minYear;
    return matchesSearch && matchesPrice && matchesYear;
  });

  res.json(filteredCars);
});

// Create a booking.
app.post('/api/bookings', (req, res) => {
  const { name, email, carId, pickupDate, returnDate } = req.body;
  const car = cars.find((item) => item.id === Number(carId));

  if (!name || !email || !carId || !pickupDate || !returnDate) {
    return res.status(400).json({ message: 'Please fill all booking details.' });
  }

  if (!car) {
    return res.status(404).json({ message: 'Selected car was not found.' });
  }

  if (new Date(returnDate) <= new Date(pickupDate)) {
    return res.status(400).json({ message: 'Return date must be after pickup date.' });
  }

  const booking = {
    id: bookings.length + 1,
    name: name.trim(),
    email: email.trim(),
    carId: car.id,
    car: car.name,
    pickupDate,
    returnDate,
    createdAt: new Date().toISOString()
  };

  bookings.push(booking);

  res.status(201).json({
    message: 'Booking created successfully!',
    booking
  });
});

// View bookings (useful for demonstrating the API).
app.get('/api/bookings', (req, res) => {
  res.json(bookings);
});

app.listen(PORT, () => {
  console.log(`Ridex running at http://localhost:${PORT}`);
});
