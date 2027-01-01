// Available services
export const services = [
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
// Available appointment time slots
export const timeSlots = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM"
];
// Get all services
export function getServices() {
    return services;
}
// Generic function to find a record by ID
export function findById(records, id) {
    return records.find((record) => record.id === id);
}
// Find service by ID
export function getServiceById(id) {
    return findById(services, id);
}
// Calculate booking price
export function calculateBookingPrice(serviceId) {
    const service = getServiceById(serviceId);
    if (!service) {
        return 0;
    }
    return service.price;
}
