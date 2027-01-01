// Booking status union type
export type BookingStatus =
    "Requested" | "Confirmed" | "Cancelled";

// Booking interface
export interface Booking {
    id: number;
    customerName: string;
    email: string;
    serviceId: number;
    bookingDate: string;
    timeSlot: string;
    status: BookingStatus;
}

// Local storage key
const STORAGE_KEY = "serviceBookings";

// Booking records
let bookings: Booking[] = [];

// Restore bookings from localStorage
export function loadBookings(): void {
    try {
        const storedData = localStorage.getItem(STORAGE_KEY);

        if (storedData) {
            const parsedData: unknown = JSON.parse(storedData);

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

// Validate stored booking data
function isValidBooking(value: unknown): value is Booking {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const record = value as Record<string, unknown>;

    return (
        typeof record.id === "number" &&
        Number.isSafeInteger(record.id) &&
        record.id > 0 &&
        typeof record.customerName === "string" &&
        typeof record.email === "string" &&
        typeof record.serviceId === "number" &&
        Number.isSafeInteger(record.serviceId) &&
        typeof record.bookingDate === "string" &&
        /^\d{4}-\d{2}-\d{2}$/.test(record.bookingDate) &&
        typeof record.timeSlot === "string" &&
        (
            record.status === "Requested" ||
            record.status === "Confirmed" ||
            record.status === "Cancelled"
        )
    );
}

// Save bookings to localStorage
function saveBookings(): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    } catch (error) {
        console.error("Error saving bookings:", error);
    }
}

// Get all bookings
export function getBookings(): Booking[] {
    return [...bookings];
}

// Check whether a slot is occupied
export function isSlotBooked(
    serviceId: number,
    bookingDate: string,
    timeSlot: string
): boolean {
    return bookings.some((booking: Booking) =>
        booking.serviceId === serviceId &&
        booking.bookingDate === bookingDate &&
        booking.timeSlot === timeSlot &&
        booking.status !== "Cancelled"
    );
}

// Create a new booking
export function createBooking(
    customerName: string,
    email: string,
    serviceId: number,
    bookingDate: string,
    timeSlot: string
): Booking | undefined {

    if (isSlotBooked(serviceId, bookingDate, timeSlot)) {
        return undefined;
    }

    const nextId: number = bookings.reduce(
        (maxId: number, booking: Booking) =>
            Math.max(maxId, booking.id),
        0
    ) + 1;

    const newBooking: Booking = {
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
export function updateBookingStatus(
    bookingId: number,
    newStatus: BookingStatus
): boolean {

    const booking = bookings.find(
        (item: Booking) => item.id === bookingId
    );

    if (!booking) {
        return false;
    }

    // Prevent cancelled bookings from reclaiming an occupied slot
    if (
        newStatus !== "Cancelled" &&
        booking.status === "Cancelled" &&
        isSlotBooked(
            booking.serviceId,
            booking.bookingDate,
            booking.timeSlot
        )
    ) {
        return false;
    }

    booking.status = newStatus;
    saveBookings();

    return true;
}

// Search bookings by customer name or email
export function searchBookings(query: string): Booking[] {
    const searchText = query.toLowerCase().trim();

    return bookings.filter((booking: Booking) =>
        booking.customerName.toLowerCase().includes(searchText) ||
        booking.email.toLowerCase().includes(searchText)
    );
}

// Filter bookings by status
export function filterBookingsByStatus(
    status: BookingStatus | "All"
): Booking[] {

    if (status === "All") {
        return getBookings();
    }

    return bookings.filter(
        (booking: Booking) => booking.status === status
    );
}

// Filter bookings by date
export function filterBookingsByDate(date: string): Booking[] {

    if (!date) {
        return getBookings();
    }

    return bookings.filter(
        (booking: Booking) => booking.bookingDate === date
    );
}

// Calculate number of active bookings
export function getActiveBookingCount(): number {
    return bookings.reduce(
        (total: number, booking: Booking) =>
            total + (booking.status !== "Cancelled" ? 1 : 0),
        0
    );
}