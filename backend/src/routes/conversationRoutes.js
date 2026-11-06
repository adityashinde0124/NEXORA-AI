import { Router } from 'express';
import {
  listConversations,
  getConversation,
  createConversation,
  updateConversation,
  deleteConversation,
  clearAllConversations,
} from '../controllers/conversationController.js';

const router = Router();

router.get('/', listConversations);
router.post('/', createConversation);
router.delete('/', clearAllConversations);

router.get('/:id', getConversation);
router.patch('/:id', updateConversation);
router.delete('/:id', deleteConversation);

export default router;

