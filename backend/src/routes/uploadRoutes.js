import { Router } from 'express';
import { uploadMiddleware, handleFileUpload } from '../controllers/uploadController.js';

const router = Router();

router.post('/', (req, res, next) => {
  uploadMiddleware(req, res, (err) => {
    if (err) {
      return res.status(400).json({ success: false, error: err.message });
    }
    handleFileUpload(req, res, next);
  });
});

export default router;

