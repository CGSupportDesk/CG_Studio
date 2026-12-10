# LeadAxis user guide

## Dashboard

The overview shows the current working lead set, pipeline value, conversion rate, and follow-ups due. Use search and the division filter to narrow the lead table.

## Adding a lead

1. Select **Add new lead**.
2. Enter the business name.
3. Add at least one phone number or email address.
4. Choose the division and owner.
5. Save the lead.

The form validates the business name, contact path, and email format before saving. The current local UI keeps the working set in browser memory; production persistence will use the authenticated server and PostgreSQL.

## Import and export

- **Export leads** downloads the current working set as CSV.
- **Import leads** accepts a CSV with the required headers documented in `API.md` and validates the file before replacing the current working set.

## Daily focus

Use the task checklist to mark today’s follow-up work complete. The production calendar will connect these tasks to persisted follow-up records and reminder notifications.
