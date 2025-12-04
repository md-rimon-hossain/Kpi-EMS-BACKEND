import { Router } from 'express';
import { chatbotController } from './chatbot.controller';
import { authenticate } from '../../middlewares/auth.middleware';

const router = Router();

// All chatbot routes require authentication
router.use(authenticate);

// Send message to chatbot
router.post('/message', (req, res, next) =>
  chatbotController.sendMessage(req, res, next)
);

// Get quick suggestions
router.get('/suggestions', (req, res, next) =>
  chatbotController.getQuickSuggestions(req, res, next)
);

// Get user context
router.get('/context', (req, res, next) =>
  chatbotController.getUserContext(req, res, next)
);

export default router;
