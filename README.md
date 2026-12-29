# College Notes Management System

A full-stack web application for managing college study notes. The project uses React and Vite for the frontend, Express for the backend API, and MySQL for data storage.

## Main features

- User registration with a required profile picture.
- Login with bcrypt password verification and JWT authentication.
- Authenticated user profile endpoint.
- Notes create, list, update, and delete operations.
- PDF uploads for notes.
- Note ownership checks: users can manage their own notes, while administrators can manage notes across users.
- Profile pictures are served from the public uploads directory. Note files are served through JWT-protected middleware.
- Responsive homepage layout.
- Authentication responses include no-cache headers to prevent sensitive responses from being stored by caches.
- API responses include security headers to reduce MIME-sniffing, clickjacking, referrer information, DNS-prefetching, unsafe download-opening risks, and unnecessary browser permissions. A restrictive Content Security Policy also blocks content loading, framing, form submissions, and embedded objects in API responses.
- Express framework identification is disabled so responses do not disclose the server framework through the default `X-Powered-By` header.

## Technology

| Layer | Technology |
| --- | --- |
| Frontend | React, Vite |
| Backend | Node.js, Express |
| Database | MySQL using mysql2 |
| Authentication | bcrypt, JSON Web Tokens |
| File uploads | Multer |

## Repository structure

```text
College-Notes-Management-System/
├── backend/
│   ├── server.js
│   ├── src/
│   │   ├── config/
│   │   ├── middleware/
│   │   └── routes/
│   └── uploads/
│       ├── profiles/
│       └── notes/
└── frontend/
    └── src/
        ├── pages/
        ├── App.jsx
        └── main.jsx
```

## Requirements

Install the following before running the project:

- Node.js and npm
- MySQL Server
- Git

## Backend setup

Open a terminal in the `backend` directory:

```bash
cd backend
npm install
```

Create a local `.env` file in the backend directory. Do not commit this file or share its secret values.

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_username
DB_PASSWORD=your_mysql_password
DB_NAME=college_notes_db
DB_PORT=3306
JWT_SECRET=replace_with_a_long_random_secret
# Optional comma-separated browser origins allowed to call the API:
CORS_ORIGINS=http://localhost:5173
```

If `CORS_ORIGINS` is omitted or empty, the backend allows the local Vite development origin `http://localhost:5173`. For a deployed frontend, set `CORS_ORIGINS` to its exact origin (or a comma-separated list of trusted origins), without trailing paths. Requests without an Origin header, such as local command-line API requests, remain allowed.

Create the MySQL database named in `DB_NAME` and configure its tables according to the database schema used by this project. The application expects the `users` and `notes` tables and their fields referenced in the backend route queries.

Start the backend development server:

```bash
npm run dev
```

The API listens on port 5000 by default. The root endpoint can be opened at:

```text
http://localhost:5000/
```

## Frontend setup

Open a second terminal in the `frontend` directory:

```bash
cd frontend
npm install
npm run dev
```

Vite normally serves the frontend at:

```text
http://localhost:5173/
```

The frontend reads its backend base URL from the `VITE_API_BASE_URL` environment variable. A local example is provided in `frontend/.env.example`.

To configure a different API host for local development:

1. Create a file named `.env` inside the `frontend` directory.
2. Add `VITE_API_BASE_URL=http://localhost:5000`, replacing the URL if your backend uses another host or port.
3. Restart the Vite development server after changing the environment file.

Vite exposes variables prefixed with `VITE_` to browser code. Use this variable only for a public API URL; never put passwords, database credentials, or private API secrets in frontend environment variables.

## API routes

All routes below are mounted under the prefixes shown.

### Authentication — `/api/auth`

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| POST | `/register` | Register a user with multipart form data and a profile picture | No |
| POST | `/login` | Verify credentials and return a JWT and user details | No |
| GET | `/profile` | Retrieve the authenticated user's profile | Bearer token |

Registration expects the fields `name`, `email`, `password`, and the `profile_picture` file field.

### Notes — `/api/notes`

| Method | Path | Purpose | Authentication |
| --- | --- | --- | --- |
| POST | `/` | Create a note and upload its PDF | Bearer token |
| GET | `/` | List notes | Bearer token |
| PUT | `/:id` | Update a note; a replacement PDF is optional | Bearer token |
| DELETE | `/:id` | Delete a note | Bearer token |

For protected routes, send the token in the request header:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

The create-note request uses multipart form data with `title`, optional `description`, and the `note_file` PDF field.

## File access

- Profile images are served under `/uploads/profiles/`.
- Note documents are served under `/uploads/notes/` and the server applies JWT authentication to this path. All protected note-file requests receive no-store cache headers before authentication, including rejected requests, to reduce the risk of private PDFs or authorization responses being retained by browser or intermediary caches.

Uploaded files are stored in the backend uploads directory. Keep user-uploaded files and environment secrets out of source control.

## Testing and production build

Run the backend test suite from the repository root:

```bash
npm.cmd --prefix backend test
```

The backend uses Node.js's built-in test runner. The automated tests cover:

- Registration and login input validation, including email normalization and password boundaries.
- Required database environment configuration and database health-check success, failure, and asynchronous callback cases.
- JWT bearer-header parsing, token expiry, not-before enforcement, allowed signing algorithms, and user-claim validation.
- Request logging and removal of query-string secrets from logged paths.
- No-store middleware headers to prevent authentication responses from being cached.
- Browser security response headers for MIME-sniffing, clickjacking, referrer-policy protection, DNS-prefetch control, and safer download handling, plus restrictions on unused camera, microphone, and geolocation permissions.
- Standard not-found and error-handler responses, including safe status-code handling and generic messages for malformed JSON request bodies.
- Upload field, file-size, MIME type, and filename-extension validation, plus multipart field-count, part-count, field-name, and text-field-size limits. Oversized uploaded files and text fields receive HTTP 413 responses.
- Note title, description, and note ID validation.
- CORS origin allowlist parsing and browser-origin decisions.

The tests do not require a live MySQL connection. Use Postman separately to exercise the API routes and database integration.

Build the frontend for production:

```bash
npm.cmd --prefix frontend run build
```

## Security and configuration notes

- Use a unique, strong `JWT_SECRET` in each environment.
- Keep `.env` files and real credentials private.
- Use test accounts and non-sensitive sample documents when demonstrating the application.
- Set `CORS_ORIGINS` to the exact trusted frontend origins before deploying publicly.
- Authentication routes (`/api/auth`) and protected note-file requests use `Cache-Control: no-store, no-cache, must-revalidate, private`, `Pragma: no-cache`, and `Expires: 0` headers to prevent sensitive responses and private PDFs from being stored by caches.
- All API and static-file responses receive `X-Content-Type-Options: nosniff` to prevent MIME sniffing, `X-Frame-Options: DENY` to prevent framing, `Referrer-Policy: strict-origin-when-cross-origin` to limit referrer details, `X-Permitted-Cross-Domain-Policies: none`, `X-DNS-Prefetch-Control: off`, and `X-Download-Options: noopen` headers.
- Confirm your MySQL schema and local environment values before starting the application.

## Development workflow

The frontend and backend run in separate terminal windows during local development. Make changes on a feature or improvement branch, test them, and commit each independently useful change.
