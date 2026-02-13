# Agent Ibrahim — Backend v2

A Node.js backend that connects to Supabase to manage real estate property listings.
This is the foundation for a social media automation tool for real estate agents.

## Folder Structure

```
backend/
├── .env                  # Secret keys (Supabase URL and anon key)
├── package.json          # Project dependencies
├── supabaseClient.js     # Creates the connection to Supabase
├── properties.js         # Service functions: insert and read properties
├── branches.js           # Service functions: insert and read branches
├── server.js             # Express API server
├── middleware/
│   └── auth.js           # JWT auth middleware
├── routes/
│   ├── properties.js     # Property API routes
│   └── branches.js       # Branch API routes
├── test.js               # Test script (6 tests for services)
├── test-auth.js          # Full auth flow test (signup, JWT, CRUD, RLS)
└── index.js              # Entry point (starts the API server)

supabase/
├── config.toml           # Supabase CLI settings
└── migrations/
    ├── 20260210130000_create_properties_table.sql
    ├── 20260210143000_create_branches_table.sql
    ├── 20260210150000_add_branch_id_to_properties.sql
    ├── 20260210160000_add_user_id_to_branches.sql
    ├── 20260210170000_secure_branches_rls.sql
    └── 20260210180000_secure_properties_rls.sql
```

## Prerequisites

- Node.js v24+ (https://nodejs.org)
- A Supabase account and project (https://supabase.com)
- Supabase CLI (runs via npx, no install needed)

## Setup

1. Install dependencies:
   ```
   npm install
   ```

2. Create a `.env` file in the `backend/` folder with your keys:
   ```
   SUPABASE_URL=https://your-project.supabase.co
   SUPABASE_ANON_KEY=your-anon-key-here
   ```

3. Link to your Supabase project:
   ```
   npx supabase login
   npx supabase link --project-ref your-project-ref --password your-db-password
   ```

4. Push database migrations:
   ```
   npx supabase db push
   ```

## How to Run

Start the API server:
```
cd backend
node index.js
```

The server runs at `http://localhost:3000`.

Run the service tests (without starting the server):
```
cd backend
node test.js
```

## API Routes

All routes return JSON in the format: `{ success, data, errors }`

### Properties

| Method | URL | Description |
|--------|-----|-------------|
| `GET` | `/api/properties` | Get all properties |
| `GET` | `/api/properties?branch_id=1` | Get properties for a specific branch |
| `POST` | `/api/properties` | Create a new property |

**POST /api/properties** example body:
```json
{
  "title": "Beautiful 3-Bedroom House in London",
  "price": 450000,
  "bedrooms": 3,
  "bathrooms": 2,
  "city": "London",
  "description": "A lovely family home.",
  "branch_id": 1
}
```

### Branches

| Method | URL | Description |
|--------|-----|-------------|
| `GET` | `/api/branches` | Get all branches |
| `POST` | `/api/branches` | Create a new branch |

**POST /api/branches** example body:
```json
{
  "name": "London Office",
  "city": "London"
}
```

## Database Tables

### properties

| Column      | Type         | Notes                              |
|-------------|--------------|------------------------------------|
| id          | BIGINT       | Auto-generated unique number       |
| title       | TEXT         | Property name                      |
| price       | INTEGER      | Price in whole numbers             |
| bedrooms    | INTEGER      | Number of bedrooms                 |
| bathrooms   | INTEGER      | Number of bathrooms                |
| city        | TEXT         | City where the property is located |
| description | TEXT         | Optional description               |
| branch_id   | BIGINT       | Optional link to a branch          |
| created_at  | TIMESTAMPTZ  | Auto-set when row is created       |

### branches

| Column     | Type         | Notes                              |
|------------|--------------|------------------------------------|
| id         | BIGINT       | Auto-generated unique number       |
| name       | TEXT         | Branch name (required)             |
| city       | TEXT         | City (required)                    |
| user_id    | UUID         | Owner (references auth.users)      |
| created_at | TIMESTAMPTZ  | Auto-set when row is created       |

## Service Functions

All functions return: `{ success, data, errors }`

### properties.js

- **insertProperty(supabase, property)** — Validates and saves a property to the database.
- **getAllProperties(supabase)** — Reads all properties from the database.
- **getPropertiesByBranch(supabase, branchId)** — Reads properties for a specific branch.

Validation rules for insertProperty:
- `title`: required, must be text
- `price`: required, must be a number greater than 0
- `bedrooms`: required, must be a number, 0 or more
- `bathrooms`: required, must be a number, 0 or more
- `city`: required, must be text
- `description`: optional
- `branch_id`: optional, must be a positive number if provided

### branches.js

- **createBranch(supabase, branch)** — Validates and saves a branch to the database.
- **getAllBranches(supabase)** — Reads all branches from the database.

Validation rules for createBranch:
- `name`: required, must be text
- `city`: required, must be text

## Authentication & Authorization

### How it works

All `/api` routes require a valid JWT (JSON Web Token). The flow is:

1. A user signs up or logs in via Supabase Auth
2. Supabase returns a JWT — a long encoded string that proves who the user is
3. The user sends this token with every API request in the `Authorization` header
4. The server reads the token, creates a Supabase client that "acts as" that user
5. Supabase RLS (Row Level Security) policies enforce data isolation at the database level

### Example request header

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

Requests without a valid token receive a `401` response:
```json
{ "success": false, "data": null, "errors": ["Missing or invalid Authorization header. Use: Bearer <token>"] }
```

### Data ownership model

Users own data through a chain:

```
User (auth.users)
  └── Branch (branches.user_id = auth.uid())
        └── Property (properties.branch_id → branches.id)
```

- Each **branch** has a `user_id` linking it to a Supabase auth user
- Each **property** belongs to a **branch** via `branch_id`
- A user can only access branches where `user_id` matches their own ID
- A user can only access properties whose branch belongs to them

### RLS policies

Both tables have Row Level Security enabled. The "Allow all access" policies have been replaced with strict per-user rules:

**branches** — 4 policies (SELECT, INSERT, UPDATE, DELETE):
- All check `user_id = auth.uid()`

**properties** — 4 policies (SELECT, INSERT, UPDATE, DELETE):
- All use an EXISTS subquery to verify the property's branch belongs to the authenticated user:
  ```sql
  EXISTS (
    SELECT 1 FROM branches
    WHERE branches.id = properties.branch_id
    AND branches.user_id = auth.uid()
  )
  ```

### Testing the auth flow

With the server running (`node index.js`), run the auth test in a separate terminal:

```
cd backend
node test-auth.js
```

This script signs up a test user, gets a JWT, creates a branch and property, and reads them back — verifying that RLS only returns the authenticated user's data. Requires "Confirm email" to be disabled in Supabase Auth settings.

## What's Next

Future steps may include:
- Frontend UI
- Social media account integration
- Automated posting and scheduling
