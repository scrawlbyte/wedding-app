# Wedding App API Documentation

## Table of Contents
1. [Upload Photos/Media with TemplateId](#1-upload-photosmedia-with-templateid)
2. [Generate Video](#2-generate-video)

---

## 1. Upload Photos/Media with TemplateId

Upload photos and videos to a specific template for a user. This is used to prepare media for video generation.

### Endpoint
```
POST /api/gallery/{templateId}/{userId}
```

### URL Parameters
- `templateId` (string, required): The template ID (e.g., "quote", "classic", "modern")
- `userId` (string, required): MongoDB ObjectId of the user

### Request Body
**Content-Type:** `multipart/form-data`

**Form Data Fields:**
- `files` (File[], required): Array of image or video files

### File Requirements

**Images:**
- Allowed types: `image/jpeg`, `image/png`, `image/jpg`, `image/gif`
- Max size: 20MB per file

**Videos:**
- Allowed types: `video/mp4`, `video/mov`, `video/webm`, `video/avi`
- Max size: 100MB per file

### Example Request (cURL)

```bash
curl -X POST \
  'https://your-domain.com/api/gallery/quote/68cabd1ac525323515ca9d06' \
  -H 'Content-Type: multipart/form-data' \
  -F 'files=@/path/to/image1.jpg' \
  -F 'files=@/path/to/image2.png' \
  -F 'files=@/path/to/video1.mp4'
```

### Example Request (JavaScript/Fetch)

```javascript
const formData = new FormData();
formData.append('files', file1); // File object
formData.append('files', file2); // File object
formData.append('files', file3); // File object

const response = await fetch(
  `/api/gallery/quote/68cabd1ac525323515ca9d06`,
  {
    method: 'POST',
    body: formData,
  }
);

const data = await response.json();
console.log(data);
```

### Example Request (Postman)
1. Method: `POST`
2. URL: `http://localhost:3000/api/gallery/quote/68cabd1ac525323515ca9d06`
3. Body: Select `form-data`
4. Add key `files` with type `File`
5. Select multiple files
6. Send request

### Success Response (200 OK)

```json
{
  "success": true,
  "message": "Media uploaded successfully",
  "media": [
    {
      "_id": "67a1b2c3d4e5f6g7h8i9j0k1",
      "userId": "68cabd1ac525323515ca9d06",
      "templateId": "quote",
      "mediaPath": "https://res.cloudinary.com/.../wedding_gallery/media-quote-68cabd1ac525323515ca9d06-1234567890-image1.jpg",
      "mediaType": "image",
      "createdAt": "2024-01-15T10:30:00.000Z"
    },
    {
      "_id": "67a1b2c3d4e5f6g7h8i9j0k2",
      "userId": "68cabd1ac525323515ca9d06",
      "templateId": "quote",
      "mediaPath": "https://res.cloudinary.com/.../wedding_gallery/media-quote-68cabd1ac525323515ca9d06-1234567891-video1.mp4",
      "mediaType": "video",
      "createdAt": "2024-01-15T10:30:01.000Z"
    }
  ]
}
```

### Error Responses

**400 Bad Request - Invalid userId**
```json
{
  "success": false,
  "message": "Invalid userId"
}
```

**400 Bad Request - No files**
```json
{
  "success": false,
  "message": "No files uploaded"
}
```

**400 Bad Request - Invalid file type**
```json
{
  "success": false,
  "message": "Invalid file type: application/pdf"
}
```

**400 Bad Request - File too large**
```json
{
  "success": false,
  "message": "image1.jpg exceeds 20MB limit"
}
```

**404 Not Found - User not found**
```json
{
  "success": false,
  "message": "User not found"
}
```

**500 Internal Server Error**
```json
{
  "success": false,
  "message": "Error message here"
}
```

---

## 2. Generate Video

Generate a video from uploaded media using a template. This creates a video render job with Shotstack.

### Endpoint
```
POST /api/create-video
```

### Request Body
**Content-Type:** `application/json`

```json
{
  "files": [
    {
      "mediaPath": "https://res.cloudinary.com/.../image1.jpg",
      "mediaType": "image"
    },
    {
      "mediaPath": "https://res.cloudinary.com/.../image2.png",
      "mediaType": "image"
    },
    {
      "mediaPath": "https://res.cloudinary.com/.../video1.mp4",
      "mediaType": "video"
    }
  ],
  "templateId": "quote",
  "userId": "68cabd1ac525323515ca9d06",
  "ratio": "16:9",
  "musicUrl": "https://www.jamendo.com/.../track.mp3",
  "musicTrimStart": 0,
  "musicTrimEnd": 30
}
```

### Request Parameters

| Parameter | Type | Required | Description |
|-----------|------|----------|-------------|
| `files` | Array | Yes | Array of media objects with `mediaPath` and `mediaType` |
| `templateId` | String | Yes | Template ID (e.g., "quote", "classic", "modern") |
| `userId` | String | Yes | MongoDB ObjectId of the user |
| `ratio` | String | No | Aspect ratio: "16:9" or "9:16" (default: "16:9") |
| `musicUrl` | String | No | URL of background music track |
| `musicTrimStart` | Number | No | Start time in seconds for music trimming (default: 0) |
| `musicTrimEnd` | Number | No | End time in seconds for music trimming |

### Files Array Format

Each file object should have:
- `mediaPath` (string): Full URL to the media file (Cloudinary URL)
- `mediaType` (string): Either "image" or "video"

**Note:** For backwards compatibility, you can also pass just the URL string, and it will be treated as an image:
```json
{
  "files": [
    "https://res.cloudinary.com/.../image1.jpg",
    "https://res.cloudinary.com/.../image2.png"
  ]
}
```

### Example Request (cURL)

```bash
curl -X POST \
  'https://your-domain.com/api/create-video' \
  -H 'Content-Type: application/json' \
  -d '{
    "files": [
      {
        "mediaPath": "https://res.cloudinary.com/your-cloud/image1.jpg",
        "mediaType": "image"
      },
      {
        "mediaPath": "https://res.cloudinary.com/your-cloud/image2.png",
        "mediaType": "image"
      }
    ],
    "templateId": "quote",
    "userId": "68cabd1ac525323515ca9d06",
    "ratio": "16:9",
    "musicUrl": "https://www.jamendo.com/track/123456/preview",
    "musicTrimStart": 0,
    "musicTrimEnd": 30
  }'
```

### Example Request (JavaScript/Fetch)

```javascript
const response = await fetch('/api/create-video', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
  },
  body: JSON.stringify({
    files: [
      {
        mediaPath: 'https://res.cloudinary.com/your-cloud/image1.jpg',
        mediaType: 'image'
      },
      {
        mediaPath: 'https://res.cloudinary.com/your-cloud/image2.png',
        mediaType: 'image'
      },
      {
        mediaPath: 'https://res.cloudinary.com/your-cloud/video1.mp4',
        mediaType: 'video'
      }
    ],
    templateId: 'quote',
    userId: '68cabd1ac525323515ca9d06',
    ratio: '16:9',
    musicUrl: 'https://www.jamendo.com/track/123456/preview',
    musicTrimStart: 0,
    musicTrimEnd: 30
  })
});

const data = await response.json();
console.log(data);
```

### Success Response (200 OK)

```json
{
  "success": true,
  "data": {
    "response": {
      "id": "abc123def456",
      "status": "queued",
      "url": null
    },
    "message": "Video render job created"
  }
}
```

**Response Fields:**
- `data.response.id`: Shotstack render ID (use this to check render status)
- `data.response.status`: Initial status (usually "queued")
- `data.response.url`: Video URL (null initially, will be populated when render completes)

### Error Responses

**400 Bad Request - Missing userId**
```json
{
  "success": false,
  "message": "UserId is required"
}
```

**400 Bad Request - Missing templateId**
```json
{
  "success": false,
  "message": "TemplateId is required"
}
```

**400 Bad Request - No files**
```json
{
  "success": false,
  "message": "No files provided"
}
```

**404 Not Found - User not found**
```json
{
  "success": false,
  "message": "User not found"
}
```

**404 Not Found - Template not found**
```json
{
  "success": false,
  "message": "Template not found"
}
```

**500 Internal Server Error**
```json
{
  "success": false,
  "message": "Error rendering video"
}
```

---

## 3. Check Video Render Status

After creating a video, you need to poll this endpoint to check when the video is ready.

### Endpoint
```
POST /api/render-status
```

### Request Body
```json
{
  "renderId": "abc123def456"
}
```

### Success Response
```json
{
  "status": "done",
  "url": "https://shotstack-api-delivery.s3.amazonaws.com/abc123def456.mp4"
}
```

**Status Values:**
- `queued`: Video is in the render queue
- `rendering`: Video is being rendered
- `done`: Video is ready (URL will be available)
- `failed`: Video rendering failed

---

## Complete Workflow Example

### Step 1: Upload Media
```javascript
// Upload photos for template "quote"
const formData = new FormData();
formData.append('files', photo1);
formData.append('files', photo2);
formData.append('files', photo3);

const uploadRes = await fetch(
  '/api/gallery/quote/68cabd1ac525323515ca9d06',
  { method: 'POST', body: formData }
);

const uploadData = await uploadRes.json();
console.log('Uploaded media:', uploadData.media);
```

### Step 2: Generate Video
```javascript
// Use the uploaded media to create video
const videoRes = await fetch('/api/create-video', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    files: uploadData.media.map(m => ({
      mediaPath: m.mediaPath,
      mediaType: m.mediaType
    })),
    templateId: 'quote',
    userId: '68cabd1ac525323515ca9d06',
    ratio: '16:9'
  })
});

const videoData = await videoRes.json();
const renderId = videoData.data.response.id;
console.log('Render ID:', renderId);
```

### Step 3: Check Status (Poll)
```javascript
// Poll until video is ready
let status = 'queued';
let videoUrl = null;

while (status !== 'done' && status !== 'failed') {
  await new Promise(resolve => setTimeout(resolve, 5000)); // Wait 5 seconds
  
  const statusRes = await fetch('/api/render-status', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ renderId })
  });
  
  const statusData = await statusRes.json();
  status = statusData.status;
  videoUrl = statusData.url;
  
  console.log('Status:', status);
}

if (status === 'done') {
  console.log('Video URL:', videoUrl);
} else {
  console.error('Video rendering failed');
}
```

---

## Notes

1. **Template IDs**: Available template IDs can be found in `/public/json/templates` or by checking the template selection page.

2. **Media URLs**: All media must be accessible via public URLs. The API uploads to Cloudinary and returns secure URLs.

3. **Video Rendering**: Video rendering is asynchronous. The initial response returns a render ID that you must poll to get the final video URL.

4. **Music Trimming**: If `musicTrimStart` and `musicTrimEnd` are provided, only that segment of the music will be used in the video.

5. **Aspect Ratios**: 
   - `16:9`: Landscape (default)
   - `9:16`: Portrait (for mobile/social media)

6. **Rate Limiting**: Be mindful of API rate limits when uploading multiple files or generating multiple videos.

