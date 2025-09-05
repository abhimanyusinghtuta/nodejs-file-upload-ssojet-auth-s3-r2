# 🚀 cURL Commands for File Uploader API

## Configuration

### Default Settings
- **Base URL**: `http://localhost:3000` (configurable via `API_BASE_URL`)
- **Default Provider**: `cloudflare-r2`
- **Test File**: `test-file.txt`

### Environment Variables
You can override the default URL by setting:
```bash
export API_BASE_URL=http://localhost:3000
# or for different environments:
# export API_BASE_URL=https://staging-api.example.com
# export API_BASE_URL=https://api.example.com
```

## Basic Commands

### 1. Health Check
```bash
curl -X GET ${API_BASE_URL:-http://localhost:3000}/api/health
```

### 2. Get Available Providers
```bash
curl -X GET ${API_BASE_URL:-http://localhost:3000}/api/providers
```

### 3. Validate Provider Configuration
```bash
# Validate Cloudflare R2
curl -X GET ${API_BASE_URL:-http://localhost:3000}/api/providers/cloudflare-r2/validate

# Validate AWS S3
curl -X GET ${API_BASE_URL:-http://localhost:3000}/api/providers/aws-s3/validate
```

## File Upload Commands

### Upload with Default Provider
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload" \
--form "file=@test-file.txt"
```

### Upload with Specific Provider
```bash
# Cloudflare R2
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--form "file=@test-file.txt"

# AWS S3
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=aws-s3" \
--form "file=@test-file.txt"
```

### Upload Different File Types

#### Text File
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--form "file=@sample-test-file.txt"
```

#### Image File
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--form "file=@image.png"
```

#### PDF File
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--form "file=@document.pdf"
```

### Upload from Absolute Path (Windows)
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--form "file=@C:/Users/username/Documents/myfile.txt"
```

### Upload from Absolute Path (Linux/Mac)
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--form "file=@/home/username/documents/myfile.txt"
```

## Advanced Examples

### Upload with Verbose Output
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--form "file=@test-file.txt" \
--verbose
```

### Upload with Custom Headers
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--header "User-Agent: MyApp/1.0" \
--form "file=@test-file.txt"
```

### Upload with Timeout
```bash
curl --location "${API_BASE_URL:-http://localhost:3000}/api/upload?provider=cloudflare-r2" \
--form "file=@test-file.txt" \
--max-time 30
```

## Test Scripts (Alternative to cURL)

### Using NPM Scripts
```bash
# Run all tests
npm run test:api

# Test specific functionality
npm run test:health
npm run test:upload
npm run test:providers

# Use CLI with custom options
npm run test:cli -- upload -p cloudflare-r2
npm run test:cli -- -u http://staging.api.com
```

### Using Node.js Directly
```bash
# Run all tests
node test-api.js

# Use CLI tool
node test-cli.js health
node test-cli.js upload -p cloudflare-r2
node test-cli.js -u http://different-url.com
```

## Expected Responses

### Successful Upload Response
```json
{
    "success": true,
    "message": "File uploaded successfully",
    "data": {
        "filename": "test-file-1693920000000-uuid.txt",
        "originalName": "test-file.txt",
        "size": 1024,
        "sizeFormatted": "1 KB",
        "mimeType": "text/plain",
        "url": "https://devcdn.pseo.one/test-file-1693920000000-uuid.txt",
        "provider": "cloudflare-r2",
        "bucket": "dev-pseo-portal",
        "key": "test-file-1693920000000-uuid.txt",
        "uploadedAt": "2025-09-05T15:30:00.000Z",
        "fileType": {
            "isImage": false,
            "isPdf": false,
            "isText": true
        }
    },
    "timestamp": "2025-09-05T15:30:00.000Z"
}
```

### Error Response
```json
{
    "success": false,
    "message": "File type image/executable is not allowed",
    "timestamp": "2025-09-05T15:30:00.000Z"
}
```

## Environment-Specific Testing

### Local Development
```bash
export API_BASE_URL=http://localhost:3000
curl --location "$API_BASE_URL/api/upload" --form "file=@test-file.txt"
```

### Staging Environment
```bash
export API_BASE_URL=https://staging-api.example.com
curl --location "$API_BASE_URL/api/upload" --form "file=@test-file.txt"
```

### Production Environment
```bash
export API_BASE_URL=https://api.example.com
curl --location "$API_BASE_URL/api/upload" --form "file=@test-file.txt"
```

## Troubleshooting

### Common Issues

1. **"Unexpected file field"**
   - Ensure you use `--form "file=@filename"` (with `file=`)
   - Don't use `--header "Content-Type: application/json"`

2. **Connection refused**
   - Check if server is running: `npm run test:health`
   - Verify the correct port and URL

3. **File not found**
   - Use absolute paths or ensure file exists in current directory
   - Check file permissions

4. **Provider errors**
   - Validate provider configuration: `npm run test:providers`
   - Check environment variables in `.env`

## 🔐 Authentication (API-Only Flow)

### Check Authentication Status
```bash
curl -X GET ${API_BASE_URL:-http://localhost:3000}/api/auth/status \
  --cookie-jar cookies.txt \
  --cookie cookies.txt
```

### Get SSO Authentication URL
```bash
curl -X GET ${API_BASE_URL:-http://localhost:3000}/login \
  --cookie-jar cookies.txt \
  --cookie cookies.txt
```

### Initiate SSO Authentication
**Note**: This requires browser interaction for OAuth flow
```bash
# Open this URL in your browser:
${API_BASE_URL:-http://localhost:3000}/auth/ssojet

# After successful authentication, you'll receive a JSON response with user details
# The session cookie will be automatically saved for subsequent API calls
```

### Get User Information (After Authentication)
```bash
curl -X GET ${API_BASE_URL:-http://localhost:3000}/api/auth/user \
  --cookie cookies.txt
```

### Logout
```bash
curl -X GET ${API_BASE_URL:-http://localhost:3000}/logout \
  --cookie cookies.txt
```

### Upload with Authentication
```bash
# First authenticate (browser), then:
curl -X POST ${API_BASE_URL:-http://localhost:3000}/api/upload \
  --form "file=@test-file.txt" \
  --form "provider=cloudflare-r2" \
  --cookie cookies.txt
```
