# LeadAxis user guide

## Dashboard

The overview shows the current working lead set, pipeline value, conversion rate, and follow-ups due. Use search and the division filter to narrow the lead table.

## Adding a lead

1. Select **Add new lead**.
2. Enter the business name.
3. Add at least one phone number or email address.
4. Choose the division and owner.
5. Save the lead.

The form validates the business name, contact path, and email format before saving. In an authenticated deployment, lead reads and writes must go through the server API and PostgreSQL ownership scope.

## Import and export

- **Export leads** downloads the current working set as CSV.
- CSV import/export remains an operational slice under implementation; do not treat browser-only import state as a database import.

## Daily focus

Follow-up scheduling and completion are persisted through `/api/leads/:id/follow-ups` and `/api/follow-ups/:id`; the Cron endpoint creates deduplicated notifications for due work.
