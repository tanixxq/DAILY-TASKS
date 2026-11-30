# Recipe Planner API — Docker Compose

A recipe planning backend for storing recipes, ingredient substitutions, and grocery lists using Node.js, Express, and PostgreSQL.

## Architecture

The application runs as two Docker Compose services:

- **api:** Node.js and Express REST API, exposed on port 5050.
- **db:** PostgreSQL 16 database, accessible internally through the Compose network.

The API connects to PostgreSQL using hostname `db` and port `5432`.

## Prerequisites

- Docker Desktop
- Docker Compose

## Setup

1. Enter the Day-6 directory.
2. Copy `.env.example` to `.env`.
3. Update the local database credentials if required.
4. Build and start the services:

   `docker compose up --build -d`

5. Check service status:

   `docker compose ps`

6. View logs:

   `docker compose logs -f`

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/health` | Checks API and database connectivity |
| GET | `/api/recipes` | Lists recipes, ingredients, and substitutions |
| GET | `/api/grocery-list` | Retrieves grocery items |
| POST | `/api/grocery-list` | Adds an item to the grocery list |

Example POST body:

    {
      "name": "Parmesan",
      "quantity": "100 g"
    }

## Docker Design Decisions

- **Environment variables:** Database credentials and connection settings are kept outside application source code.
- **Named volume:** `recipe_db_data` stores PostgreSQL data independently of container lifecycles.
- **Health check:** PostgreSQL uses `pg_isready` to report when it can accept connections.
- **Dependency readiness:** The API uses `depends_on` with `condition: service_healthy`.
- **Initialization:** `schema.sql` creates tables and inserts sample data when PostgreSQL initializes a fresh data directory.
- **Networking:** The database is accessible through the internal Compose network and is not exposed on a host port.
- **Docker build:** `.dockerignore` excludes local dependencies, environment files, and Git metadata.

## Persistence Verification

1. Added a grocery item using the POST endpoint.
2. Ran `docker compose down`.
3. Started the services again using `docker compose up -d`.
4. Queried the grocery list and confirmed that the added item remained.

The named volume preserves database records when containers are removed and recreated.

**Important:** `docker compose down` preserves the named volume. Running `docker compose down -v` removes it and deletes the stored database data.

## Environment and Security

- `.env` contains local credentials and is excluded from version control.
- `.env.example` documents required configuration using placeholder values.
- Never commit actual database credentials to Git.
