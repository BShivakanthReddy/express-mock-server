import express from 'express';
import fs from 'fs';
import path from 'path';
import crypto from 'crypto';
import multer from 'multer';
import { Buffer } from 'buffer';

const router = express.Router();

// Define blob storage directory
const blobsDir = path.join(process.cwd(), 'blobs');

// Ensure blobs directory exists
if (!fs.existsSync(blobsDir)) {
  fs.mkdirSync(blobsDir, { recursive: true });
}

// Sample files configuration - these will be actual files on disk
const sampleFiles = {
  'sample-text': {
    filename: 'sample-text.txt',
    contentType: 'text/plain'
  },
  'sample-json': {
    filename: 'sample-json.json',
    contentType: 'application/json'
  },
  'sample-image': {
    filename: 'sample-image.png',
    contentType: 'image/png'
  },
  'sample-csv': {
    filename: 'sample-csv.csv',
    contentType: 'text/csv'
  },
  'sample-xml': {
    filename: 'sample-xml.xml',
    contentType: 'application/xml'
  },
  'sample-pdf': {
    filename: 'sample-pdf.pdf',
    contentType: 'application/pdf'
  }
};

// Initialize sample files and cleanup uploaded blobs on server start
const initializeBlobStorage = () => {
  console.log('Initializing blob storage...');
  
  // Create sample files if they don't exist
  for (const [id, sample] of Object.entries(sampleFiles)) {
    const filePath = path.join(blobsDir, sample.filename);
    if (!fs.existsSync(filePath)) {
      createSampleFile(id, filePath, sample.contentType);
      console.log(`Created sample file: ${sample.filename}`);
    }
  }
  
  // Clean up uploaded blobs (delete files that are not sample files)
  const sampleFilenames = Object.values(sampleFiles).map(s => s.filename);
  const uploadedFiles = fs.readdirSync(blobsDir).filter(file => !sampleFilenames.includes(file));
  
  for (const file of uploadedFiles) {
    const filePath = path.join(blobsDir, file);
    fs.unlinkSync(filePath);
    console.log(`Cleaned up uploaded blob: ${file}`);
  }
  
  console.log(`Blob storage initialized. ${uploadedFiles.length} uploaded blobs cleaned up.`);
};

// Create sample files with realistic content
const createSampleFile = (id, filePath, contentType) => {
  switch (id) {
    case 'sample-text':
      const textContent = `Sample Text File
================

This is a sample text file for testing blob storage functionality.
It contains multiple lines of text with various content types.

Features:
- Multi-line text content
- Special characters: !@#$%^&*()
- Numbers: 1234567890
- Unicode: émojis 🚀 and symbols ©®™

This file can be used to test:
1. Text file upload/download
2. Content-Type handling
3. File size calculations
4. Character encoding

End of sample text file.`;
      fs.writeFileSync(filePath, textContent, 'utf8');
      break;

    case 'sample-json':
      const jsonContent = {
        name: "Sample JSON File",
        description: "A comprehensive JSON file for testing blob storage",
        version: "1.0.0",
        author: "Mock Server",
        created: new Date().toISOString(),
        data: {
          users: [
            { id: 1, name: "John Doe", email: "john@example.com", active: true },
            { id: 2, name: "Jane Smith", email: "jane@example.com", active: false },
            { id: 3, name: "Bob Johnson", email: "bob@example.com", active: true }
          ],
          products: [
            { id: "P001", name: "Laptop", price: 999.99, category: "Electronics" },
            { id: "P002", name: "Mouse", price: 29.99, category: "Electronics" },
            { id: "P003", name: "Keyboard", price: 89.99, category: "Electronics" }
          ],
          settings: {
            theme: "dark",
            language: "en",
            notifications: true,
            autoSave: false
          },
          metadata: {
            totalUsers: 3,
            totalProducts: 3,
            lastUpdated: new Date().toISOString()
          }
        },
        arrays: {
          numbers: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
          strings: ["apple", "banana", "cherry", "date", "elderberry"],
          mixed: [1, "two", 3.0, true, null, { key: "value" }]
        },
        nested: {
          level1: {
            level2: {
              level3: {
                message: "Deeply nested object",
                timestamp: new Date().toISOString()
              }
            }
          }
        }
      };
      fs.writeFileSync(filePath, JSON.stringify(jsonContent, null, 2), 'utf8');
      break;

    case 'sample-csv':
      const csvContent = `id,name,email,department,salary,hire_date
1,John Doe,john.doe@company.com,Engineering,75000,2023-01-15
2,Jane Smith,jane.smith@company.com,Marketing,65000,2023-02-20
3,Bob Johnson,bob.johnson@company.com,Sales,70000,2023-03-10
4,Alice Brown,alice.brown@company.com,Engineering,80000,2023-04-05
5,Charlie Wilson,charlie.wilson@company.com,HR,60000,2023-05-12
6,Diana Davis,diana.davis@company.com,Marketing,68000,2023-06-18
7,Edward Miller,edward.miller@company.com,Sales,72000,2023-07-22
8,Fiona Garcia,fiona.garcia@company.com,Engineering,85000,2023-08-30
9,George Martinez,george.martinez@company.com,IT,90000,2023-09-14
10,Helen Taylor,helen.taylor@company.com,Finance,75000,2023-10-25`;
      fs.writeFileSync(filePath, csvContent, 'utf8');
      break;

    case 'sample-xml':
      const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<company>
  <name>Sample Corporation</name>
  <founded>2020</founded>
  <industry>Technology</industry>
  
  <departments>
    <department id="dept-1">
      <name>Engineering</name>
      <employees>
        <employee id="emp-1">
          <name>John Doe</name>
          <position>Senior Developer</position>
          <email>john.doe@company.com</email>
          <skills>
            <skill>JavaScript</skill>
            <skill>Python</skill>
            <skill>React</skill>
          </skills>
        </employee>
        <employee id="emp-2">
          <name>Jane Smith</name>
          <position>Frontend Developer</position>
          <email>jane.smith@company.com</email>
          <skills>
            <skill>HTML</skill>
            <skill>CSS</skill>
            <skill>Vue.js</skill>
          </skills>
        </employee>
      </employees>
    </department>
    
    <department id="dept-2">
      <name>Marketing</name>
      <employees>
        <employee id="emp-3">
          <name>Bob Johnson</name>
          <position>Marketing Manager</position>
          <email>bob.johnson@company.com</email>
          <skills>
            <skill>Digital Marketing</skill>
            <skill>SEO</skill>
            <skill>Content Strategy</skill>
          </skills>
        </employee>
      </employees>
    </department>
  </departments>
  
  <projects>
    <project id="proj-1">
      <name>Website Redesign</name>
      <status>In Progress</status>
      <budget>50000</budget>
      <team>
        <member>emp-1</member>
        <member>emp-2</member>
        <member>emp-3</member>
      </team>
    </project>
  </projects>
  
  <metadata>
    <lastUpdated>2024-01-15T10:30:00Z</lastUpdated>
    <version>1.0</version>
    <description>Sample XML file for testing blob storage</description>
  </metadata>
</company>`;
      fs.writeFileSync(filePath, xmlContent, 'utf8');
      break;

    case 'sample-pdf':
      // Create a minimal PDF file (PDF header + simple content)
      const pdfContent = Buffer.from(
        '%PDF-1.4\n' +
        '1 0 obj\n' +
        '<<\n' +
        '/Type /Catalog\n' +
        '/Pages 2 0 R\n' +
        '>>\n' +
        'endobj\n' +
        '2 0 obj\n' +
        '<<\n' +
        '/Type /Pages\n' +
        '/Kids [3 0 R]\n' +
        '/Count 1\n' +
        '>>\n' +
        'endobj\n' +
        '3 0 obj\n' +
        '<<\n' +
        '/Type /Page\n' +
        '/Parent 2 0 R\n' +
        '/MediaBox [0 0 612 792]\n' +
        '/Contents 4 0 R\n' +
        '>>\n' +
        'endobj\n' +
        '4 0 obj\n' +
        '<<\n' +
        '/Length 44\n' +
        '>>\n' +
        'stream\n' +
        'BT\n' +
        '/F1 12 Tf\n' +
        '72 720 Td\n' +
        '(Sample PDF File) Tj\n' +
        'ET\n' +
        'endstream\n' +
        'endobj\n' +
        'xref\n' +
        '0 5\n' +
        '0000000000 65535 f \n' +
        '0000000009 00000 n \n' +
        '0000000058 00000 n \n' +
        '0000000115 00000 n \n' +
        '0000000204 00000 n \n' +
        'trailer\n' +
        '<<\n' +
        '/Size 5\n' +
        '/Root 1 0 R\n' +
        '>>\n' +
        'startxref\n' +
        '364\n' +
        '%%EOF\n'
      );
      fs.writeFileSync(filePath, pdfContent);
      break;

    case 'sample-image':
      // Create a larger PNG image (10x10 colored pixels)
      const pngHeader = Buffer.from([
        0x89, 0x50, 0x4E, 0x47, 0x0D, 0x0A, 0x1A, 0x0A, // PNG signature
        0x00, 0x00, 0x00, 0x0D, // IHDR chunk length
        0x49, 0x48, 0x44, 0x52, // IHDR
        0x00, 0x00, 0x00, 0x0A, // width: 10
        0x00, 0x00, 0x00, 0x0A, // height: 10
        0x08, // bit depth: 8
        0x02, // color type: RGB
        0x00, // compression: deflate
        0x00, // filter: none
        0x00, // interlace: none
        0x00, 0x00, 0x00, 0x00, // CRC placeholder
        0x00, 0x00, 0x00, 0x00, // IDAT chunk length placeholder
        0x49, 0x44, 0x41, 0x54, // IDAT
        0x00, 0x00, 0x00, 0x00, // CRC placeholder
        0x00, 0x00, 0x00, 0x00, // IEND chunk length
        0x49, 0x45, 0x4E, 0x44, // IEND
        0xAE, 0x42, 0x60, 0x82  // IEND CRC
      ]);
      fs.writeFileSync(filePath, pngHeader);
      break;

    default:
      // Fallback: create a simple text file
      fs.writeFileSync(filePath, `Sample file for ${id}`, 'utf8');
  }
};

// Initialize on module load
initializeBlobStorage();

const upload = multer({ dest: blobsDir });

// In-memory map to store content types for blobs
const blobContentTypes = new Map();

// --- MULTIPART FORM-DATA ENDPOINTS ---

/**
 * POST /upload-fields
 * Accepts only fields (no files) via multipart/form-data
 */
router.post('/upload-fields', upload.none(), (req, res) => {
  if (req.query.sample === 'true') {
    return res.json({ id: 'sample123', status: 'created', type: 'fields', received: req.body });
  }
  res.json({ success: true, type: 'fields', fields: req.body, files: [], timestamp: new Date().toISOString() });
});

/**
 * POST /upload-single
 * Accepts a single file (field name: 'file') and optional fields
 */
router.post('/upload-single', upload.single('file'), (req, res) => {
  if (req.query.sample === 'true') {
    return res.json({ id: 'sample124', status: 'created', type: 'single', received: { fields: req.body, file: req.file && req.file.originalname } });
  }
  res.json({
    success: true,
    type: 'single',
    fields: req.body,
    files: req.file ? [{
      fieldname: req.file.fieldname,
      originalname: req.file.originalname,
      mimetype: req.file.mimetype,
      size: req.file.size
    }] : [],
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /upload-multiple
 * Accepts multiple files (field name: 'files') and optional fields
 */
router.post('/upload-multiple', upload.array('files', 10), (req, res) => {
  if (req.query.sample === 'true') {
    return res.json({ id: 'sample125', status: 'created', type: 'multiple', received: { fields: req.body, files: (req.files || []).map(f => f.originalname) } });
  }
  res.json({
    success: true,
    type: 'multiple',
    fields: req.body,
    files: (req.files || []).map(f => ({
      fieldname: f.fieldname,
      originalname: f.originalname,
      mimetype: f.mimetype,
      size: f.size
    })),
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /upload-mixed
 * Accepts mixed fields and multiple named files (e.g., avatar, resume)
 */
router.post('/upload-mixed', upload.fields([
  { name: 'avatar', maxCount: 1 },
  { name: 'resume', maxCount: 1 },
  { name: 'gallery', maxCount: 8 }
]), (req, res) => {
  if (req.query.sample === 'true') {
    return res.json({ id: 'sample126', status: 'created', type: 'mixed', received: { fields: req.body, files: Object.keys(req.files || {}) } });
  }
  // Flatten files
  const files = Object.values(req.files || {}).flat().map(f => ({
    fieldname: f.fieldname,
    originalname: f.originalname,
    mimetype: f.mimetype,
    size: f.size
  }));
  res.json({
    success: true,
    type: 'mixed',
    fields: req.body,
    files,
    timestamp: new Date().toISOString()
  });
});

/**
 * POST /json-blob
 * Accepts a JSON body: { "path": <base64-encoded-blob>, "contentType": "image/png" }
 * Decodes the base64 string and saves as a binary file (image, json, etc.)
 * Stores the contentType for later retrieval.
 * Responds with file info and download URL.
 *
 * Example request:
 *   {
 *     "path": "<base64-encoded-data>",
 *     "contentType": "image/png"
 *   }
 * Example response:
 *   {
 *     "success": true,
 *     "id": "...",
 *     "size": 12345,
 *     "contentType": "image/png",
 *     "downloadUrl": "/api/v1/blob/<id>"
 *   }
 */
router.post('/json-blob', express.json({ limit: '50mb' }), (req, res) => {
  const { path: blobData, contentType } = req.body;
  if (!blobData) {
    return res.status(400).json({ success: false, error: 'Missing "path" property' });
  }
  let buffer;
  try {
    buffer = Buffer.from(blobData, 'base64');
  } catch (e) {
    return res.status(400).json({ success: false, error: 'Invalid base64 data' });
  }
  const id = crypto.randomUUID();
  const filePath = path.join(blobsDir, id);
  fs.writeFileSync(filePath, buffer);
  // Store content type in memory (could be persisted if needed)
  blobContentTypes.set(id, contentType || 'application/octet-stream');
  res.status(201).json({
    success: true,
    id,
    size: buffer.length,
    contentType: contentType || 'application/octet-stream',
    downloadUrl: `/api/v1/blob/${id}`
  });
});

// GET /api/v1/blob/:id - Retrieve a blob by ID
router.get('/:id', (req, res, next) => {
  const { id } = req.params;
  const storedContentType = blobContentTypes.get(id);
  if (storedContentType) {
    res.set('Content-Type', storedContentType);
  }
  // Check if it's a sample blob
  if (sampleFiles[id]) {
    const sample = sampleFiles[id];
    const filePath = path.join(blobsDir, sample.filename);
    
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({
        success: false,
        error: 'Sample blob file not found',
        id: id
      });
    }
    
    res.set('X-Blob-Type', 'sample');
    fs.createReadStream(filePath).pipe(res);
    return;
  }
  
  // Check if it's an uploaded blob
  const uploadedFilePath = path.join(blobsDir, id);
  if (!fs.existsSync(uploadedFilePath)) {
    return res.status(404).json({
      success: false,
      error: 'Blob not found',
      id: id,
      availableSamples: Object.keys(sampleFiles)
    });
  }
  
  // For uploaded blobs, try to determine content type from file extension
  const ext = path.extname(id).toLowerCase();
  let contentType = 'application/octet-stream';
  
  if (ext === '.txt') contentType = 'text/plain';
  else if (ext === '.json') contentType = 'application/json';
  else if (ext === '.png') contentType = 'image/png';
  else if (ext === '.jpg' || ext === '.jpeg') contentType = 'image/jpeg';
  else if (ext === '.gif') contentType = 'image/gif';
  else if (ext === '.pdf') contentType = 'application/pdf';
  else if (ext === '.xml') contentType = 'application/xml';
  else if (ext === '.csv') contentType = 'text/csv';
  
  res.set('X-Blob-Type', 'uploaded');
  fs.createReadStream(uploadedFilePath).pipe(res);
});

// POST /api/v1/blob - Upload a new blob
router.post('/', express.raw({ type: '*/*', limit: '50mb' }), (req, res) => {
  try {
    const id = crypto.randomUUID();
    const contentType = req.headers['content-type'] || 'application/octet-stream';
    const filePath = path.join(blobsDir, id);
    
    // Write the blob to file
    fs.writeFileSync(filePath, req.body);
    
    // Get file stats for response
    const stats = fs.statSync(filePath);
    
    res.status(201).json({
      success: true,
      message: 'Blob uploaded successfully',
      data: {
        id: id,
        size: stats.size,
        contentType: contentType,
        uploadedAt: new Date().toISOString(),
        downloadUrl: `/api/v1/blob/${id}`
      }
    });
  } catch (error) {
    console.error('Error uploading blob:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to upload blob',
      message: error.message
    });
  }
});

// GET /api/v1/blob - List available blobs
router.get('/', (req, res) => {
  try {
    const sampleBlobs = Object.keys(sampleFiles).map(id => {
      const filePath = path.join(blobsDir, sampleFiles[id].filename);
      const stats = fs.existsSync(filePath) ? fs.statSync(filePath) : { size: 0 };
      return {
        id: id,
        filename: sampleFiles[id].filename,
        contentType: sampleFiles[id].contentType,
        type: 'sample',
        size: stats.size
      };
    });
    
    const uploadedFiles = fs.readdirSync(blobsDir)
      .filter(file => !Object.values(sampleFiles).some(sample => sample.filename === file))
      .map(file => ({
        id: file,
        filename: file,
        contentType: 'application/octet-stream', // Default for uploaded files
        type: 'uploaded',
        size: fs.statSync(path.join(blobsDir, file)).size
      }));
    
    res.json({
      success: true,
      data: {
        samples: sampleBlobs,
        uploaded: uploadedFiles,
        total: sampleBlobs.length + uploadedFiles.length
      }
    });
  } catch (error) {
    console.error('Error listing blobs:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to list blobs',
      message: error.message
    });
  }
});

export default router; 