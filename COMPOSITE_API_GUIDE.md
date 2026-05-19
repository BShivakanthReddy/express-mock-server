# Composite API Guide

The Express Mock Server now includes three separate composite APIs for testing existence-check workflows:

## 🔍 GET - Check Existence API

**Endpoint**: `GET /api/v1/composite/:id`

### Purpose
Check if a resource exists based on URL parameters. The response (found/not found) is controlled by query parameters, making it perfect for testing different scenarios.

### Parameters

#### Path Parameters
- `:id` - Resource identifier (can be number, email, string, etc.)

#### Query Parameters  
- `found=true|false` - Force found/not found response
- `exists=true|false` - Alias for `found` parameter
- `scenario=success|not_found|server_error` - Use mock error scenarios
- `responseType=detailed|simple|minimal` - Control response detail level
- `delay=1000` - Add custom delay (inherited from delay middleware)

### Default Logic (when no found/exists parameter)
- **Numbers**: Even = found, Odd = not found
- **Emails**: Always found (contains '@')  
- **Strings**: Length > 5 = found, otherwise not found

### Examples

```bash
# Force found response
GET /api/v1/composite/123?found=true

# Force not found response  
GET /api/v1/composite/user@email.com?exists=false

# Use default logic (even number = found)
GET /api/v1/composite/456

# Use default logic (email = found)  
GET /api/v1/composite/user@test.com

# Minimal response format
GET /api/v1/composite/123?found=true&responseType=minimal

# Simulate server error
GET /api/v1/composite/123?scenario=server_error

# Add 2 second delay
GET /api/v1/composite/123?found=true&delay=2000
```

### Response Examples

#### Found - Detailed Response (200)
```json
{
  "success": true,
  "found": true,
  "id": "123",
  "message": "Resource found successfully",
  "data": {
    "id": "123",
    "name": "Resource 123",
    "type": "mock_resource",
    "status": "active",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-20T14:45:00.000Z",
    "metadata": {
      "source": "composite_api_check",
      "requestId": "req_1705850300123",
      "version": "1.0"
    }
  },
  "checkResult": {
    "method": "GET",
    "identifier": "123",
    "exists": true,
    "checkedAt": "2024-01-20T14:45:00.000Z"
  },
  "performance": {
    "responseTime": "2.35ms",
    "nodeVersion": "v22.0.0"
  }
}
```

#### Not Found Response (200)
```json
{
  "success": false,
  "found": false,
  "id": "999",
  "message": "Resource not found",
  "error": "Resource not found",
  "code": "RESOURCE_NOT_FOUND",
  "details": "Resource with identifier '999' does not exist",
  "checkResult": {
    "method": "GET",
    "identifier": "999",
    "exists": false,
    "checkedAt": "2024-01-20T14:45:00.000Z"
  },
  "suggestions": [
    "Verify the resource identifier is correct",
    "Check if the resource has been deleted", 
    "Try using a different identifier format"
  ],
  "performance": {
    "responseTime": "1.87ms",
    "nodeVersion": "v22.0.0"
  }
}
```

#### Minimal Response (200)
```json
{
  "found": true,
  "id": "123"
}
```

---

## 📝 PUT - Echo Update API

**Endpoint**: `PUT /api/v1/composite/:id`

### Purpose
Echoes back the update request data with metadata. Always returns success (200) to simulate successful updates.

### Parameters
- `:id` - Resource identifier
- `scenario=success|server_error|validation_error` - Mock scenarios
- `delay=1000` - Add custom delay

### Examples

```bash
# Basic update echo
curl -X PUT http://localhost:3000/api/v1/composite/123 \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token123" \
  -d '{"name":"Updated Name","status":"active"}'

# With error scenario
curl -X PUT http://localhost:3000/api/v1/composite/123?scenario=server_error \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Name"}'

# With delay
curl -X PUT http://localhost:3000/api/v1/composite/123?delay=1500 \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Name"}'
```

### Response Example (200)
```json
{
  "success": true,
  "message": "Update request echoed successfully",
  "operation": "UPDATE",
  "method": "PUT",
  "resource": {
    "id": "123",
    "updatedAt": "2024-01-20T14:45:00.000Z"
  },
  "echo": {
    "params": {
      "id": "123"
    },
    "query": {
      "delay": "1500"
    },
    "headers": {
      "content-type": "application/json",
      "authorization": "Bearer [hidden]",
      "user-agent": "curl/8.4.0"
    },
    "body": {
      "name": "Updated Name",
      "status": "active"
    },
    "originalUrl": "/api/v1/composite/123?delay=1500"
  },
  "metadata": {
    "processedAt": "2024-01-20T14:45:00.000Z",
    "requestId": "update_1705850300456",
    "nodeVersion": "v22.0.0"
  },
  "performance": {
    "responseTime": "3.21ms"
  }
}
```

---

## ✨ POST - Echo Create API

**Endpoint**: `POST /api/v1/composite`

### Purpose  
Echoes back the create request data with metadata. Always returns success (201) to simulate successful creation.

### Parameters
- `scenario=success|server_error|validation_error` - Mock scenarios
- `delay=1000` - Add custom delay

### Examples

```bash
# Basic create echo
curl -X POST http://localhost:3000/api/v1/composite \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer token123" \
  -d '{"name":"New Resource","type":"test","status":"active"}'

# With validation error scenario
curl -X POST http://localhost:3000/api/v1/composite?scenario=validation_error \
  -H "Content-Type: application/json" \
  -d '{"name":"New Resource"}'

# With delay
curl -X POST http://localhost:3000/api/v1/composite?delay=2000 \
  -H "Content-Type: application/json" \
  -d '{"name":"New Resource","type":"test"}'
```

### Response Example (201)
```json
{
  "success": true,
  "message": "Create request echoed successfully",
  "operation": "CREATE",
  "method": "POST",
  "resource": {
    "id": "generated_1705850300789",
    "createdAt": "2024-01-20T14:45:00.789Z",
    "status": "created"
  },
  "echo": {
    "query": {
      "delay": "2000"
    },
    "headers": {
      "content-type": "application/json",
      "authorization": "Bearer [hidden]",
      "user-agent": "curl/8.4.0"
    },
    "body": {
      "name": "New Resource",
      "type": "test",
      "status": "active"
    },
    "originalUrl": "/api/v1/composite?delay=2000"
  },
  "metadata": {
    "processedAt": "2024-01-20T14:45:00.789Z",
    "requestId": "create_1705850300789",
    "nodeVersion": "v22.0.0"
  },
  "performance": {
    "responseTime": "4.12ms"
  }
}
```

---

## 🔄 Complete Workflow Examples

### Example 1: Check Then Create
```bash
# 1. Check if resource exists
curl -X GET "http://localhost:3000/api/v1/composite/newuser@test.com?found=false"
# Response: 404 Not Found

# 2. Create the resource  
curl -X POST http://localhost:3000/api/v1/composite \
  -H "Content-Type: application/json" \
  -d '{"email":"newuser@test.com","name":"New User"}'
# Response: 201 Created
```

### Example 2: Check Then Update
```bash
# 1. Check if resource exists
curl -X GET "http://localhost:3000/api/v1/composite/existinguser@test.com?found=true"
# Response: 200 Found

# 2. Update the resource
curl -X PUT http://localhost:3000/api/v1/composite/existinguser@test.com \
  -H "Content-Type: application/json" \
  -d '{"name":"Updated Name","status":"modified"}'
# Response: 200 Updated
```

### Example 3: Error Scenarios
```bash
# Simulate check error
curl -X GET "http://localhost:3000/api/v1/composite/123?scenario=server_error"
# Response: 500 Server Error

# Simulate update error  
curl -X PUT "http://localhost:3000/api/v1/composite/123?scenario=validation_error" \
  -H "Content-Type: application/json" \
  -d '{"invalid":"data"}'
# Response: 422 Validation Error
```

---

## 🎯 Integration Testing

These APIs are perfect for testing composite workflows where you need to:

1. **Check existence** with controlled responses
2. **Simulate updates** that always succeed  
3. **Simulate creates** that always succeed
4. **Test error scenarios** at each step
5. **Add delays** to simulate real-world latency
6. **Validate request/response** data flow

### JavaScript Integration Example
```javascript
async function testCompositeWorkflow(identifier, data) {
  try {
    // 1. Check existence
    const checkResponse = await fetch(
      `/api/v1/composite/${identifier}?responseType=simple`
    );
    
    if (checkResponse.ok) {
      // 2a. Resource exists - update it
      console.log('Resource found, updating...');
      const updateResponse = await fetch(`/api/v1/composite/${identifier}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      return await updateResponse.json();
      
    } else if (checkResponse.status === 404) {
      // 2b. Resource doesn't exist - create it  
      console.log('Resource not found, creating...');
      const createResponse = await fetch('/api/v1/composite', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...data, id: identifier })
      });
      return await createResponse.json();
      
    } else {
      throw new Error(`Check failed: ${checkResponse.status}`);
    }
    
  } catch (error) {
    console.error('Composite workflow failed:', error);
    throw error;
  }
}

// Usage
testCompositeWorkflow('user123', { name: 'Test User', email: 'test@example.com' })
  .then(result => console.log('Success:', result))
  .catch(error => console.error('Error:', error));
```

---

## 🚀 Quick Start

1. **Start the server**:
   ```bash
   cd express-mock-server
   npm run dev
   ```

2. **Test the GET endpoint**:
   ```bash
   curl "http://localhost:3000/api/v1/composite/123?found=true"
   ```

3. **Test the PUT endpoint**:
   ```bash
   curl -X PUT http://localhost:3000/api/v1/composite/123 \
     -H "Content-Type: application/json" \
     -d '{"test":"data"}'
   ```

4. **Test the POST endpoint**:
   ```bash
   curl -X POST http://localhost:3000/api/v1/composite \
     -H "Content-Type: application/json" \
     -d '{"test":"data"}'
   ```

The composite APIs are now ready for testing your existence-check workflows! 🎉
