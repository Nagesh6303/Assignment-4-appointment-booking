// Service interface
export interface Service {
    id: number;
    name: string;
    durationMinutes: number;
    price: number;
}

// Available services
export const services: Service[] = [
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
export const timeSlots: string[] = [
    "09:00 AM",
    "10:00 AM",
    "11:00 AM",
    "12:00 PM",
    "02:00 PM",
    "03:00 PM",
    "04:00 PM"
];

// Get all services
export function getServices(): Service[] {
    return services;
}

// Generic function to find a record by ID
export function findById<T extends { id: number }>(
    records: T[],
    id: number
): T | undefined {
    return records.find((record: T) => record.id === id);
}

// Find service by ID
export function getServiceById(id: number): Service | undefined {
    return findById(services, id);
}

// Calculate booking price
export function calculateBookingPrice(serviceId: number): number {
    const service: Service | undefined = getServiceById(serviceId);

    if (!service) {
        return 0;
    }

    return service.price;
}