import { Router } from 'express';
import { chatStreamController } from '../controllers/chatController.js';

const router = Router();

router.post('/stream', chatStreamController);
router.post('/', chatStreamController); // Alias

export default router;

