# Service Appointment Booking UI

## Assignment 4: Frontend Development

A responsive Service Appointment Booking System developed using HTML, CSS, Bootstrap, and TypeScript.

This project allows customers to book service appointments and provides a staff dashboard to manage bookings.

## Technologies Used

- HTML5
- CSS3
- Bootstrap 5
- TypeScript
- JavaScript (compiled from TypeScript)
- Browser localStorage

## Project Features

### Customer Features
- View available services
- Select a service
- Choose an appointment date
- Select an available time slot
- Enter customer name and email
- Validate booking information
- Prevent bookings for past dates
- Prevent duplicate active bookings
- Review booking details
- Confirm appointment requests

### Staff Features
- View customer bookings
- Search bookings by customer name or email
- Filter bookings by status
- Filter bookings by date
- Confirm appointments
- Cancel appointments
- View booking status

### Additional Features
- Responsive user interface
- Bootstrap service cards
- TypeScript interfaces and union types
- Reusable validation functions
- Generic functions
- Array methods: find(), filter(), some(), map(), reduce()
- localStorage data persistence

## Available Services

| Service | Duration | Price |
|---------|----------|-------|
| Laptop Repair | 60 minutes | ₹500 |
| Home Cleaning | 120 minutes | ₹1500 |
| Consultation | 30 minutes | ₹300 |

## Available Time Slots

- 09:00 AM
- 10:00 AM
- 11:00 AM
- 12:00 PM
- 02:00 PM
- 03:00 PM
- 04:00 PM

## Project Structure

assignment-4-appointment-booking/
│
├── index.html
├── styles.css
├── tsconfig.json
├── package.json
├── README.md
│
├── src/
│   ├── app.ts
│   ├── booking.ts
│   ├── service.ts
│   └── validators.ts
│
└── dist/
    └── bundle.js

## Installation

### 1. Clone the Repository

```bash
git clone https://github.com/Nagesh6303/assignment-4-appointment-booking.git
```

### 2. Open the Project

```bash
cd assignment-4-appointment-booking
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Compile TypeScript

```bash
npx tsc
```

### 5. Generate JavaScript Bundle

```bash
npx esbuild src/app.ts --bundle --outfile=dist/bundle.js --format=iife --target=es2020
```

### 6. Run the Application

Open `index.html` in a web browser.

The bundled JavaScript allows the application to run directly from the HTML file.

An internet connection is required to load Bootstrap from the CDN.

## How to Use

### Customer Booking

1. Open the application.
2. Select Laptop Repair, Home Cleaning, or Consultation.
3. Choose an appointment date.
4. Select an available time slot.
5. Enter your name and email address.
6. Click Review Booking.
7. Check the booking summary.
8. Click Confirm Booking.

### Staff Dashboard

1. Scroll to Staff Booking Dashboard.
2. View the booking records.
3. Search by customer name or email.
4. Filter bookings by date or status.
5. Click Confirm to confirm an appointment.
6. Click Cancel to cancel an appointment.

## Booking Status

The application supports three booking statuses:

- Requested
- Confirmed
- Cancelled

Cancelled bookings no longer block their appointment slots.

## Data Storage

Booking records are stored using browser localStorage.

Data remains available after refreshing the page when using the same browser and storage context.

## Validation

The application validates:

- Customer name
- Email address
- Service selection
- Appointment date
- Available time slot
- Duplicate active bookings

## Testing Checklist

- [ ] Service cards display correctly
- [ ] Service selection works
- [ ] Available time slots display
- [ ] Customer name validation works
- [ ] Email validation works
- [ ] Past dates are rejected
- [ ] Duplicate bookings are prevented
- [ ] Booking summary displays
- [ ] Staff dashboard displays bookings
- [ ] Search and filters work
- [ ] Confirm and cancel actions work
- [ ] Bookings persist after refresh
- [ ] Mobile layout works correctly

## Screenshots

Add screenshots to a `screenshots` folder:

- Main application screen
- Form validation
- Successful booking
- Staff dashboard
- Mobile responsive layout

## Future Improvements

- Backend API integration
- Database storage
- Customer authentication
- Email notifications
- Appointment rescheduling
- Online payments

## Author

Nagesh

GitHub: https://github.com/Nagesh6303

## Project Type

Frontend Development Project-Based Practice Assignment

Assignment 4: Service Appointment Booking UI

 Link: 

 
 file:///C:/Users/nages/OneDrive/Documents/assignment-4-appointment-booking/index.html
