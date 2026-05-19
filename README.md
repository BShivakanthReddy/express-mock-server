# Express Mock Server (Node.js 22)

A comprehensive mock server built with Express and Node.js 22 for testing other applications. Features authentication, webhooks, error simulation, and extensive API endpoints.

## 🚀 Quick Start

### Prerequisites
- Node.js 22 or higher
- npm 10 or higher

### Installation

```bash
# Clone or download the project
cd express-mock-server

# Install dependencies
npm install

# Copy environment file
cp env.example .env

# Start the development server
npm run dev
```

The server will start on `http://localhost:3000`

## 🔧 Configuration

### Environment Variables

Copy `env.example` to `.env` and customize:

```bash
NODE_ENV=development
PORT=3000
JWT_SECRET=your_secret_here
ACCESS_TOKEN_EXPIRY=15m
REFRESH_TOKEN_EXPIRY=7d
```

## 🔐 Authentication

### Test Users

```json
{
  "admin": { "email": "admin@test.com", "password": "admin123", "role": "admin" },
  "user": { "email": "user@test.com", "password": "user123", "role": "user" },
  "test": { "email": "test@example.com", "password": "test123", "role": "user" }
}
```

### Authentication Flow

1. **Login**
```bash
curl -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}'
```

2. **Use Access Token**
```bash
curl -X GET http://localhost:3000/api/v1/auth/profile \
  -H "Authorization: Bearer <access_token>"
```

3. **Refresh Token**
```bash
curl -X POST http://localhost:3000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d '{"refreshToken":"<refresh_token>"}'
```

## 📚 API Endpoints

### Authentication (`/api/v1/auth`)
- `POST /login` - Login with email/password
- `POST /refresh` - Refresh access token
- `POST /logout` - Logout and revoke tokens
- `GET /validate` - Validate access token
- `GET /profile` - Get user profile (protected)
- `GET /test-scenarios` - View auth testing scenarios

### Users (`/api/v1/users`)
- `GET /` - Get all users (paginated with enhanced fields)
- `GET /?totalItems=50` - Get users with custom dataset size
- `GET /:id` - Get user by ID
- `GET /search?q=query` - Search users
- `GET /stats` - Get user statistics
- `POST /` - Create user (protected)
- `PUT /:id` - Update user (protected)
- `DELETE /:id` - Delete user (protected)
- `POST /bulk` - Bulk create users (admin only)
- `POST /reset` - Reset users data (admin only)

### Webhooks (`/api/v1/webhooks`)
- `POST /receive` - Receive webhook events
- `GET /events` - View webhook events (protected)
- `DELETE /events` - Clear webhook events (protected)
- `GET /stats` - Webhook statistics (protected)
- `POST /send` - Simulate sending webhook (protected)
- `ALL /test` - Test webhook with custom response

### Products (`/api/v1/products`) - Comprehensive Pagination Examples
- `GET /` - Standard page-based pagination with sorting and filtering
- `GET /?totalItems=200` - Custom dataset with page-based pagination
- `GET /cursor` - Cursor-based pagination (efficient for large datasets)
- `GET /offset` - Offset-based pagination
- `GET /multi-sort` - Multi-field sorting
- `GET /cached` - Cached pagination (5 minute TTL)
- `GET /categories` - Get product categories
- `GET /performance` - Performance testing
- `GET /:id` - Get single product

### Async Operations (`/api/v1/async`) - Comprehensive Asynchronous APIs
- `POST /jobs` - Create async job
- `GET /jobs` - List all jobs (paginated)
- `GET /jobs/stats` - Get job statistics
- `GET /jobs/:id` - Get job status
- `DELETE /jobs/:id` - Cancel job
- `POST /jobs/:id/retry` - Retry failed job
- `POST /files/upload` - Simulate file upload
- `POST /files/process` - Simulate file processing
- `POST /export` - Start data export
- `GET /exports/:jobId/download` - Download export file
- `POST /import` - Start data import
- `GET /imports/:jobId/download` - Download import results (echoes original request + results)
- `GET /events/stream` - Server-sent events stream
- `POST /events/trigger` - Trigger custom event
- `GET /events/history` - Get event history
- `GET /events/clients` - Get connected clients stats
- `POST /batch/jobs` - Create batch jobs
- `GET /batch/:batchId` - Get batch status
- `GET /poll/:id` - Poll job status
- `POST /poll/subscribe` - Subscribe to polling
- `POST /callback/register` - Register callback
- `POST /callback/trigger` - Trigger callback
- `GET /callback/history` - Get callback history

### Utilities
- `GET /api/v1/scenarios` - View all error scenarios
- `ALL /api/v1/echo` - Echo request details
- `ALL /api/v1/echo/protected` - Protected echo (requires auth)
- `POST /api/v1/echo/batch` - Batch create echo (no limit)

### Multipart/form-data Upload Endpoints

The mock server supports the following multipart/form-data endpoints under `/api/v1/form-data`:

### 1. Fields Only
- **Endpoint:** `POST /api/v1/form-data/upload-fields`
- **Description:** Accepts only text fields (no files).
- **Sample curl:**
  ```sh
  curl -X POST http://localhost:3000/api/v1/form-data/upload-fields \
    -F "username=testuser" -F "email=test@example.com"
  ```
- **Sample JS:**
  ```js
  const fd = new FormData();
  fd.append('username', 'testuser');
  fd.append('email', 'test@example.com');
  fetch('/api/v1/form-data/upload-fields', { method: 'POST', body: fd });
  ```

### 2. Single File + Fields
- **Endpoint:** `POST /api/v1/form-data/upload-single`
- **Description:** Accepts a single file (field: `file`) and optional fields.
- **Sample curl:**
  ```sh
  curl -X POST http://localhost:3000/api/v1/form-data/upload-single \
    -F "file=@/path/to/file.txt" -F "username=testuser"
  ```
- **Sample JS:**
  ```js
  const fd = new FormData();
  fd.append('file', fileInput.files[0]);
  fd.append('username', 'testuser');
  fetch('/api/v1/form-data/upload-single', { method: 'POST', body: fd });
  ```

### 3. Multiple Files + Fields
- **Endpoint:** `POST /api/v1/form-data/upload-multiple`
- **Description:** Accepts multiple files (field: `files`) and optional fields.
- **Sample curl:**
  ```sh
  curl -X POST http://localhost:3000/api/v1/form-data/upload-multiple \
    -F "files=@/path/to/file1.txt" -F "files=@/path/to/file2.jpg" -F "username=testuser"
  ```
- **Sample JS:**
  ```js
  const fd = new FormData();
  for (let file of fileInput.files) fd.append('files', file);
  fd.append('username', 'testuser');
  fetch('/api/v1/form-data/upload-multiple', { method: 'POST', body: fd });
  ```

### 4. Mixed Named Files + Fields
- **Endpoint:** `POST /api/v1/form-data/upload-mixed`
- **Description:** Accepts mixed named files (fields: `avatar`, `resume`, `gallery[]`) and text fields.
- **Sample curl:**
  ```sh
  curl -X POST http://localhost:3000/api/v1/form-data/upload-mixed \
    -F "avatar=@/path/to/avatar.png" -F "resume=@/path/to/resume.pdf" -F "gallery=@/path/to/img1.jpg" -F "gallery=@/path/to/img2.jpg" -F "username=testuser"
  ```
- **Sample JS:**
  ```js
  const fd = new FormData();
  fd.append('avatar', avatarFile);
  fd.append('resume', resumeFile);
  for (let file of galleryFiles) fd.append('gallery', file);
  fd.append('username', 'testuser');
  fetch('/api/v1/form-data/upload-mixed', { method: 'POST', body: fd });
  ```

### Response Behavior
- **Default:** Echoes back all received fields and files (with metadata).
- **Sample Mode:** Add `?sample=true` to any endpoint to get a sample resource response instead of echo.

### Use Cases
- Test file uploads, field parsing, and mixed payloads.
- Debug client-side formData code.
- Simulate real-world API file/field handling.

> **Note:** The `/api/v1/blob` endpoints are for raw binary/blob uploads and downloads only. Use `/api/v1/form-data` for all multipart/form-data scenarios.

## 🎭 Testing Scenarios

### Error Simulation

Add `?scenario=<scenario>` to any endpoint:

```bash
# Simulate server error
curl http://localhost:3000/api/v1/users?scenario=server_error

# Simulate token expiry
curl -H "Authorization: Bearer token" \
  http://localhost:3000/api/v1/users?scenario=token_expired

# Simulate validation error
curl -X POST http://localhost:3000/api/v1/auth/login?scenario=validation_error
```

### Batch Echo Testing

Test batch operations with unlimited items:

```bash
# Batch create with array payload
curl -X POST http://localhost:3000/api/v1/echo/batch \
  -H "Content-Type: application/json" \
  -d '[
    {"name": "Item 1", "value": 100},
    {"name": "Item 2", "value": 200},
    {"name": "Item 3", "value": 300}
  ]'

# Large batch (no limit)
curl -X POST http://localhost:3000/api/v1/echo/batch \
  -H "Content-Type: application/json" \
  -d '[
    {"id": 1, "data": "test1"},
    {"id": 2, "data": "test2"},
    {"id": 3, "data": "test3"},
    {"id": 4, "data": "test4"},
    {"id": 5, "data": "test5"}
  ]'

# Test with error scenario
curl -X POST "http://localhost:3000/api/v1/echo/batch?scenario=server_error" \
  -H "Content-Type: application/json" \
  -d '[{"test": "data"}]'
```

**Response Format:**
```json
{
  "success": true,
  "message": "Successfully processed 3 items",
  "data": [
    {
      "id": "batch_1640995200000_0",
      "originalData": {"name": "Item 1", "value": 100},
      "index": 0,
      "processedAt": "2024-01-01T10:00:00Z",
      "status": "created"
    },
    {
      "id": "batch_1640995200000_1", 
      "originalData": {"name": "Item 2", "value": 200},
      "index": 1,
      "processedAt": "2024-01-01T10:00:00Z",
      "status": "created"
    },
    {
      "id": "batch_1640995200000_2",
      "originalData": {"name": "Item 3", "value": 300},
      "index": 2,
      "processedAt": "2024-01-01T10:00:00Z",
      "status": "created"
    }
  ],
  "summary": {
    "totalItems": 3,
    "processedAt": "2024-01-01T10:00:00Z",
    "batchId": "batch_1640995200000"
  }
}
```

### Blob Storage Testing

Test file upload, download, and storage operations:

```bash
# List all available blobs (samples and uploaded)
curl http://localhost:3000/api/v1/blob

# Download sample blobs (available immediately)
curl http://localhost:3000/api/v1/blob/sample-text
curl http://localhost:3000/api/v1/blob/sample-json
curl http://localhost:3000/api/v1/blob/sample-csv
curl http://localhost:3000/api/v1/blob/sample-xml
curl http://localhost:3000/api/v1/blob/sample-pdf
curl http://localhost:3000/api/v1/blob/sample-image

# Upload a text file
curl -X POST http://localhost:3000/api/v1/blob \
  -H "Content-Type: text/plain" \
  --data-binary "This is a test text file content"

# Upload a JSON file
curl -X POST http://localhost:3000/api/v1/blob \
  -H "Content-Type: application/json" \
  --data-binary '{"name": "test", "value": 123}'

# Upload a binary file (example with base64 data)
echo "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/w8AAn8B9p6Q1wAAAABJRU5ErkJggg==" | base64 -d | \
curl -X POST http://localhost:3000/api/v1/blob \
  -H "Content-Type: image/png" \
  --data-binary @-

# Download uploaded blob (use the ID from POST response)
curl http://localhost:3000/api/v1/blob/<uploaded-id> -o downloaded-file.bin
```

**Sample Blobs Available:**
- `sample-text` - Multi-line text file with special characters and Unicode
- `sample-json` - Comprehensive JSON file with nested data structures
- `sample-csv` - Employee data in CSV format
- `sample-xml` - Company structure in XML format
- `sample-pdf` - Minimal PDF file with text content
- `sample-image` - 10x10 PNG image file

**Upload Response Format:**
```json
{
  "success": true,
  "message": "Blob uploaded successfully",
  "data": {
    "id": "550e8400-e29b-41d4-a716-446655440000",
    "size": 1024,
    "contentType": "text/plain",
    "uploadedAt": "2024-01-01T10:00:00Z",
    "downloadUrl": "/api/v1/blob/550e8400-e29b-41d4-a716-446655440000"
  }
}
```

**List Blobs Response Format:**
```json
{
  "success": true,
  "data": {
    "samples": [
      {
        "id": "sample-text",
        "filename": "sample-text.txt",
        "contentType": "text/plain",
        "type": "sample",
        "size": 89
      }
    ],
    "uploaded": [
      {
        "id": "550e8400-e29b-41d4-a716-446655440000",
        "filename": "550e8400-e29b-41d4-a716-446655440000",
        "contentType": "application/octet-stream",
        "type": "uploaded",
        "size": 1024
      }
    ],
    "total": 4
  }
}
```

> **Note:** Uploaded blobs are automatically cleaned up when the server restarts. Sample blobs are always available.

### Available Scenarios
- `success` (default)
- `server_error` (500)
- `not_found` (404)
- `unauthorized` (401)
- `forbidden` (403)
- `validation_error` (422)
- `rate_limit` (429)
- `timeout` (408)
- `token_expired` (401)
- `invalid_token` (401)

### Response Delays

Add `?delay=<milliseconds>` to simulate network latency:

```bash
curl http://localhost:3000/api/v1/users?delay=2000
```

## 🪝 Webhook Testing

### Receive Webhooks

```bash
# Send webhook data
curl -X POST http://localhost:3000/api/v1/webhooks/receive \
  -H "Content-Type: application/json" \
  -d '{"event":"user.created","data":{"id":123}}'

# With error scenario
curl -X POST http://localhost:3000/api/v1/webhooks/receive?scenario=timeout \
  -H "Content-Type: application/json" \
  -d '{"event":"test","data":{}}'
```

### View Webhook Events

```bash
# Login first to get token
TOKEN=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}' | \
  jq -r '.tokens.accessToken')

# View events
curl -H "Authorization: Bearer $TOKEN" \
  http://localhost:3000/api/v1/webhooks/events
```

## 📄 Advanced Pagination

This mock server provides comprehensive pagination support with multiple pagination types, perfect for testing different pagination strategies in your applications.

### Page-Based Pagination (Default)

Standard pagination with page numbers:

```bash
# Basic pagination
curl http://localhost:3000/api/v1/users?page=1&limit=10

# With sorting and search
curl http://localhost:3000/api/v1/products?page=2&limit=5&sortBy=price&sortOrder=desc&search=phone

# With filtering
curl "http://localhost:3000/api/v1/products?page=1&limit=10&category=Electronics&inStock=true&minPrice=100&maxPrice=500"
```

**Response Format:**
```json
{
  "data": [...],
  "pagination": {
    "currentPage": 1,
    "totalPages": 10,
    "pageSize": 10,
    "totalItems": 100,
    "itemsSentSoFar": 10,
    "itemsLeft": 90,
    "hasNextPage": true,
    "hasPreviousPage": false,
    "nextPage": 2,
    "previousPage": null
  },
  "links": {
    "first": "http://localhost:3000/api/v1/products?page=1&limit=10",
    "prev": null,
    "next": "http://localhost:3000/api/v1/products?page=2&limit=10",
    "last": "http://localhost:3000/api/v1/products?page=10&limit=10"
  },
  "performance": {
    "queryTime": "12.34ms",
    "nodeVersion": "v22.x.x",
    "paginationType": "page"
  }
}
```

### Cursor-Based Pagination

Efficient for large datasets, provides consistent results:

```bash
# First page
curl http://localhost:3000/api/v1/products/cursor?limit=10

# Next page using cursor from previous response
curl http://localhost:3000/api/v1/products/cursor?cursor=25&limit=10&sortField=id

# With search
curl http://localhost:3000/api/v1/products/cursor?cursor=15&limit=5&search=laptop
```

**Response Format:**
```json
{
  "data": [...],
  "pagination": {
    "cursor": "25",
    "nextCursor": "35",
    "hasMore": true,
    "pageSize": 10,
    "sortField": "id",
    "totalItems": 100,
    "itemsSentSoFar": 35,
    "itemsLeft": 65,
    "type": "cursor"
  },
  "performance": {
    "queryTime": "8.23ms",
    "nodeVersion": "v22.x.x",
    "paginationType": "cursor"
  }
}
```

### Offset-Based Pagination

SQL-style pagination with offset:

```bash
# Skip first 20 items, get next 10
curl http://localhost:3000/api/v1/products/offset?offset=20&limit=10

# With search
curl http://localhost:3000/api/v1/products/offset?offset=0&limit=15&search=phone
```

**Response Format:**
```json
{
  "data": [...],
  "pagination": {
    "offset": 20,
    "limit": 10,
    "totalItems": 100,
    "itemsSentSoFar": 30,
    "itemsLeft": 70,
    "hasMore": true,
    "nextOffset": 30,
    "type": "offset"
  },
  "performance": {
    "queryTime": "5.67ms",
    "nodeVersion": "v22.x.x",
    "paginationType": "offset"
  }
}
```

### Multi-Field Sorting

Sort by multiple fields with different orders:

```bash
# Sort by price (desc) then rating (desc)
curl -G http://localhost:3000/api/v1/products/multi-sort \
  --data-urlencode 'sortFields=[{"field":"price","order":"desc"},{"field":"rating","order":"desc"}]' \
  -d 'page=1&limit=10'

# Sort by category (asc) then name (asc)
curl -G http://localhost:3000/api/v1/products/multi-sort \
  --data-urlencode 'sortFields=[{"field":"category","order":"asc"},{"field":"name","order":"asc"}]'
```

### Cached Pagination

Improved performance with caching:

```bash
# Cache results for 5 minutes (default)
curl http://localhost:3000/api/v1/products/cached?page=1&limit=10

# Custom cache TTL (10 minutes)
curl http://localhost:3000/api/v1/products/cached?page=1&limit=10&ttl=600000
```

**Response includes cache status:**
```json
{
  "data": [...],
  "fromCache": true,
  "performance": {
    "queryTime": "0.45ms",
    "cached": true
  }
}
```

### Dynamic Dataset Sizing

Control the total number of items dynamically for comprehensive pagination testing:

```bash
# Test with small dataset (5 total items)
curl http://localhost:3000/api/v1/users?totalItems=5&limit=2&page=1

# Test with large dataset (5000 total items)  
curl http://localhost:3000/api/v1/products?totalItems=5000&limit=50&page=10

# Test edge case - single item dataset
curl http://localhost:3000/api/v1/users?totalItems=1&limit=10&page=1

# Custom dataset with pagination
curl http://localhost:3000/api/v1/products?totalItems=250&limit=25&page=5&sortBy=price&sortOrder=desc
```

**Response shows dynamic dataset info:**
```json
{
  "data": [...25 items...],
  "pagination": {
    "currentPage": 5,
    "totalPages": 10,
    "pageSize": 25,
    "totalItems": 250,
    "itemsSentSoFar": 125,
    "itemsLeft": 125,
    "hasNextPage": true,
    "hasPreviousPage": true
  },
  "links": {
    "first": "http://localhost:3000/api/v1/products?totalItems=250&limit=25&page=1&sortBy=price&sortOrder=desc",
    "prev": "http://localhost:3000/api/v1/products?totalItems=250&limit=25&page=4&sortBy=price&sortOrder=desc",
    "next": "http://localhost:3000/api/v1/products?totalItems=250&limit=25&page=6&sortBy=price&sortOrder=desc",
    "last": "http://localhost:3000/api/v1/products?totalItems=250&limit=25&page=10&sortBy=price&sortOrder=desc"
  },
  "performance": {
    "queryTime": "15.42ms",
    "dynamicDataset": true,
    "filteredItems": 250,
    "totalItems": 250
  }
}
```

**Benefits:**
- Test pagination with exact item counts you need
- Validate edge cases (empty results, single pages, large datasets)
- Performance testing with different dataset sizes
- Consistent URLs preserve `totalItems` parameter across pagination links
- Range limited between 1-10,000 items for performance

### Pagination Parameters

| Parameter | Description | Default | Max | Used In |
|-----------|-------------|---------|-----|---------|
| `page` | Page number (1-based) | 1 | N/A | Page-based |
| `limit` | Items per page | 10 | 100 | All types |
| `offset` | Number of items to skip | 0 | N/A | Offset-based |
| `cursor` | Cursor for next page | null | N/A | Cursor-based |
| `sortBy` | Field to sort by | 'id' | N/A | Page-based |
| `sortOrder` | Sort direction | 'asc' | N/A | Page-based |
| `sortField` | Field for cursor sorting | 'id' | N/A | Cursor-based |
| `sortFields` | JSON array for multi-sort | [] | N/A | Multi-sort |
| `paginationType` | Pagination type | 'page' | N/A | Users endpoint |
| `useCache` | Enable caching | false | N/A | Users endpoint |
| `ttl` | Cache duration (ms) | 300000 | N/A | Cached endpoints |
| **`totalItems`** | **Dynamic dataset size** | **Static** | **10000** | **All endpoints** |

### New Response Fields

All pagination responses now include these additional fields:

| Field | Description | Example |
|-------|-------------|---------|
| `itemsSentSoFar` | Cumulative items delivered up to current page | 25 |
| `itemsLeft` | Remaining items not yet delivered | 75 |
| `performance.dynamicDataset` | Whether using custom totalItems | true |

### Performance Testing

Test different pagination performance:

```bash
# Test cursor-based pagination performance
curl http://localhost:3000/api/v1/products/performance?type=cursor&iterations=10

# Test offset-based pagination performance
curl http://localhost:3000/api/v1/products/performance?type=offset&iterations=5

# Test standard pagination performance
curl http://localhost:3000/api/v1/products/performance?type=page&iterations=10
```

### Filtering Examples

```bash
# Filter products with dynamic dataset
curl "http://localhost:3000/api/v1/products?totalItems=50&category=Electronics&inStock=true&minPrice=50&maxPrice=200"

# Search users with custom total and cursor pagination
curl "http://localhost:3000/api/v1/users?totalItems=25&search=john&paginationType=cursor&limit=5"

# Complex filtering with dynamic dataset
curl -G http://localhost:3000/api/v1/products \
  -d "totalItems=500" \
  -d "page=1" \
  -d "limit=20" \
  -d "sortBy=price" \
  -d "sortOrder=desc" \
  -d "category=Books" \
  -d "inStock=true" \
  -d "search=programming"

# Test edge case - last page
curl "http://localhost:3000/api/v1/users?totalItems=15&limit=10&page=2"
# Returns: itemsSentSoFar=15, itemsLeft=0
```

### Error Scenarios with Pagination

```bash
# Test pagination with server errors and custom dataset
curl http://localhost:3000/api/v1/products?totalItems=100&page=1&scenario=server_error

# Test pagination with timeouts
curl http://localhost:3000/api/v1/products/cursor?cursor=10&scenario=timeout&delay=3000

# Test invalid pagination parameters
curl http://localhost:3000/api/v1/products?page=-1&limit=200

# Test edge cases with dynamic datasets
curl http://localhost:3000/api/v1/users?totalItems=1&page=2  # Page beyond available data
curl http://localhost:3000/api/v1/products?totalItems=15000  # Exceeds max limit (capped at 10000)
```

## 🔄 Asynchronous Operations

This mock server provides comprehensive async API testing capabilities including job management, file operations, real-time events, and callback systems.

### Job Management

Create and manage long-running asynchronous jobs:

```bash
# Create a simple job
curl -X POST http://localhost:3000/api/v1/async/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "type": "data_processing",
    "duration": 10,
    "priority": "high",
    "metadata": {"source": "test"}
  }'

# Get job status
curl http://localhost:3000/api/v1/async/jobs/job_123456

# List all jobs with filtering
curl "http://localhost:3000/api/v1/async/jobs?status=processing&type=data_processing&page=1&limit=5"

# Cancel a running job
curl -X DELETE http://localhost:3000/api/v1/async/jobs/job_123456

# Retry a failed job
curl -X POST http://localhost:3000/api/v1/async/jobs/job_123456/retry

# Get job statistics
curl http://localhost:3000/api/v1/async/jobs/stats
```

**Job Types Available:**
- `data_processing` - Data transformation and analysis
- `file_upload` - File upload simulation
- `email_sending` - Bulk email operations
- `report_generation` - Report creation
- `data_sync` - Data synchronization
- `generic` - General purpose jobs

**Job Status Flow:**
```
PENDING → PROCESSING → COMPLETED
                   → FAILED
                   → CANCELLED
```

### File Operations

Simulate file upload and processing:

```bash
# Simulate file upload
curl -X POST http://localhost:3000/api/v1/async/files/upload \
  -H "Content-Type: application/json" \
  -d '{
    "filename": "large_dataset.csv",
    "fileSize": 250
  }'

# Simulate file processing
curl -X POST http://localhost:3000/api/v1/async/files/process \
  -H "Content-Type: application/json" \
  -d '{
    "fileId": "file_123",
    "processingType": "data_analysis"
  }'
```

### Data Export/Import

Test data export and import operations:

```bash
# Start data export
curl -X POST http://localhost:3000/api/v1/async/export \
  -H "Content-Type: application/json" \
  -d '{
    "dataType": "users",
    "format": "json",
    "duration": 15,
    "filters": {"active": true}
  }'

# Download completed export
curl http://localhost:3000/api/v1/async/exports/job_123456/download

# Start data import with custom duration
curl -X POST http://localhost:3000/api/v1/async/import \
  -H "Content-Type: application/json" \
  -d '{
    "dataType": "products",
    "source": "upload",
    "duration": 30
  }'

# Check import job status
curl http://localhost:3000/api/v1/async/jobs/job_123456

# Download import results (echoes original request + results)
curl http://localhost:3000/api/v1/async/imports/job_123456/download
```

**Import Response Example:**
```json
{
  "success": true,
  "message": "Data import started",
  "data": {
    "jobId": "job_1751621053746_1",
    "dataType": "products",
    "source": "upload",
    "duration": 30,
    "statusUrl": "/api/v1/async/jobs/job_1751621053746_1",
    "downloadUrl": "/api/v1/async/imports/job_1751621053746_1/download"
  }
}
```

**Import Download Response Example:**
```json
{
  "success": true,
  "message": "Import results retrieved successfully",
  "data": {
    "jobId": "job_1751621053746_1",
    "originalRequest": {
      "dataType": "products",
      "source": "upload",
      "duration": 30
    },
    "importResults": {
      "recordsProcessed": 5432,
      "recordsSkipped": 12,
      "recordsFailed": 3,
      "validationErrors": 2,
      "duplicatesFound": 8,
      "source": "upload",
      "importType": "product_catalog",
      "fieldsMapped": ["id", "name", "category", "price", "inStock", "rating", "description"],
      "dataQuality": {
        "completeness": 0.95,
        "accuracy": 0.98,
        "consistency": 0.92
      },
      "sampleRecords": [
        {
          "id": "P001",
          "name": "Wireless Headphones",
          "category": "Electronics",
          "price": 99.99,
          "inStock": true,
          "rating": 4.5,
          "description": "High-quality wireless headphones with noise cancellation"
        }
      ]
    },
    "importedAt": "2024-01-01T10:15:00Z",
    "totalRecords": 5432,
    "processingTime": 30
  },
  "metadata": {
    "filename": "import_job_1751621053746_1.json",
    "size": 2048,
    "jobDuration": 30
  }
}
```

### Real-Time Events (Server-Sent Events)

Connect to real-time event streams:

```bash
# Connect to SSE stream (use in browser or SSE client)
curl -N http://localhost:3000/api/v1/async/events/stream

# Trigger custom events
curl -X POST http://localhost:3000/api/v1/async/events/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "event": "user_notification",
    "data": {"message": "Hello World", "userId": 123}
  }'

# Get event history
curl "http://localhost:3000/api/v1/async/events/history?limit=20&event=job:completed"

# Get connected clients statistics
curl http://localhost:3000/api/v1/async/events/clients
```

**Real-Time Events Available:**
- `job:created` - New job created
- `job:started` - Job processing started
- `job:progress` - Job progress update
- `job:completed` - Job completed successfully
- `job:failed` - Job failed
- `job:cancelled` - Job cancelled
- `job:retry` - Job retry attempt
- `system:notification` - System notifications
- Custom events via trigger endpoint

### Batch Operations

Create and manage multiple jobs at once:

```bash
# Create batch jobs
curl -X POST http://localhost:3000/api/v1/async/batch/jobs \
  -H "Content-Type: application/json" \
  -d '{
    "jobs": [
      {"type": "data_processing", "duration": 5},
      {"type": "email_sending", "duration": 10},
      {"type": "report_generation", "duration": 15}
    ]
  }'

# Get batch status
curl http://localhost:3000/api/v1/async/batch/batch_123456
```

### Polling

Test polling-based status checking:

```bash
# Poll individual job status
curl http://localhost:3000/api/v1/async/poll/job_123456

# Subscribe to polling for multiple jobs
curl -X POST http://localhost:3000/api/v1/async/poll/subscribe \
  -H "Content-Type: application/json" \
  -d '{
    "jobIds": ["job_123", "job_456", "job_789"]
  }'
```

### Callbacks & Webhooks

Register and test callback mechanisms:

```bash
# Register callback URL
curl -X POST http://localhost:3000/api/v1/async/callback/register \
  -H "Content-Type: application/json" \
  -d '{
    "url": "https://your-app.com/webhooks/job-status",
    "events": ["job:completed", "job:failed"]
  }'

# Manually trigger callback (for testing)
curl -X POST http://localhost:3000/api/v1/async/callback/trigger \
  -H "Content-Type: application/json" \
  -d '{
    "callbackId": "callback_123",
    "data": {"status": "completed", "jobId": "job_456"}
  }'

# View callback history
curl http://localhost:3000/api/v1/async/callback/history
```

### Job Scenarios & Error Testing

Test various job scenarios:

```bash
# Create job with failure scenario
curl -X POST "http://localhost:3000/api/v1/async/jobs?scenario=job_failure" \
  -H "Content-Type: application/json" \
  -d '{"type": "data_processing", "duration": 5}'

# Create slow processing job
curl -X POST "http://localhost:3000/api/v1/async/jobs?scenario=slow_processing" \
  -H "Content-Type: application/json" \
  -d '{"type": "file_upload", "duration": 30}'

# Test callback timeouts
curl -X POST "http://localhost:3000/api/v1/async/jobs?scenario=callback_timeout" \
  -H "Content-Type: application/json" \
  -d '{"type": "email_sending", "callbackUrl": "https://example.com/callback"}'
```

### Job Configuration Options

```javascript
{
  "type": "data_processing",        // Job type (required)
  "duration": 10,                   // Estimated duration in seconds (1-300)
  "priority": "high",               // high, medium, low
  "callbackUrl": "https://...",     // Webhook URL for status updates
  "maxRetries": 3,                  // Maximum retry attempts (0-10)
  "metadata": {                     // Custom metadata
    "source": "api",
    "userId": 123
  },
  "tags": ["export", "urgent"]      // Job tags for filtering
}
```

### Response Formats

**Job Creation Response:**
```json
{
  "success": true,
  "message": "Job created successfully",
  "data": {
    "jobId": "job_1640995200000_1",
    "status": "pending",
    "type": "data_processing",
    "estimatedDuration": "10s",
    "statusUrl": "/api/v1/async/jobs/job_1640995200000_1"
  }
}
```

**Job Status Response:**
```json
{
  "success": true,
  "data": {
    "id": "job_1640995200000_1",
    "status": "processing",
    "type": "data_processing",
    "progress": 65,
    "priority": "high",
    "createdAt": "2024-01-01T10:00:00Z",
    "startedAt": "2024-01-01T10:01:00Z",
    "estimatedCompletion": "2024-01-01T10:11:00Z",
    "estimatedTimeRemaining": "4s",
    "duration": "10s",
    "retryCount": 0,
    "maxRetries": 3,
    "result": null,
    "error": null,
    "metadata": {"source": "api"},
    "tags": ["export"],
    "callbackUrl": "https://example.com/callback"
  }
}
```

**SSE Event Format:**
```
id: 1640995200000
event: job:progress
data: {"jobId": "job_123", "progress": 65, "status": "processing"}
```

### Utility Commands

```bash
# Clear all jobs
curl -X DELETE http://localhost:3000/api/v1/async/jobs

# Clear only completed jobs
curl -X DELETE "http://localhost:3000/api/v1/async/jobs?status=completed"

# Get processor statistics
curl http://localhost:3000/api/v1/async/processor/stats

# Control job processor
curl -X POST http://localhost:3000/api/v1/async/processor/control \
  -H "Content-Type: application/json" \
  -d '{"action": "restart"}'
```

### Integration Examples

**JavaScript SSE Client:**
```javascript
const eventSource = new EventSource('http://localhost:3000/api/v1/async/events/stream');

eventSource.addEventListener('job:progress', (event) => {
  const data = JSON.parse(event.data);
  console.log(`Job ${data.jobId} progress: ${data.progress}%`);
});

eventSource.addEventListener('job:completed', (event) => {
  const data = JSON.parse(event.data);
  console.log(`Job ${data.jobId} completed!`);
});
```

**Node.js Job Creation:**
```javascript
const response = await fetch('http://localhost:3000/api/v1/async/jobs', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'data_processing',
    duration: 15,
    priority: 'high',
    callbackUrl: 'https://myapp.com/job-webhook'
  })
});

const job = await response.json();
console.log('Job created:', job.data.jobId);

// Poll for status
const checkStatus = async () => {
  const statusResponse = await fetch(
    `http://localhost:3000/api/v1/async/jobs/${job.data.jobId}`
  );
  const status = await statusResponse.json();
  return status.data;
};
```

## 🐳 Docker Usage

### Build and Run

```bash
# Build image
docker build -t express-mock-server .

# Run container
docker run -p 3000:3000 express-mock-server
```

### Docker Compose

```yaml
version: '3.8'
services:
  mock-server:
    build: .
    ports:
      - "3000:3000"
    environment:
      - NODE_ENV=development
      - PORT=3000
```

## 📊 Health Checks

```bash
# Basic health check
curl http://localhost:3000/health

# Readiness check
curl http://localhost:3000/readyz

# Mock server status
curl http://localhost:3000/mock-status
```

## 🛠 Development

### Scripts

```bash
npm start          # Start production server
npm run dev        # Start development server with nodemon
npm run lint       # Run ESLint
npm run lint:fix   # Fix ESLint issues
npm run format     # Format code with Prettier
```

### Adding New Endpoints

1. Create controller in `src/controllers/`
2. Create routes in `src/routes/`
3. Add routes to `src/routes/index.js`

## 🔍 Features

### Authentication
- ✅ JWT access and refresh tokens
- ✅ Bearer token authentication
- ✅ Role-based authorization
- ✅ Token validation endpoint
- ✅ Logout and token revocation

### Testing Support
- ✅ Error scenario simulation
- ✅ Configurable response delays
- ✅ Request/response echoing
- ✅ Webhook event simulation
- ✅ Blob storage and file operations
- ✅ Comprehensive async operations testing
- ✅ Real-time event streaming (SSE)
- ✅ Job queue and background processing simulation
- ✅ File upload/processing simulation
- ✅ Callback and polling mechanism testing
- ✅ CORS enabled for all origins

### Data Management
- ✅ In-memory data storage
- ✅ Advanced pagination support (page-based, cursor-based, offset-based)
- ✅ **Dynamic dataset sizing** - Control total items via `totalItems` parameter
- ✅ **Enhanced pagination fields** - `itemsSentSoFar` and `itemsLeft` tracking
- ✅ **Proper pagination URLs** - Full API paths in navigation links
- ✅ Multi-field sorting and filtering
- ✅ Pagination caching with TTL
- ✅ Search functionality
- ✅ Bulk operations
- ✅ Data reset capabilities
- ✅ Performance testing for pagination

### Monitoring
- ✅ Performance metrics
- ✅ Health checks
- ✅ Request logging
- ✅ Event tracking

## 🤝 Usage Examples

### Testing Authentication Flow

```bash
# Login
RESPONSE=$(curl -s -X POST http://localhost:3000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@test.com","password":"admin123"}')

# Extract tokens
ACCESS_TOKEN=$(echo $RESPONSE | jq -r '.tokens.accessToken')
REFRESH_TOKEN=$(echo $RESPONSE | jq -r '.tokens.refreshToken')

# Use access token
curl -H "Authorization: Bearer $ACCESS_TOKEN" \
  http://localhost:3000/api/v1/auth/profile

# Refresh token
curl -X POST http://localhost:3000/api/v1/auth/refresh \
  -H "Content-Type: application/json" \
  -d "{\"refreshToken\":\"$REFRESH_TOKEN\"}"
```

### Testing Error Scenarios

```bash
# Test different error scenarios
curl http://localhost:3000/api/v1/users?scenario=server_error
curl http://localhost:3000/api/v1/users/999?scenario=not_found
curl http://localhost:3000/api/v1/users?scenario=timeout&delay=5000
```

## 📝 License

MIT License - feel free to use this mock server for your testing needs!

### Redirect API Testing

Test redirects to existing APIs with small data or get sample responses:

```bash
# Redirect to existing APIs (small data)
curl http://localhost:3000/api/v1/redirect/users
curl http://localhost:3000/api/v1/redirect/categories
curl http://localhost:3000/api/v1/redirect/scenarios
curl http://localhost:3000/api/v1/redirect/echo
curl http://localhost:3000/api/v1/redirect/blob-list

# Get sample responses
curl http://localhost:3000/api/v1/redirect/sample
curl http://localhost:3000/api/v1/redirect/json
curl http://localhost:3000/api/v1/redirect/categories-sample
curl http://localhost:3000/api/v1/redirect/error

# With delay
curl "http://localhost:3000/api/v1/redirect/sample?delay=2000"

# With error scenarios
curl "http://localhost:3000/api/v1/redirect/sample?scenario=server_error"
curl "http://localhost:3000/api/v1/redirect/sample?scenario=not_found"
```

**Available Targets (Small Data):**
- `users` - Redirects to `/api/v1/users?limit=5` (limited users)
- `categories` - Redirects to `/api/v1/products/categories` (product categories)
- `scenarios` - Redirects to `/api/v1/scenarios` (available scenarios)
- `echo` - Redirects to `/api/v1/echo` (echo response)
- `blob-list` - Redirects to `/api/v1/blob` (blob listing)
- `sample` - Sample response with metadata
- `json` - Sample JSON response with items
- `categories-sample` - Sample categories response
- `error` - Sample error response

**Sample Categories Response:**
```json
{
  "success": true,
  "message": "Sample categories response",
  "target": "categories-sample",
  "categories": [
    { "id": 1, "name": "Electronics", "count": 25 },
    { "id": 2, "name": "Books", "count": 15 },
    { "id": 3, "name": "Clothing", "count": 30 },
    { "id": 4, "name": "Home & Garden", "count": 20 },
    { "id": 5, "name": "Sports", "count": 12 }
  ],
  "total": 5
}
``` 

## JSON Blob Upload Endpoint

### POST /api/v1/blob/json-blob

- **Description:**
  Accepts a JSON body with a required key `path` (base64-encoded blob) and an optional key `contentType` (e.g., `image/png`, `application/pdf`). The server decodes the base64 string, saves it as a binary file, and stores the content type for use when the file is downloaded. The response includes the file id, size, contentType, and a download URL.

- **Sample Request (with contentType):**
  ```json
  {
    "path": "iVBORw0KGgoAAAANSUhEUgAA...",  // base64-encoded image or file
    "contentType": "image/png"
  }
  ```
  (To send: curl -X POST http://localhost:3000/api/v1/blob/json-blob -H "Content-Type: application/json" -d '{"path": "<base64-encoded-data>", "contentType": "image/png"}')

- **Sample Request (without contentType):**
  ```json
  {
    "path": "iVBORw0KGgoAAAANSUhEUgAA..."
  }
  ```
  (If omitted, the server will use `application/octet-stream` as the default content type.)

- **Sample Response:**
  ```json
  {
    "success": true,
    "id": "b7e2c1e2-8c2a-4c1a-9e2a-1c2b3d4e5f6a",
    "size": 12345,
    "contentType": "image/png",
    "downloadUrl": "/api/v1/blob/b7e2c1e2-8c2a-4c1a-9e2a-1c2b3d4e5f6a"
  }
  ```

- **Download Behavior:**
  - When you download the file using the `downloadUrl`, the server will set the `Content-Type` header to the value you provided (or `application/octet-stream` if not provided).
  - This ensures browsers and clients handle the file correctly (e.g., display images, open PDFs, etc.).

- **Notes:**
  - The `path` value must be a valid base64-encoded string.
  - The `contentType` is optional but recommended for correct file handling.
  - This endpoint is suitable for uploading images, JSON files, or any binary data as a base64 string in JSON. 

## Employees API

### GET /api/v1/employees

- **Description:**
  Returns a list of employees. Each employee has the following fields:
  - `id`: Employee ID
  - `name`: Employee name
  - `role`: Employee role (e.g., Engineer, Manager, HR, Support)
  - `department`: Department name (e.g., Engineering, HR, Support)

- **Query Parameters:**
  - `sortBy`: Field to sort by (e.g., `role`, `department`, `name`, `id`).
  - `order`: `asc` (default) or `desc` (for ascending or descending order).

- **Examples:**
  - Sort by role ascending:
    ```
    GET /api/v1/employees?sortBy=role
    ```
  - Sort by department descending:
    ```
    GET /api/v1/employees?sortBy=department&order=desc
    ```

- **Sample Response:**
  ```json
  {
    "success": true,
    "data": [
      { "id": 1, "name": "Alice", "role": "Engineer", "department": "Engineering" },
      { "id": 2, "name": "Bob", "role": "Engineer", "department": "Engineering" },
      { "id": 3, "name": "Charlie", "role": "Manager", "department": "Engineering" },
      { "id": 4, "name": "David", "role": "Manager", "department": "HR" },
      { "id": 5, "name": "Eve", "role": "HR", "department": "HR" },
      { "id": 6, "name": "Frank", "role": "Engineer", "department": "Engineering" },
      { "id": 7, "name": "Grace", "role": "HR", "department": "HR" },
      { "id": 8, "name": "Heidi", "role": "Engineer", "department": "Support" },
      { "id": 9, "name": "Ivan", "role": "Support", "department": "Support" },
      { "id": 10, "name": "Judy", "role": "Support", "department": "Support" }
    ]
  }
  ```

- **Notes:**
  - The data includes multiple employees with the same role and department to support testing of sorting and grouping scenarios. 