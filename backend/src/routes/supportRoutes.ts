import { Router } from 'express';
import {
  createTicket, getMyTickets, getAllTickets, updateTicket,
  getArticles, getArticleBySlug, createArticle, seedKnowledgeBase,
  getChatMessages, getChatUsers
} from '../controllers/supportController';
import { authenticateJWT, checkAdmin } from '../middleware/auth';

const router = Router();

// ─── Support Tickets ──────────────────────────────────────
router.post('/tickets', authenticateJWT, createTicket);
router.get('/tickets/my', authenticateJWT, getMyTickets);
router.get('/tickets', authenticateJWT, checkAdmin, getAllTickets);
router.patch('/tickets/:id', authenticateJWT, checkAdmin, updateTicket);

// ─── Knowledge Base ───────────────────────────────────────
router.get('/knowledge', authenticateJWT, getArticles);
router.post('/knowledge/seed', authenticateJWT, checkAdmin, seedKnowledgeBase);
router.post('/knowledge', authenticateJWT, checkAdmin, createArticle);
router.get('/knowledge/:slug', authenticateJWT, getArticleBySlug);

// ─── Chat ─────────────────────────────────────────────────
router.get('/chat', authenticateJWT, getChatMessages);
router.get('/chat/users', authenticateJWT, checkAdmin, getChatUsers);
router.get('/chat/:userId', authenticateJWT, checkAdmin, getChatMessages);

export default router;
