# Digital Clearing House Service

## Overview

The Digital Clearing House Service is a Node.js REST API built with Express.js and TypeScript. It provides endpoints for processing clearing house entries with data user, data holder, timestamp, and action information.

## Framework and Dependencies

### Core Framework
- **Express.js** - Main web framework for Node.js
- **TypeScript** - Type safety and enhanced development experience
- **Node.js** - Runtime environment

### Key Dependencies

#### Production Dependencies
- `express` (^4.21.2) - Web framework for handling HTTP requests
- `cors` (^2.8.5) - Cross-Origin Resource Sharing middleware
- `dotenv` (^16.4.7) - Environment variable management
- `express-session` (^1.18.2) - Session management middleware
- `swagger-jsdoc` (^6.2.8) - Swagger documentation generation
- `swagger-ui-express` (^5.0.1) - Swagger UI interface

#### Development Dependencies
- `@types/cors` (^2.8.19) - TypeScript types for CORS
- `@types/express` (^5.0.0) - TypeScript types for Express
- `@types/express-session` (^1.18.2) - TypeScript types for express-session
- `@types/node` (^22.13.5) - TypeScript types for Node.js
- `@types/swagger-jsdoc` (^6.0.4) - TypeScript types for swagger-jsdoc
- `@types/swagger-ui-express` (^4.1.8) - TypeScript types for swagger-ui-express
- `nodemon` (^3.1.9) - Development server with auto-reload
- `ts-node` (^10.9.2) - TypeScript execution for Node.js
- `typescript` (^5.7.3) - TypeScript compiler

## Project Structure

```
edc-digital-clearing-house/
├── src/
│   ├── config/
│   │   ├── loader.ts          # Environment configuration
│   │   └── swagger.ts         # Swagger setup
│   ├── controllers/
│   │   └── clearingHouse.controller.ts  # Business logic
│   ├── routes/
│   │   └── clearingHouse.routes.ts      # Route definitions
│   ├── types/
│   │   └── request.types.ts   # TypeScript interfaces
│   └── index.ts               # Application entry point
├── .env                       # Environment variables
├── .gitignore                 # Git ignore rules
├── Dockerfile                 # Docker configuration
├── package.json               # Dependencies and scripts
├── tsconfig.json             # TypeScript configuration
└── README.md                 # Project documentation
```

## Implementation Architecture

### 1. Entry Point (`src/index.ts`)
The main application file that:
- Creates Express application instance
- Configures middleware (CORS, JSON parsing, sessions)
- Sets up routes and Swagger documentation
- Starts the server

```typescript
const app: Express = express();
const port = PORT || 3001;
app.use(express.json());
app.use(cors({ origin: "*" }));
app.use(`${basePath}/clearing-house`, clearingHouseRoutes);
```

### 2. Routing Layer (`src/routes/clearingHouse.routes.ts`)
Defines API endpoints using Express Router:
- Maps HTTP methods to controller functions
- Includes Swagger documentation annotations
- Handles route-level middleware

### 3. Controller Layer (`src/controllers/clearingHouse.controller.ts`)
Contains business logic:
- Request validation
- Data processing
- Response formatting
- Error handling

### 4. Configuration (`src/config/`)
- **loader.ts**: Environment variable management
- **swagger.ts**: API documentation setup

### 5. Type Definitions (`src/types/`)
TypeScript interfaces for type safety and better development experience.

## API Endpoints

### POST /clearing-house/audit

Creates a new clearing house entry.

#### Request
- **URL**: `POST http://localhost:3001/clearing-house/audit`
- **Content-Type**: `application/json`

#### Request Body
```json
{
  "datauser": "fdsfsd",
  "dataholder": "rwege",
  "timestamp": "202511031234",
  "action": "create blabla"
}
```

#### Required Fields
- `datauser` (string): The data user identifier
- `dataholder` (string): The data holder identifier
- `timestamp` (string): Timestamp of the action
- `action` (string): The action being performed

#### Response (Success - 200)
```json
{
  "success": true,
  "message": "Clearing house entry processed successfully",
  "data": {
    "datauser": "fdsfsd",
    "dataholder": "rwege",
    "timestamp": "202511031234",
    "action": "create blabla",
    "processedAt": "2025-11-04T12:34:56.789Z"
  }
}
```

#### Response (Error - 400)
```json
{
  "success": false,
  "message": "Missing required fields: datauser, dataholder, timestamp, action"
}
```

#### Response (Error - 500)
```json
{
  "success": false,
  "message": "Internal server error"
}
```

### GET /health

Health check endpoint to verify service status.

#### Response
```json
{
  "status": "healthy",
  "timestamp": "2025-11-04T12:34:56.789Z",
  "uptime": 123.456,
  "service": "Digital Clearing House"
}
```

## Environment Configuration

The service uses environment variables for configuration:

```env
NODE_ENV=development
PORT=3001
BASE_PATH=/clearing-house
```

## Development

### Installation
```bash
cd /home/developer/repo/edc-digital-clearing-house
npm install
```

### Development Mode
```bash
npm run dev
```

### Build
```bash
npm run build
```

### Production
```bash
npm start
```

## Current Implementation Features

1. **Simple POST Endpoint**: Accepts JSON requests with the specified structure
2. **Request Validation**: Validates required fields before processing
3. **Console Logging**: Prints all received data to console as requested
4. **JSON Response**: Returns structured success/error responses
5. **Type Safety**: Full TypeScript implementation with proper interfaces
6. **API Documentation**: Swagger/OpenAPI documentation available at `/api-docs`
7. **Health Check**: Basic health monitoring endpoint
8. **CORS Support**: Enables cross-origin requests
9. **Session Management**: Express session middleware configured
10. **Docker Support**: Containerization ready with multi-stage Dockerfile

## API Documentation

Swagger documentation is available at:
- **Development**: `http://localhost:3001/clearing-house/api-docs`

## Docker Support

The service includes a multi-stage Dockerfile for containerization:
- Dependencies installation
- TypeScript compilation
- Production image with minimal footprint
- Runs on port 3001

### Container Security - Non-Root User Configuration

The Docker container is configured to run with a non-root user for enhanced security, especially important when deploying to Kubernetes pods.

#### User Configuration Summary

**User Details:**
- **Username**: `clearinghouse`
- **User ID (UID)**: `1001`
- **Group**: `nodejs`
- **Group ID (GID)**: `1001`
- **User Type**: System user (no shell, no home directory)

**Security Implementation:**
```dockerfile
# Create a non-root user for security
RUN addgroup --system --gid 1001 nodejs
RUN adduser --system --uid 1001 clearinghouse

# Change ownership to non-root user
RUN chown -R clearinghouse:nodejs /app

# Switch to non-root user
USER clearinghouse
```

#### Why Non-Root User?

1. **Security Best Practice**: Containers should never run as root (UID 0)
2. **Kubernetes Security**: Many clusters enforce non-root security policies
3. **Pod Security Standards**: Complies with restricted pod security standards
4. **Principle of Least Privilege**: Application runs with minimal required permissions

#### Kubernetes Pod Considerations

When deploying to Kubernetes, the container user configuration ensures:

**Pod Security Context Compatibility:**
```yaml
apiVersion: v1
kind: Pod
spec:
  securityContext:
    runAsNonRoot: true
    runAsUser: 1001
    runAsGroup: 1001
    fsGroup: 1001
  containers:
  - name: clearing-house
    image: clearing-house:latest
    securityContext:
      allowPrivilegeEscalation: false
      readOnlyRootFilesystem: true
      capabilities:
        drop:
        - ALL
```

**File System Permissions:**
- Application files owned by `clearinghouse:nodejs`
- Read/write access to `/app` directory
- No elevated privileges required
- Compatible with read-only root filesystem

**Benefits for Pod Deployment:**
- ✅ Passes security scans and policies
- ✅ Compatible with Pod Security Standards
- ✅ Reduces attack surface
- ✅ Follows container security best practices
- ✅ Works with service mesh security policies

## Testing the Service

You can test the endpoint using curl:

```bash
curl -X POST http://localhost:3001/clearing-house/entry \
  -H "Content-Type: application/json" \
  -d '{
    "datauser": "fdsfsd",
    "dataholder": "rwege",
    "timestamp": "202511031234",
    "action": "create blabla"
  }'
```

Or use the Swagger UI interface for interactive testing.

## Future Enhancements

The current implementation is a simple foundation that can be extended with:
- Database integration
- Authentication/authorization
- Request rate limiting
- Advanced logging
- Input sanitization
- Data persistence
- Audit trails
- Integration with external services