import { Router } from 'express';
import * as controller from '../controllers/clearing-house.controller';

const router = Router();

// Liveness probe — always 200 if the process is running (no DB dependency)
router.get('/live', controller.liveCheck);

// Readiness / health check — 200 only when DB is reachable
router.get('/health', controller.healthCheck);

// Clearing house entries
router.post('/entries', controller.createEntry);
router.get('/entries', controller.listEntries);
router.get('/entries/:id', controller.getEntryById);

// Full event trail for a specific EDC transaction
router.get('/transactions/:transactionId', controller.getTransactionHistory);

export default router;
