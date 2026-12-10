MEGAMP | BATTERY WARRANTY CLAIMS
BACKEND ARCHITECTURE PROPOSAL

RECOMMENDATION
A REST API backed by PostgreSQL, hosted on Microsoft Azure.

1. DATABASE & HOSTING
Use Azure App Service for the API and Azure Database for PostgreSQL – Flexible Server for durable relational storage. Claims have a fixed lifecycle, structured fields and reliable status updates; a relational database supports constraints, transactions and audit history. Managed hosting simplifies deployment, patching, backups, monitoring and scaling. Store inspection photos/documents in Azure Blob Storage rather than database blobs.

2. DATA MODEL
claims — id (UUID, PK), claim_no (unique), serial (indexed), model, city, submitted_at, status (NEW, INSPECTION, APPROVED, REJECTED), decision_reason, created_by, updated_at.
claim_events — id, claim_id (FK), from_status, to_status, note, changed_by, created_at. Append-only history makes every stage change traceable.
users — id, name, email (unique), identity-provider subject/password hash, role, is_active, created_at.
claim_attachments — id, claim_id, blob_key, file_name, content_type, uploaded_by, created_at.
Add indexes on claim_no, serial, status and submitted_at. Update claim + event in one transaction. Constrain status values and unique claim numbers.

3. ACCESS & WORKFLOW
Authenticate staff through Microsoft Entra ID (or an OIDC provider). Enforce permissions in the API, not only in the browser.
Claims viewer: view/search claims, status and history.
Inspector: view claims, move NEW → INSPECTION, add inspection notes and attachments.
Claims approver: decide APPROVED or REJECTED after inspection and record a reason.
Administrator: manage users/roles and audit all claims.
The API validates each transition, records actor and timestamp, and rejects invalid or stale updates. Use HTTPS, least-privilege managed identities, secrets management, input validation, rate limits, audit logs, automated backups and tested restores.

REQUEST FLOW
Staff browser  →  HTTPS REST API (Azure App Service)  →  Azure Database for PostgreSQL
                                                     ↘  Azure Blob Storage (attachments)

Example endpoints:
GET /api/claims?status=NEW&search=MB12
PATCH /api/claims/{id}/status  (authorized transition + version/idempotency check)

ROLLOUT
Phase 1: authentication, claims list/detail, transition validation and event history.
Phase 2: attachments, notifications, reporting and operational dashboards.
