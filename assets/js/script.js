'use strict';

/**
 * navbar toggle
 */

const overlay = document.querySelector("[data-overlay]");
const navbar = document.querySelector("[data-navbar]");
const navToggleBtn = document.querySelector("[data-nav-toggle-btn]");
const navbarLinks = document.querySelectorAll("[data-nav-link]");

const navToggleFunc = function () {
  navToggleBtn.classList.toggle("active");
  navbar.classList.toggle("active");
  overlay.classList.toggle("active");
}

navToggleBtn.addEventListener("click", navToggleFunc);
overlay.addEventListener("click", navToggleFunc);

for (let i = 0; i < navbarLinks.length; i++) {
  navbarLinks[i].addEventListener("click", navToggleFunc);
}



/**
 * header active on scroll
 */

const header = document.querySelector("[data-header]");

window.addEventListener("scroll", function () {
  window.scrollY >= 10 ? header.classList.add("active")
    : header.classList.remove("active");
});
// DARK MODE

const darkModeBtn = document.getElementById("darkModeBtn");

// Load saved theme
if (localStorage.getItem("theme") === "dark") {
  document.body.classList.add("dark");
  darkModeBtn.innerHTML = "☀️";
}

darkModeBtn.addEventListener("click", () => {
  document.body.classList.toggle("dark");

  if (document.body.classList.contains("dark")) {
    localStorage.setItem("theme", "dark");
    darkModeBtn.innerHTML = "☀️";
  } else {
    localStorage.setItem("theme", "light");
    darkModeBtn.innerHTML = "🌙";
  }
});
/**
 * Ridex backend integration
 * Connects search and Rent now buttons to the Express API.
 */

const API_URL = "http://localhost:3000/api";

function createBookingModal(car) {
  const oldModal = document.getElementById("booking-modal");
  if (oldModal) oldModal.remove();

  const modal = document.createElement("div");
  modal.id = "booking-modal";
  modal.className = "ridex-modal-overlay";
  modal.innerHTML = `
    <div class="ridex-modal">
      <button class="ridex-modal-close" type="button" aria-label="Close">&times;</button>
      <h2>Rent ${car.name}</h2>
      <p class="ridex-modal-price">$${car.price} / month</p>
      <form id="booking-form">
        <input id="booking-name" type="text" placeholder="Your name" required>
        <input id="booking-email" type="email" placeholder="Email address" required>
        <label>Pickup date</label>
        <input id="pickup-date" type="date" required>
        <label>Return date</label>
        <input id="return-date" type="date" required>
        <button class="btn" type="submit">Confirm Booking</button>
      </form>
      <p id="booking-message" class="ridex-booking-message"></p>
    </div>
  `;

  document.body.appendChild(modal);

  const closeModal = () => modal.remove();
  modal.querySelector(".ridex-modal-close").addEventListener("click", closeModal);
  modal.addEventListener("click", (event) => {
    if (event.target === modal) closeModal();
  });

  const form = document.getElementById("booking-form");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();

    const message = document.getElementById("booking-message");
    message.textContent = "Submitting booking...";

    const bookingData = {
      name: document.getElementById("booking-name").value,
      email: document.getElementById("booking-email").value,
      carId: car.id,
      pickupDate: document.getElementById("pickup-date").value,
      returnDate: document.getElementById("return-date").value
    };

    try {
      const response = await fetch(`${API_URL}/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bookingData)
      });

      const data = await response.json();

      if (!response.ok) {
        message.textContent = data.message || "Booking failed.";
        return;
      }

      message.textContent = `Booking #${data.booking.id} confirmed for ${data.booking.car}.`;
      form.reset();
    } catch (error) {
      console.error(error);
      message.textContent = "Backend is not running. Start the Express server first.";
    }
  });
}

async function loadCars(search = "", maxPrice = "", minYear = "") {
  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (maxPrice) params.set("maxPrice", maxPrice);
  if (minYear) params.set("minYear", minYear);

  const response = await fetch(`${API_URL}/cars?${params.toString()}`);
  if (!response.ok) throw new Error("Could not load cars");
  return response.json();
}

// Attach booking functionality to the six existing Rent now buttons.
const rentButtons = document.querySelectorAll(".featured-car-card .card-price-wrapper > .btn:not(.fav-btn)");

rentButtons.forEach((button) => {
  button.addEventListener("click", async () => {
    const card = button.closest(".featured-car-card");
    const name = card.querySelector(".card-title").textContent.trim();
    const year = Number(card.querySelector(".year").value);
    const price = Number(card.querySelector(".card-price strong").textContent.replace(/[^0-9.]/g, ""));

    try {
      const cars = await loadCars(name);
      const car = cars.find((item) => item.name === name && item.year === year) ||
        { id: null, name, year, price };

      if (!car.id) {
        alert("Car could not be loaded from the backend.");
        return;
      }

      createBookingModal(car);
    } catch (error) {
      console.error(error);
      alert("Please start the Ridex backend with: npm start");
    }
  });
});

// Connect the existing hero search form to the backend.
const heroForm = document.querySelector(".hero-form");

if (heroForm) {
  heroForm.addEventListener("submit", async (event) => {
    event.preventDefault();

    const search = document.getElementById("input-1").value.trim();
    const maxPrice = document.getElementById("input-2").value.replace(/[^0-9.]/g, "");
    const minYear = document.getElementById("input-3").value.replace(/[^0-9]/g, "");

    try {
      const cars = await loadCars(search, maxPrice, minYear);

      document.querySelectorAll(".featured-car-card").forEach((card) => {
        const cardName = card.querySelector(".card-title").textContent.trim();
        const cardYear = Number(card.querySelector(".year").value);
        const visible = cars.some((car) => car.name === cardName && car.year === cardYear);
        card.closest("li").style.display = visible ? "" : "none";
      });

      const featuredSection = document.querySelector(".featured-car-list");
      if (featuredSection && cars.length === 0) {
        alert("No cars matched your search.");
      }
    } catch (error) {
      console.error(error);
      alert("Please start the Ridex backend with: npm start");
    }
  });
}
