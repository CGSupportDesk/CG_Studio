# LeadAxis backup and recovery

Neon is the system of record for relational data. Enable the recovery and backup retention features provided by the selected Neon plan, document the retention window, and monitor backup status through the provider before production launch.

## Recovery procedure

1. Declare the incident and stop application writes if data integrity is uncertain.
2. Identify the recovery point and restore into an isolated Neon branch or database.
3. Verify users, divisions, leads, activities, follow-ups, targets, and audit logs.
4. Validate application migrations against the isolated recovery database.
5. Obtain operator approval before promoting or switching production connections.
6. Reconcile any writes made after the recovery point and record the incident.

Attachments must use private Vercel Blob storage with a documented retention and recovery process. Do not expose raw database dumps or restoration controls through the browser.

No production recovery test has been executed from this workspace because production Neon and Blob credentials are not configured.
