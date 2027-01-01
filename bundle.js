"use strict";
(() => {
  // src/service.ts
  var services = [
    {
      id: 1,
      name: "Laptop Repair",
      durationMinutes: 60,
      price: 500
    },
    {
      id: 2,
      name: "Home Cleaning",
      durationMinutes: 120,
      price: 1500
    },
    {
      id: 3,
      name: "Consultation",
      durationMinutes: 30,
      price: 300
    }
  ];
  var timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM"
  ];
  function getServices() {
    return services;
  }
  function findById(records, id) {
    return records.find((record) => record.id === id);
  }
  function getServiceById(id) {
    return findById(services, id);
  }
  function calculateBookingPrice(serviceId) {
    const service = getServiceById(serviceId);
    if (!service) {
      return 0;
    }
    return service.price;
  }

  // src/booking.ts
  var STORAGE_KEY = "serviceBookings";
  var bookings = [];
  function loadBookings() {
    try {
      const storedData = localStorage.getItem(STORAGE_KEY);
      if (storedData) {
        const parsedData = JSON.parse(storedData);
        if (Array.isArray(parsedData)) {
          bookings = parsedData.filter(isValidBooking);
        } else {
          bookings = [];
        }
      } else {
        bookings = [];
      }
    } catch (error) {
      console.error("Error loading bookings:", error);
      bookings = [];
    }
  }
  function isValidBooking(value) {
    if (typeof value !== "object" || value === null) {
      return false;
    }
    const record = value;
    return typeof record.id === "number" && Number.isSafeInteger(record.id) && record.id > 0 && typeof record.customerName === "string" && typeof record.email === "string" && typeof record.serviceId === "number" && Number.isSafeInteger(record.serviceId) && typeof record.bookingDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(record.bookingDate) && typeof record.timeSlot === "string" && (record.status === "Requested" || record.status === "Confirmed" || record.status === "Cancelled");
  }
  function saveBookings() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch (error) {
      console.error("Error saving bookings:", error);
    }
  }
  function getBookings() {
    return [...bookings];
  }
  function isSlotBooked(serviceId, bookingDate, timeSlot) {
    return bookings.some(
      (booking) => booking.serviceId === serviceId && booking.bookingDate === bookingDate && booking.timeSlot === timeSlot && booking.status !== "Cancelled"
    );
  }
  function createBooking(customerName, email, serviceId, bookingDate, timeSlot) {
    if (isSlotBooked(serviceId, bookingDate, timeSlot)) {
      return void 0;
    }
    const nextId = bookings.reduce(
      (maxId, booking) => Math.max(maxId, booking.id),
      0
    ) + 1;
    const newBooking = {
      id: nextId,
      customerName,
      email,
      serviceId,
      bookingDate,
      timeSlot,
      status: "Requested"
    };
    bookings.push(newBooking);
    saveBookings();
    return newBooking;
  }
  function updateBookingStatus(bookingId, newStatus) {
    const booking = bookings.find(
      (item) => item.id === bookingId
    );
    if (!booking) {
      return false;
    }
    if (newStatus !== "Cancelled" && booking.status === "Cancelled" && isSlotBooked(
      booking.serviceId,
      booking.bookingDate,
      booking.timeSlot
    )) {
      return false;
    }
    booking.status = newStatus;
    saveBookings();
    return true;
  }

  // src/validators.ts
  function validateName(name) {
    return name.trim().length >= 3;
  }
  function validateEmail(email) {
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailPattern.test(email.trim());
  }
  function parseBookingDate(dateString) {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);
    if (!match) {
      return null;
    }
    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);
    const date = /* @__PURE__ */ new Date(0);
    date.setFullYear(year, month - 1, day);
    date.setHours(0, 0, 0, 0);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
      return null;
    }
    return date;
  }
  function validateDate(dateString) {
    const selectedDate = parseBookingDate(dateString);
    if (!selectedDate) {
      return false;
    }
    const today = /* @__PURE__ */ new Date();
    today.setHours(0, 0, 0, 0);
    return selectedDate.getTime() >= today.getTime();
  }
  function validateTimeSlot(timeSlot) {
    return timeSlots.includes(timeSlot);
  }
  function validateBooking(customerName, email, serviceId, bookingDate, timeSlot) {
    if (!validateName(customerName)) {
      return "Customer name must contain at least 3 characters.";
    }
    if (!validateEmail(email)) {
      return "Please enter a valid email address.";
    }
    if (!Number.isSafeInteger(serviceId) || !getServiceById(serviceId)) {
      return "Please select a valid service.";
    }
    if (!validateDate(bookingDate)) {
      return "Please select today or a future appointment date.";
    }
    if (!validateTimeSlot(timeSlot)) {
      return "Please select a valid time slot.";
    }
    if (isSlotBooked(serviceId, bookingDate, timeSlot)) {
      return "This time slot is already booked. Please choose another.";
    }
    return null;
  }

  // src/app.ts
  var servicesContainer = document.getElementById("servicesContainer");
  var bookingForm = document.getElementById("bookingForm");
  var customerNameInput = document.getElementById("customerName");
  var customerEmailInput = document.getElementById("customerEmail");
  var serviceSelect = document.getElementById("serviceSelect");
  var bookingDateInput = document.getElementById("bookingDate");
  var timeSlotSelect = document.getElementById("timeSlot");
  var errorMessage = document.getElementById("errorMessage");
  var bookingSummary = document.getElementById("bookingSummary");
  var summaryDetails = document.getElementById("summaryDetails");
  var confirmBookingBtn = document.getElementById("confirmBookingBtn");
  var bookingTableBody = document.getElementById("bookingTableBody");
  var searchBookingInput = document.getElementById("searchBooking");
  var statusFilter = document.getElementById("statusFilter");
  var dateFilter = document.getElementById("dateFilter");
  var emptyBookingsMessage = document.getElementById("emptyBookingsMessage");
  var pendingBooking = null;
  function escapeHtml(value) {
    return value.replace(/[&<>"']/g, (character) => {
      const replacements = {
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
      };
      return replacements[character] ?? character;
    });
  }
  function showError(message) {
    if (!errorMessage) return;
    errorMessage.textContent = message;
    errorMessage.classList.remove("d-none");
  }
  function hideError() {
    if (!errorMessage) return;
    errorMessage.textContent = "";
    errorMessage.classList.add("d-none");
  }
  function renderServices() {
    if (!servicesContainer || !serviceSelect) return;
    const services2 = getServices();
    servicesContainer.innerHTML = services2.map(
      (service) => `
            <div class="col-md-4">
                <div class="card shadow-sm h-100">
                    <div class="card-body">
                        <h3 class="card-title h5">
                            ${escapeHtml(service.name)}
                        </h3>

                        <p class="card-text">
                            Duration: ${service.durationMinutes} minutes
                        </p>

                        <p class="fw-bold text-success">
                            \u20B9${service.price}
                        </p>

                        <button
                            type="button"
                            class="btn btn-primary select-service"
                            data-service-id="${service.id}">
                            Select Service
                        </button>
                    </div>
                </div>
            </div>
        `
    ).join("");
    serviceSelect.innerHTML = `
        <option value="">Choose Service</option>
        ${services2.map((service) => `
            <option value="${service.id}">
                ${escapeHtml(service.name)}
            </option>
        `).join("")}
    `;
    servicesContainer.querySelectorAll(
      ".select-service"
    ).forEach((button) => {
      button.addEventListener("click", () => {
        if (!serviceSelect) return;
        serviceSelect.value = button.dataset.serviceId ?? "";
        invalidatePendingBooking();
        updateAvailableSlots();
        bookingForm?.scrollIntoView({
          behavior: "smooth",
          block: "start"
        });
      });
    });
  }
  function getTodayString() {
    const today = /* @__PURE__ */ new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }
  function invalidatePendingBooking() {
    pendingBooking = null;
    bookingSummary?.classList.add("d-none");
  }
  function updateAvailableSlots() {
    if (!serviceSelect || !bookingDateInput || !timeSlotSelect) {
      console.error("Service, date, or time element is missing.");
      return;
    }
    const serviceId = Number(serviceSelect.value);
    const date = bookingDateInput.value;
    const previousSlot = timeSlotSelect.value;
    console.log("Selected Service ID:", serviceId);
    console.log("Selected Date:", date);
    console.log("Valid Service:", getServiceById(serviceId));
    console.log("Valid Date:", validateDate(date));
    console.log("Available Time Slots:", timeSlots);
    timeSlotSelect.innerHTML = "";
    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose Time";
    timeSlotSelect.appendChild(placeholder);
    if (!getServiceById(serviceId) || !validateDate(date)) {
      timeSlotSelect.value = "";
      return;
    }
    timeSlots.forEach((slot) => {
      if (!isSlotBooked(serviceId, date, slot)) {
        const option = document.createElement("option");
        option.value = slot;
        option.textContent = slot;
        timeSlotSelect.appendChild(option);
      }
    });
    const previousSlotAvailable = Array.from(
      timeSlotSelect.options
    ).some(
      (option) => option.value === previousSlot
    );
    timeSlotSelect.value = previousSlotAvailable ? previousSlot : "";
  }
  function readBookingForm() {
    if (!customerNameInput || !customerEmailInput || !serviceSelect || !bookingDateInput || !timeSlotSelect) {
      showError("Booking form elements are missing.");
      return null;
    }
    return {
      customerName: customerNameInput.value.trim(),
      email: customerEmailInput.value.trim(),
      serviceId: Number(serviceSelect.value),
      bookingDate: bookingDateInput.value,
      timeSlot: timeSlotSelect.value
    };
  }
  function showBookingSummary(booking) {
    if (!bookingSummary || !summaryDetails) return;
    const service = getServiceById(booking.serviceId);
    if (!service) {
      showError("Selected service was not found.");
      return;
    }
    const price = calculateBookingPrice(booking.serviceId);
    summaryDetails.innerHTML = `
        <p><strong>Customer:</strong>
            ${escapeHtml(booking.customerName)}</p>

        <p><strong>Email:</strong>
            ${escapeHtml(booking.email)}</p>

        <p><strong>Service:</strong>
            ${escapeHtml(service.name)}</p>

        <p><strong>Date:</strong>
            ${escapeHtml(booking.bookingDate)}</p>

        <p><strong>Time:</strong>
            ${escapeHtml(booking.timeSlot)}</p>

        <p><strong>Price:</strong> \u20B9${price}</p>

        <p><strong>Initial Status:</strong> Requested</p>
    `;
    bookingSummary.classList.remove("d-none");
    bookingSummary.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
  function handleBookingSubmit(event) {
    event.preventDefault();
    hideError();
    invalidatePendingBooking();
    const formData = readBookingForm();
    if (!formData) return;
    const validationError = validateBooking(
      formData.customerName,
      formData.email,
      formData.serviceId,
      formData.bookingDate,
      formData.timeSlot
    );
    if (validationError) {
      showError(validationError);
      return;
    }
    pendingBooking = formData;
    showBookingSummary(formData);
  }
  function confirmCustomerBooking() {
    hideError();
    if (!pendingBooking) {
      showError("Please review your booking first.");
      return;
    }
    const validationError = validateBooking(
      pendingBooking.customerName,
      pendingBooking.email,
      pendingBooking.serviceId,
      pendingBooking.bookingDate,
      pendingBooking.timeSlot
    );
    if (validationError) {
      showError(validationError);
      invalidatePendingBooking();
      updateAvailableSlots();
      return;
    }
    const booking = createBooking(
      pendingBooking.customerName,
      pendingBooking.email,
      pendingBooking.serviceId,
      pendingBooking.bookingDate,
      pendingBooking.timeSlot
    );
    if (!booking) {
      showError("This appointment slot is no longer available.");
      invalidatePendingBooking();
      updateAvailableSlots();
      return;
    }
    alert(`Booking successful! Your booking ID is ${booking.id}.`);
    bookingForm?.reset();
    invalidatePendingBooking();
    updateAvailableSlots();
    renderBookings();
  }
  function getStatusBadge(status) {
    switch (status) {
      case "Requested":
        return `<span class="badge status-requested">
                        Requested
                    </span>`;
      case "Confirmed":
        return `<span class="badge status-confirmed">
                        Confirmed
                    </span>`;
      case "Cancelled":
        return `<span class="badge status-cancelled">
                        Cancelled
                    </span>`;
    }
  }
  function renderBookings() {
    if (!bookingTableBody) return;
    const searchText = searchBookingInput?.value.toLowerCase().trim() ?? "";
    const selectedStatus = statusFilter?.value ?? "All";
    const selectedDate = dateFilter?.value ?? "";
    const filteredBookings = getBookings().filter(
      (booking) => {
        const matchesSearch = booking.customerName.toLowerCase().includes(searchText) || booking.email.toLowerCase().includes(searchText);
        const matchesStatus = selectedStatus === "All" || booking.status === selectedStatus;
        const matchesDate = selectedDate === "" || booking.bookingDate === selectedDate;
        return matchesSearch && matchesStatus && matchesDate;
      }
    );
    bookingTableBody.innerHTML = filteredBookings.map(
      (booking) => {
        const service = getServiceById(booking.serviceId);
        const serviceName = service?.name ?? "Unknown Service";
        const price = service?.price ?? 0;
        const actionButtons = booking.status === "Cancelled" ? `
                    <button
                        type="button"
                        class="btn btn-success btn-sm"
                        data-action="confirm"
                        data-booking-id="${booking.id}">
                        Confirm
                    </button>
                ` : `
                    ${booking.status === "Requested" ? `
                        <button
                            type="button"
                            class="btn btn-success btn-sm"
                            data-action="confirm"
                            data-booking-id="${booking.id}">
                            Confirm
                        </button>
                    ` : ""}

                    <button
                        type="button"
                        class="btn btn-danger btn-sm"
                        data-action="cancel"
                        data-booking-id="${booking.id}">
                        Cancel
                    </button>
                `;
        return `
                <tr>
                    <td>${booking.id}</td>
                    <td>${escapeHtml(booking.customerName)}</td>
                    <td>${escapeHtml(booking.email)}</td>
                    <td>${escapeHtml(serviceName)}</td>
                    <td>${escapeHtml(booking.bookingDate)}</td>
                    <td>${escapeHtml(booking.timeSlot)}</td>
                    <td>\u20B9${price}</td>
                    <td>${getStatusBadge(booking.status)}</td>
                    <td>${actionButtons}</td>
                </tr>
            `;
      }
    ).join("");
    emptyBookingsMessage?.classList.toggle(
      "d-none",
      filteredBookings.length > 0
    );
  }
  function handleStaffAction(event) {
    const target = event.target;
    if (!(target instanceof Element)) return;
    const button = target.closest(
      "button[data-action][data-booking-id]"
    );
    if (!button) return;
    const bookingId = Number(button.dataset.bookingId);
    const action = button.dataset.action;
    if (!Number.isSafeInteger(bookingId)) return;
    let newStatus;
    if (action === "confirm") {
      newStatus = "Confirmed";
    } else if (action === "cancel") {
      newStatus = "Cancelled";
    } else {
      return;
    }
    const updated = updateBookingStatus(bookingId, newStatus);
    if (!updated) {
      alert("Unable to update booking. Slot may already be occupied.");
      return;
    }
    renderBookings();
    updateAvailableSlots();
    invalidatePendingBooking();
  }
  function initializeApp() {
    loadBookings();
    renderServices();
    if (bookingDateInput) {
      bookingDateInput.min = getTodayString();
    }
    updateAvailableSlots();
    renderBookings();
    bookingForm?.addEventListener("submit", handleBookingSubmit);
    confirmBookingBtn?.addEventListener(
      "click",
      confirmCustomerBooking
    );
    serviceSelect?.addEventListener("change", () => {
      invalidatePendingBooking();
      updateAvailableSlots();
    });
    bookingDateInput?.addEventListener("change", () => {
      invalidatePendingBooking();
      updateAvailableSlots();
    });
    timeSlotSelect?.addEventListener(
      "change",
      invalidatePendingBooking
    );
    customerNameInput?.addEventListener(
      "input",
      invalidatePendingBooking
    );
    customerEmailInput?.addEventListener(
      "input",
      invalidatePendingBooking
    );
    searchBookingInput?.addEventListener("input", renderBookings);
    statusFilter?.addEventListener("change", renderBookings);
    dateFilter?.addEventListener("change", renderBookings);
    bookingTableBody?.addEventListener("click", handleStaffAction);
  }
  initializeApp();
  alert("Appointment Booking JavaScript is running!");
})();
