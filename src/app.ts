import {
    type Service,
    getServices,
    getServiceById,
    calculateBookingPrice,
    timeSlots
} from "./service.js";

import {
    type Booking,
    type BookingStatus,
    loadBookings,
    getBookings,
    createBooking,
    updateBookingStatus,
    isSlotBooked
} from "./booking.js";

import {
    validateBooking,
    validateDate
} from "./validators.js";

// Typed DOM references
const servicesContainer = document.getElementById("servicesContainer");

const bookingForm =
    document.getElementById("bookingForm") as HTMLFormElement | null;

const customerNameInput =
    document.getElementById("customerName") as HTMLInputElement | null;

const customerEmailInput =
    document.getElementById("customerEmail") as HTMLInputElement | null;

const serviceSelect =
    document.getElementById("serviceSelect") as HTMLSelectElement | null;

const bookingDateInput =
    document.getElementById("bookingDate") as HTMLInputElement | null;

const timeSlotSelect =
    document.getElementById("timeSlot") as HTMLSelectElement | null;

const errorMessage = document.getElementById("errorMessage");

const bookingSummary = document.getElementById("bookingSummary");

const summaryDetails = document.getElementById("summaryDetails");

const confirmBookingBtn =
    document.getElementById("confirmBookingBtn") as HTMLButtonElement | null;

const bookingTableBody = document.getElementById("bookingTableBody");

const searchBookingInput =
    document.getElementById("searchBooking") as HTMLInputElement | null;

const statusFilter =
    document.getElementById("statusFilter") as HTMLSelectElement | null;

const dateFilter =
    document.getElementById("dateFilter") as HTMLInputElement | null;

const emptyBookingsMessage =
    document.getElementById("emptyBookingsMessage");

// Pending booking interface
interface PendingBooking {
    customerName: string;
    email: string;
    serviceId: number;
    bookingDate: string;
    timeSlot: string;
}

let pendingBooking: PendingBooking | null = null;

// Escape HTML to safely display customer details
function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (character: string) => {
        const replacements: Record<string, string> = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        };

        return replacements[character] ?? character;
    });
}

// Display error
function showError(message: string): void {
    if (!errorMessage) return;

    errorMessage.textContent = message;
    errorMessage.classList.remove("d-none");
}

// Hide error
function hideError(): void {
    if (!errorMessage) return;

    errorMessage.textContent = "";
    errorMessage.classList.add("d-none");
}

// Render services
function renderServices(): void {
    if (!servicesContainer || !serviceSelect) return;

    const services: Service[] = getServices();

    servicesContainer.innerHTML = services.map(
        (service: Service) => `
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
                            ₹${service.price}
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
        ${services.map((service: Service) => `
            <option value="${service.id}">
                ${escapeHtml(service.name)}
            </option>
        `).join("")}
    `;

    servicesContainer.querySelectorAll<HTMLButtonElement>(
        ".select-service"
    ).forEach((button: HTMLButtonElement) => {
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

// Get today's date in local YYYY-MM-DD format
function getTodayString(): string {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return `${year}-${month}-${day}`;
}

// Hide pending summary when form changes
function invalidatePendingBooking(): void {
    pendingBooking = null;
    bookingSummary?.classList.add("d-none");
}

// Update available time slots
function updateAvailableSlots(): void {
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

    timeSlots.forEach((slot: string) => {
        if (!isSlotBooked(serviceId, date, slot)) {
            const option = document.createElement("option");
            option.value = slot;
            option.textContent = slot;
            timeSlotSelect.appendChild(option);
        }
    });

    const previousSlotAvailable = Array.from(
        timeSlotSelect.options
    ).some((option: HTMLOptionElement) =>
        option.value === previousSlot
    );

    timeSlotSelect.value =
        previousSlotAvailable ? previousSlot : "";
}

// Read booking form
function readBookingForm(): PendingBooking | null {
    if (
        !customerNameInput ||
        !customerEmailInput ||
        !serviceSelect ||
        !bookingDateInput ||
        !timeSlotSelect
    ) {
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

// Display booking summary
function showBookingSummary(booking: PendingBooking): void {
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

        <p><strong>Price:</strong> ₹${price}</p>

        <p><strong>Initial Status:</strong> Requested</p>
    `;

    bookingSummary.classList.remove("d-none");

    bookingSummary.scrollIntoView({
        behavior: "smooth",
        block: "start"
    });
}

// Handle booking form submission
function handleBookingSubmit(event: SubmitEvent): void {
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

// Confirm booking
function confirmCustomerBooking(): void {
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

// Status badge
function getStatusBadge(status: BookingStatus): string {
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

// Render staff bookings
function renderBookings(): void {
    if (!bookingTableBody) return;

    const searchText =
        searchBookingInput?.value.toLowerCase().trim() ?? "";

    const selectedStatus = statusFilter?.value ?? "All";
    const selectedDate = dateFilter?.value ?? "";

    const filteredBookings: Booking[] = getBookings().filter(
        (booking: Booking) => {
            const matchesSearch =
                booking.customerName.toLowerCase().includes(searchText) ||
                booking.email.toLowerCase().includes(searchText);

            const matchesStatus =
                selectedStatus === "All" ||
                booking.status === selectedStatus;

            const matchesDate =
                selectedDate === "" ||
                booking.bookingDate === selectedDate;

            return matchesSearch && matchesStatus && matchesDate;
        }
    );

    bookingTableBody.innerHTML = filteredBookings.map(
        (booking: Booking) => {
            const service = getServiceById(booking.serviceId);

            const serviceName = service?.name ?? "Unknown Service";
            const price = service?.price ?? 0;

            const actionButtons = booking.status === "Cancelled"
                ? `
                    <button
                        type="button"
                        class="btn btn-success btn-sm"
                        data-action="confirm"
                        data-booking-id="${booking.id}">
                        Confirm
                    </button>
                `
                : `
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
                    <td>₹${price}</td>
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

// Handle staff actions
function handleStaffAction(event: MouseEvent): void {
    const target = event.target;

    if (!(target instanceof Element)) return;

    const button = target.closest<HTMLButtonElement>(
        "button[data-action][data-booking-id]"
    );

    if (!button) return;

    const bookingId = Number(button.dataset.bookingId);
    const action = button.dataset.action;

    if (!Number.isSafeInteger(bookingId)) return;

    let newStatus: BookingStatus;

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

// Initialize application
function initializeApp(): void {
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

// Start application
initializeApp();

// Test whether JavaScript is loading
alert("Appointment Booking JavaScript is running!");
