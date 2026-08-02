# Repository restructure plan

## Proposed structure

- /frontend/ — Vite client application (renamed from /swapspot/)
- /backend/ — Node.js API server and database assets (moved from /frontend/backend/)
- /proba/ — remove as a duplicate legacy copy

## Files and directories to move or rename

- Rename /swapspot/ -> /frontend/
- Move /frontend/backend/ -> /backend/
- Remove /proba/ entirely

## Files to remove or consolidate

- Remove duplicate legacy copy under /proba/
- Remove generated local artifacts such as .DS_Store files and build output directories if present after verification

## Path updates required

- Update root package scripts to target /frontend and /backend
- Update documentation to reflect the new layout
- Preserve existing frontend/backend imports and business logic
