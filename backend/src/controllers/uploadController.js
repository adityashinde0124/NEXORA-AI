import multer from 'multer';
import pdfParse from 'pdf-parse';

// Configure multer memory storage
const storage = multer.memoryStorage();

// Allowed MIME types
const ALLOWED_MIME_TYPES = [
  'image/png',
  'image/jpeg',
  'image/jpg',
  'image/webp',
  'application/pdf',
  'text/plain',
  'text/markdown',
  'text/csv',
  'application/json',
];

export const uploadMiddleware = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB maximum
  },
  fileFilter: (req, file, cb) => {
    if (ALLOWED_MIME_TYPES.includes(file.mimetype) || file.originalname.match(/\.(txt|md|csv|json|pdf|png|jpg|jpeg|webp)$/i)) {
      cb(null, true);
    } else {
      cb(new Error(`Unsupported file type: ${file.mimetype}. Allowed types: PDF, Images (PNG, JPG, WEBP), and Text files.`));
    }
  },
}).single('file');

export const handleFileUpload = async (req, res, next) => {
  if (!req.file) {
    return res.status(400).json({ success: false, error: 'No file uploaded' });
  }

  const { originalname, mimetype, size, buffer } = req.file;

  try {
    let extractedText = '';
    let inlineData = null;
    let previewUrl = null;

    if (mimetype.startsWith('image/')) {
      const base64Data = buffer.toString('base64');
      inlineData = {
        mimeType: mimetype,
        data: base64Data,
      };
      previewUrl = `data:${mimetype};base64,${base64Data}`;
    } else if (mimetype === 'application/pdf' || originalname.endsWith('.pdf')) {
      const pdfData = await pdfParse(buffer);
      extractedText = pdfData.text.trim();
    } else {
      // Plain text, markdown, CSV, json
      extractedText = buffer.toString('utf-8');
    }

    res.json({
      success: true,
      data: {
        name: originalname,
        mimeType: mimetype,
        size: size,
        previewUrl,
        extractedText: extractedText.length > 50000 ? extractedText.substring(0, 50000) + '\n...[Content truncated for token safety]' : extractedText,
        inlineData,
      },
    });
  } catch (error) {
    console.error('File parsing error:', error);
    res.status(500).json({
      success: false,
      error: `Failed to process uploaded file: ${error.message}`,
    });
  }
};

