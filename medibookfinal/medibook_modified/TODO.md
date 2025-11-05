# TODO for Fixing 500 Error and Form Accessibility Issues

## Completed Tasks
- [x] Improve error handling in GET /doctors/me/availability route to handle non-array availability and invalid slots.
- [x] Add labels, ids, and names to availability form inputs in DoctorDashboard.tsx.
- [x] Associate labels with profile form inputs by adding htmlFor and id attributes.
- [x] Fix route order: Move /me/availability before /:id/availability to prevent "me" being treated as id parameter.
- [x] Add validation in addAvailability to ensure start time is in the future.
- [x] Fix FindDoctors.tsx to display doctor's name from user object in card title and slot displays.
- [x] Add description and location to doctor cards in FindDoctors.tsx.
- [x] Change "Dashboard" to "Profile" in the header dropdown menu for user navigation.
- [x] Change page title from "Doctor Dashboard" to "Doctor Profile" in DoctorDashboard.tsx.
- [x] Change page title from "Patient Dashboard" to "Patient Profile" in PatientDashboard.tsx.
- [x] Fix 500 error in DELETE /me/availability/:slotId by using findIndex and splice instead of id() and remove() for better compatibility with data structure.
- [x] Fix 500 error in GET /api/appointments/doctor/:doctorId by adding validation for invalid doctorId ObjectId.
- [x] Update PUT /api/appointments/:id/status to allow 'Rescheduled' and 'Completed' statuses for doctors, ensuring all enum values are supported.
- [x] Add "Mark Completed" button in DoctorDashboard.tsx for confirmed appointments to allow doctors to mark them as completed.
- [x] Update PatientDashboard.tsx to display appointment status in upcoming appointments, and move completed appointments to history (along with cancelled ones).
- [x] Remove status display next to the "Completed" button in DoctorDashboard.tsx for cleaner UI.

## Followup Steps
- [ ] Restart the backend server to apply changes.
- [ ] Test the GET /doctors/me/availability API call in the browser.
- [ ] Verify form accessibility by checking for no more warnings in browser dev tools.
- [ ] If issues persist, check database for malformed availability data.
