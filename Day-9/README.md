# Day-9 – Networking & HTTP Debugging

## Context

This task investigates the request path between a browser frontend and a Library Lending API. The application supports member authentication, book availability, holds, and overdue reminders.

The investigation focuses on browser-to-server communication, HTTP responses, authentication, and a reproduced CORS failure.

## 1. Request Flow

```text
User clicks "Load Available Books"
              |
              v
       Browser Frontend
       localhost:5173
              |
              v
       DNS / Host Resolution
       localhost -> loopback
              |
              v
       TCP Connection
       localhost:5051
              |
              v
       HTTP Request
       OPTIONS preflight, then GET
              |
              v
       Express CORS Middleware
              |
              v
       JWT Authentication Middleware
              |
              v
       Library API Route
       GET /api/library/books
              |
              v
       HTTP 200 + JSON Response
              |
              v
       Browser Displays Available Books
```

## 2. Networking Concepts

### DNS

DNS translates domain names into IP addresses so clients can locate servers.

In this local test, both frontend and backend use `localhost`. The operating system resolves this hostname to a loopback address. Public DNS resolution is not required.

### TCP

TCP provides a reliable connection between client and server.

The browser connects to the backend on port `5051`. TCP establishes the connection before HTTP data is exchanged.

The local TCP listener was checked using:

```bash
nc -vz localhost 5051
```

### TLS

TLS encrypts communication and authenticates the server when HTTPS is used.

In a production HTTPS connection, TCP is established first, followed by a TLS handshake. HTTP data is then exchanged securely through the encrypted connection.

**Test limitation:** This investigation used `http://localhost`, not HTTPS. Therefore, no TLS handshake was performed or verified.

### HTTP

HTTP defines how clients and servers exchange requests and responses.

| Status | Meaning | Observed in |
|---|---|---|
| 200 | OK | Root endpoint, login, book retrieval |
| 201 | Created | Member registration |
| 204 | No Content | Successful CORS preflight |
| 401 | Unauthorized | Missing authentication token |

## 3. API Endpoints Tested

| Method | Endpoint | Purpose |
|---|---|---|
| GET | `/` | Check server availability |
| POST | `/api/auth/register` | Register a library member |
| POST | `/api/auth/login` | Authenticate and receive JWT |
| GET | `/api/library/books` | Retrieve available books |

### Authenticated request example

```bash
curl -i http://localhost:5051/api/library/books 
  -H "Origin: http://localhost:5173" 
  -H "Authorization: Bearer <JWT_TOKEN>"
```

The successful response returned three books:

- Atomic Habits — James Clear
- The Alchemist — Paulo Coelho
- 1984 — George Orwell

Without a valid token, the protected endpoint returned `401 Unauthorized`.

## 4. CORS Failure Investigation

### Environment

- Frontend origin: `http://localhost:5173`
- Backend origin: `http://localhost:5051`
- Protected endpoint: `GET /api/library/books`

These are different origins because their ports differ.

CORS (Cross-Origin Resource Sharing) is a browser security mechanism that controls whether a frontend origin can access responses from another origin.

### Failure reproduction

The original server did not configure CORS middleware.

A browser request using the `Authorization` header triggered an OPTIONS preflight request.

The failure was reproduced with:

```bash
curl -i -X OPTIONS http://localhost:5051/api/library/books 
  -H "Origin: http://localhost:5173" 
  -H "Access-Control-Request-Method: GET" 
  -H "Access-Control-Request-Headers: authorization"
```

Observed response:

```text
HTTP/1.1 401 Unauthorized

{"message":"Authentication token required"}
```

### Diagnosis

The preflight request reached JWT authentication middleware instead of being handled as a CORS request.

The API also did not provide the required CORS response headers.

The browser therefore could not complete the cross-origin request.

**Important:** curl does not enforce browser CORS restrictions. It displays server responses even when a browser would block access to them.

### Resolution

Installed the Express CORS middleware:

```bash
npm install cors
```

Configured it before the API routes in `src/server.js`:

```javascript
const cors = require("cors");

const allowedOrigin =
  process.env.FRONTEND_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: allowedOrigin,
    methods: ["GET", "POST", "PATCH", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);
```

Configured the frontend origin in the local environment:

```env
FRONTEND_ORIGIN=http://localhost:5173
```

The middleware handles preflight requests before they reach the protected API routes.

### Verification after the fix

The same OPTIONS request was repeated.

Observed response:

```text
HTTP/1.1 204 No Content
Access-Control-Allow-Origin: http://localhost:5173
Access-Control-Allow-Methods: GET,POST,PATCH,OPTIONS
Access-Control-Allow-Headers: Content-Type,Authorization
```

The authenticated cross-origin GET request then returned:

```text
HTTP/1.1 200 OK
Access-Control-Allow-Origin: http://localhost:5173
```

The authenticated request returned all three books successfully.

## 5. Browser Verification

A small frontend test page was created at:

`browser-test/index.html`

It performs the following steps:

1. Sends a login request to the Library API.
2. Receives a JWT.
3. Sends a GET request to `/api/library/books` with the bearer token.
4. Displays the returned book list.

The frontend was served locally using:

```bash
python3 -m http.server 5173
```

The browser test successfully displayed all three books.

Evidence:

![Browser book retrieval](evidence/browser-books-loaded.png)

## 6. Additional Observation

The demo API stores registered users in memory rather than a persistent database.

Restarting the server clears the in-memory users array. Consequently, the test member had to be registered again after the server restart.

This is a limitation of the demonstration application, not a CORS failure.

## 7. Conclusion

The investigation covered the request path from browser to Express server and demonstrated the difference between network connectivity, HTTP responses, authentication, and browser CORS enforcement.

The original failure was reproduced as an HTTP 401 response to the CORS preflight request. Configuring CORS middleware before the API routes resolved the issue.

The final browser test successfully retrieved and displayed the available books from the protected Library API endpoint.

