# File Uploads

## Current Status
- **Abstractions Only**: S3 Provider interface created (`src/modules/files/infrastructure/storage.ts`).
- **Implemented through Local Adapter**: InMemoryStorageProvider.
- **Deferred**: Real AWS S3 / MinIO wiring. Malware scanning.
