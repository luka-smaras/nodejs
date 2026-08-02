# SwapSpot

SwapSpot is a React + Vite frontend with a Node.js backend for listings, favorites, messages, and user profiles.

## Project structure

- src/ — frontend application source, including pages, components, styles, and shared utilities.
- public/ — static assets served directly by Vite, such as icons and the app favicon.
- ../backend/ — API server, database access, migrations, and route handlers.
- ../backend/storage/ — persistent backend storage for uploaded files and related media.
- ../backend/storage/uploads/ — uploaded images and profile pictures served from the API.

## Development

- Start the frontend: npm run dev
- Start the backend: cd ../backend && npm run dev
- Build the frontend: npm run build
