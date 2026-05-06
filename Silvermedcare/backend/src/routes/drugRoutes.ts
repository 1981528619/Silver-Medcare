import express from 'express';
import { handleDrugInteraction } from '../controllers/drugController';

const router = express.Router();

router.post('/interaction', handleDrugInteraction);

export default router;