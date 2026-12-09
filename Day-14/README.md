# Day-14 – Safe File Upload & Storage

## Context

The inventory manager accepts supplier invoices associated with inventory replenishment. These invoices may be PDF, PNG or JPEG files and are stored privately for authorized inventory managers.

## Assumptions

- Maximum upload size is 5 MB.
- Only PDF, PNG and JPEG files are accepted.
- Only authenticated inventory managers can upload or download invoices.
- Uploaded files are stored outside the public web directory.
- Server-generated UUIDs are used as filenames; original filenames are never used as storage paths.
- Invoice metadata is stored in memory for this demonstration. A production system should use a database and persistent object storage.
- Authentication uses a server-side demo token. Production should use verified sessions or JWTs with role-based access control.

## Upload flow

```mermaid
flowchart TD
    A[Inventory manager submits supplier invoice] --> B{Authenticated?}
    B -- No --> C[Return 401 Unauthorized]
    B -- Yes --> D{Allowed type and size?}
    D -- No --> E[Reject upload]
    D -- Yes --> F[Generate random UUID filename]
    F --> G[Store outside public directory]
    G --> H{File signature valid?}
    H -- No --> I[Delete uploaded file and return 400]
    H -- Yes --> J[Save invoice metadata]
    J --> K[Return invoice ID]
    K --> L[Manager requests invoice]
    L --> M{Authenticated and invoice exists?}
    M -- No --> N[Return 401 or 404]
    M -- Yes --> O[Send invoice securely]