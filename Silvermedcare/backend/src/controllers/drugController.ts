import express from 'express';
import { drugInteractionService } from '../services/drugInteractionService';
import { ServiceError } from '../utils/serviceError';

export const handleDrugInteraction = async (req: express.Request, res: express.Response) => {
  try {
    const { drug1, drug2 } = req.body;

    if (!drug1 || !drug2) {
      return res.status(400).json({ error: '请提供两种药物名称。' });
    }

    const result = await drugInteractionService.checkInteraction(drug1, drug2);
    return res.status(200).json(result);
  } catch (error) {
    console.error('Drug interaction handler error:', error);
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    return res.status(500).json({ error: '服务器内部错误。' });
  }
};
