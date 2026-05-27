import express from 'express';
import { getAISuggestions } from '../controllers/aiController';
import { protect } from '../middleware/authMiddleware';

const router = express.Router();

router.get('/suggest', protect, getAISuggestions);

export default router;
