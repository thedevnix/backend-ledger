# Backend Ledger

An Express and MongoDB backend with user registration and login.

## Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and set `MONGO_URI` and a strong, private
   `JWT_SECRET`. Never commit `.env`.

3. Start the API:

   ```bash
   npm start
   ```

   The server listens on port 3000.

## Authentication API

### Register

`POST /api/auth/register`

Request body:

```json
{
  "name": "Example User",
  "email": "user@example.com",
  "password": "at-least-8-characters"
}
```

Creates an account when the email is not already registered. A successful
response returns HTTP 201 and the user's ID, name, and email.

### Log in

`POST /api/auth/login`

Request body:

```json
{
  "email": "user@example.com",
  "password": "at-least-8-characters"
}
```

A successful login returns HTTP 201, the user's ID, name, and email, plus a JWT
that expires after one day. The JWT is also set in an HTTP-only `token` cookie;
the cookie is `Secure` in production and uses `SameSite=Strict`.

## Implemented steps

1. Separated registration and login handlers into an authentication controller,
   leaving the routes to map URLs to handlers.
2. Added registration validation and duplicate-email handling.
3. Added JWT issuance after successful credential verification.
4. Added cookie parsing and an HTTP-only cookie for the login token.
