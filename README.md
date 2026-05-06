# Pipedrive Data Synchronization Assignment

## Overview

This project synchronizes person data with Pipedrive using dynamic field mappings.

The implementation:

- Reads person data from `inputData.json`
- Reads dynamic field mappings from `mappings.json`
- Maps input fields to Pipedrive fields dynamically
- Searches existing person in Pipedrive using the mapped `name` field
- Updates the existing person if found
- Creates a new person if no existing record is found
- Handles API errors and edge cases with robust error handling

---

# Project Structure

```text
src/
│
├── config/
│   └── env.ts
│
├── mappings/
│   ├── inputData.json
│   └── mappings.json
│
├── services/
│   └── pipedrive.service.ts
│
├── utils/
│   ├── getNestedValue.ts
│   └── buildPersonPayload.ts
│
├── types/
│   └── pipedrive.ts
│
└── index.ts
```

---

# Technologies Used

- TypeScript
- Node.js
- Axios
- dotenv

---

# Setup Instructions

## 1. Clone Repository

```bash
git clone https://github.com/devid-koch/pd-sync-assginment.git
```

```bash
cd pd-sync-assginment
```

---

## 2. Install Dependencies

Using npm:

```bash
npm install
```

Using pnpm:

```bash
pnpm install
```

---

## 3. Create Pipedrive Account

Create a free Pipedrive account.

Get your:

- API Token
- Company Domain

---

## 4. Configure Environment Variables

Create a `.env` file in the project root.

```env
PIPEDRIVE_API_KEY=your_api_key
PIPEDRIVE_COMPANY_DOMAIN=your_company_domain
```

Example:

```env
PIPEDRIVE_API_KEY=abcd12345
PIPEDRIVE_COMPANY_DOMAIN=cloudifybiz
```

Note:
Do not include:

- `https://`
- `.pipedrive.com`

Only provide the subdomain.

---

# Running the Project

Using npm:

```bash
npm start
```

Using pnpm:

```bash
pnpm start
```

---

# How the Synchronization Works

## Step 1: Build Dynamic Payload

The application dynamically maps fields from `inputData.json` to the Pipedrive payload using `mappings.json`.

Example mapping:

```json
{
  "pipedriveKey": "name",
  "inputKey": "fullName"
}
```

This maps:

```json
{
  "fullName": "Jason"
}
```

to:

```json
{
  "name": "Jason"
}
```

---

## Step 2: Search Existing Person

The system searches for an existing Pipedrive person using the field mapped to `name`.

If a matching person exists:

- Person is updated

If no matching person exists:

- New person is created

---

# API Endpoints Used

## Search Person

```http
GET /persons/search
```

---

## Create Person

```http
POST /persons
```

---

## Update Person

```http
PUT /persons/{id}
```

---

# Error Handling

Robust error handling has been implemented to handle API failures and edge cases.

The implementation avoids generic catch blocks and handles different failure scenarios separately.

---

# Edge Cases Handled

## 1. Missing Name Mapping

### Problem

If no mapping exists for the required Pipedrive `name` field, the application cannot search existing persons.

### Handling

The application validates the mappings before processing.

Example:

```ts
if (!nameMapping) {
  throw new Error('Required mapping for "name" not found');
}
```

---

## 2. Missing Nested Input Values

### Problem

Mappings may reference nested fields that do not exist.

Example:

```json
"user.profile.name"
```

If intermediate objects are missing, it could cause runtime crashes.

### Handling

A safe utility function using optional chaining is used.

Example:

```ts
const getNestedValue = (obj, path) => {
  return path.split(".").reduce((acc, key) => acc?.[key], obj);
};
```

This prevents application crashes.

---

## 3. Empty or Undefined Values

### Problem

Some fields may contain `null` or `undefined` values.

Sending invalid fields to Pipedrive may cause API validation issues.

### Handling

The payload builder skips invalid values.

Example:

```ts
if (value !== undefined && value !== null) {
  payload[mapping.pipedriveKey] = value;
}
```

---

## 4. API Errors and Network Failures

### Handled Cases

- Invalid API credentials
- Network connection failures
- Request timeouts
- Pipedrive server errors
- Rate limit errors
- Bad request validation errors

### Handling

Axios-specific error handling is implemented with meaningful logs and error messages.

---

# Best Practices Implemented

- Separation of concerns
- Reusable utility functions
- Dynamic field mapping
