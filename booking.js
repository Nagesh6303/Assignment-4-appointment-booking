// Local storage key
const STORAGE_KEY = "serviceBookings";
// Booking records
let bookings = [];
// Restore bookings from localStorage
export function loadBookings() {
    try {
        const storedData = localStorage.getItem(STORAGE_KEY);
        if (storedData) {
            const parsedData = JSON.parse(storedData);
            if (Array.isArray(parsedData)) {
                bookings = parsedData.filter(isValidBooking);
            }
            else {
                bookings = [];
            }
        }
        else {
            bookings = [];
        }
    }
    catch (error) {
        console.error("Error loading bookings:", error);
        bookings = [];
    }
}
// Validate stored booking data
function isValidBooking(value) {
    if (typeof value !== "object" || value === null) {
        return false;
    }
    const record = value;
    return (typeof record.id === "number" &&
        Number.isSafeInteger(record.id) &&
        record.id > 0 &&
        typeof record.customerName === "string" &&
        typeof record.email === "string" &&
        typeof record.serviceId === "number" &&
        Number.isSafeInteger(record.serviceId) &&
        typeof record.bookingDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(record.bookingDate) &&
        typeof record.timeSlot === "string" &&
        (record.status === "Requested" ||
            record.status === "Confirmed" ||
            record.status === "Cancelled"));
}
// Save bookings to localStorage
function saveBookings() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    }
    catch (error) {
        console.error("Error saving bookings:", error);
    }
}
// Get all bookings
export function getBookings() {
    return [...bookings];
}
// Check whether a slot is occupied
export function isSlotBooked(serviceId, bookingDate, timeSlot) {
    return bookings.some((booking) => booking.serviceId === serviceId &&
        booking.bookingDate === bookingDate &&
        booking.timeSlot === timeSlot &&
        booking.status !== "Cancelled");
}
// Create a new booking
export function createBooking(customerName, email, serviceId, bookingDate, timeSlot) {
    if (isSlotBooked(serviceId, bookingDate, timeSlot)) {
        return undefined;
    }
    const nextId = bookings.reduce((maxId, booking) => Math.max(maxId, booking.id), 0) + 1;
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
// Update booking status
export function updateBookingStatus(bookingId, newStatus) {
    const booking = bookings.find((item) => item.id === bookingId);
    if (!booking) {
        return false;
    }
    // Prevent cancelled bookings from reclaiming an occupied slot
    if (newStatus !== "Cancelled" &&
        booking.status === "Cancelled" &&
        isSlotBooked(booking.serviceId, booking.bookingDate, booking.timeSlot)) {
        return false;
    }
    booking.status = newStatus;
    saveBookings();
    return true;
}
// Search bookings by customer name or email
export function searchBookings(query) {
    const searchText = query.toLowerCase().trim();
    return bookings.filter((booking) => booking.customerName.toLowerCase().includes(searchText) ||
        booking.email.toLowerCase().includes(searchText));
}
// Filter bookings by status
export function filterBookingsByStatus(status) {
    if (status === "All") {
        return getBookings();
    }
    return bookings.filter((booking) => booking.status === status);
}
// Filter bookings by date
export function filterBookingsByDate(date) {
    if (!date) {
        return getBookings();
    }
    return bookings.filter((booking) => booking.bookingDate === date);
}
// Calculate number of active bookings
export function getActiveBookingCount() {
    return bookings.reduce((total, booking) => total + (booking.status !== "Cancelled" ? 1 : 0), 0);
}
