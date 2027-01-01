import { getServiceById, timeSlots } from "./service.js";
import { isSlotBooked } from "./booking.js";

// Validate customer name
export function validateName(name: string): boolean {
    return name.trim().length >= 3;
}

// Validate email address
export function validateEmail(email: string): boolean {
    const emailPattern: RegExp = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    return emailPattern.test(email.trim());
}

// Convert YYYY-MM-DD into a local Date object
export function parseBookingDate(dateString: string): Date | null {
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateString);

    if (!match) {
        return null;
    }

    const year = Number(match[1]);
    const month = Number(match[2]);
    const day = Number(match[3]);

    const date = new Date(0);
    date.setFullYear(year, month - 1, day);
    date.setHours(0, 0, 0, 0);

    // Reject invalid dates such as February 30
    if (
        date.getFullYear() !== year ||
        date.getMonth() !== month - 1 ||
        date.getDate() !== day
    ) {
        return null;
    }

    return date;
}

// Check whether the selected date is today or later
export function validateDate(dateString: string): boolean {
    const selectedDate = parseBookingDate(dateString);

    if (!selectedDate) {
        return false;
    }

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return selectedDate.getTime() >= today.getTime();
}

// Validate available time slot
export function validateTimeSlot(timeSlot: string): boolean {
    return timeSlots.includes(timeSlot);
}

// Validate the complete booking form
export function validateBooking(
    customerName: string,
    email: string,
    serviceId: number,
    bookingDate: string,
    timeSlot: string
): string | null {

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