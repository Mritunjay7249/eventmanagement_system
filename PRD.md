# Product Requirements Document (PRD)

Project: EventHub-MRI
Author: (auto-generated)
Date: 2026-02-25

## 1. Summary
EventHub-MRI is a web application for managing events, ticketing, approvals, and user profiles. It provides calendar views, event creation and approval workflows, ticket management, user administration, and integrations with external services (e.g., Gemini). The target users are event organizers and attendees seeking a streamlined event lifecycle and ticket distribution.

## 2. Objectives / Goals
- Provide a simple UX for creating, approving, and publishing events.
- Enable attendees to browse events, buy or reserve tickets, and manage bookings.
- Support role-based access (admins, organizers, attendees, reviewers).
- Track metrics: event creation time, approval turnaround, ticket sales, attendance.

## 3. Success Metrics
- Time from event creation to published < 48 hours (target)
- Approval throughput: > 90% of approvals processed within SLA
- Conversion rate: attendees who view event → purchase tickets >= 5%
- System availability 99.9% in production

## 4. Target Users & Personas
- Organizer: creates events, uploads details, views tickets and analytics.
- Reviewer / Approver: reviews submitted events, requests changes, approves or rejects.
- Attendee: browses events, views details, purchases/reserves tickets, views my tickets.
- Admin: manages users, roles, and global settings.

## 5. Assumptions & Constraints
- App is single-tenant for now; may support multi-tenant later.
- Payments and billing are handled by external provider (not in-scope for MVP).
- Authentication exists (login page present); assume JWT/session mechanism.
- Gemini service integration available at `services/geminiService.ts`.

## 6. MVP Feature List
- Event creation form with title, date/time, location, description, capacity.
- Draft → Submit → Approval workflow (EventApprovals component).
- Calendar view showing published events (CalendarView component).
- Event details modal with tickets and RSVP (EventDetailsModal, TicketModal).
- Event listing and search (EventList component).
- User profile and My Tickets view (Profile, MyTickets components).
- Admin user management (UserManagement component).
- Review section and comments (ReviewSection component).

## 7. Future / Nice-to-Have Features
- Payment integration and ticket QR generation.
- Waitlists and automatic seat allocation.
- Multi-currency support and invoices.
- Analytics dashboard with conversion funnels and cohort analysis.
- Mobile app or PWA offline support.

## 8. User Flows (high level)
- Organizer creates event → saves draft → submits for approval → reviewer approves → event published → attendees see event.
- Attendee searches events → opens details → purchases or reserves ticket → ticket appears in My Tickets.
- Admin creates user or updates role → user receives notification / access changes.

## 9. Data Model (high level)
- Event: id, title, description, start/end, location, capacity, status (draft/pending/approved/published), organizerId.
- Ticket: id, eventId, userId, type, price, status.
- User: id, name, email, role, profile data.
- Approval: id, eventId, reviewerId, status, comments, timestamps.

## 10. Integrations & APIs
- Gemini integration: see `services/geminiService.ts` for external calls.
- Auth provider: existing login flow in `Login.tsx` (assume JWT/session).
- Optional: payment provider (Stripe/PayPal) for ticket purchases.

## 11. Security & Privacy
- Role-based access control for all admin and approval actions.
- Use HTTPS in production; store secrets securely (env vars, secret manager).
- Minimal PII storage: name, email; ensure GDPR-compliant deletion flow.
- Rate-limit critical endpoints (e.g., login, ticket purchase).

## 12. Performance & Scalability
- Target <200ms API response for common reads under normal load.
- Use caching (CDN or server-side) for static/public event lists.
- Plan to horizontally scale backend and DB for peak events.

## 13. Monitoring & Analytics
- Track events: event_created, event_published, ticket_purchased, approval_action.
- Error monitoring (Sentry) and logs (structured logs) for server.ts and services.
- Basic dashboard for event counts, tickets sold, approvals pending.

## 14. Acceptance Criteria (MVP)
- Organizer can create and submit event for approval.
- Reviewer can approve or reject with comments.
- Approved events become visible in calendar and listing.
- Attendees can view event details and their tickets appear in My Tickets.
- Admin can manage users and roles.

## 15. Milestones & Timeline (example)
- Week 0: Finalize PRD and wireframes.
- Week 1-2: Build event creation, listing, calendar, and details.
- Week 3: Implement approval workflow and reviewer UI.
- Week 4: User management, profile, My Tickets; testing and bugfixing.
- Week 5: Deploy MVP to staging and run acceptance tests.

## 16. Risks & Mitigations
- Risk: Delays integrating payment provider → Mitigation: ship MVP with external redirect stub.
- Risk: High load during major events → Mitigation: pre-load tests and autoscaling rules.
- Risk: Approval bottleneck → Mitigation: notification reminders and bulk actions.

## 17. Open Questions
- Payment provider choice and scope for handling refunds?
- Will events support repeating/recurring schedules?
- Notification channels: email, SMS, or in-app only?

## 18. Contacts & Owners
- Product Owner: TBD
- Engineering Lead: TBD
- Design: TBD

---

Notes: Update owner names, concrete timelines, and payment/provider decisions when available. This PRD is scoped for the existing codebase structure found in `src/components` and `services`.
