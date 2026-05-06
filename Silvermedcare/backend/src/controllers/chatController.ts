import express from 'express';
import { medicalModelService } from '../services/medicalModelService';
import { ServiceError } from '../utils/serviceError';

export const handleChat = async (req: express.Request, res: express.Response) => {
  try {
    const { message } = req.body;

    if (!message) {
      return res.status(400).json({ error: '请提供消息内容。' });
    }

    const response = await medicalModelService.sendMessage(message);
    return res.status(200).json({ response });
  } catch (error) {
    console.error('Chat handler error:', error);
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    return res.status(500).json({ error: '服务器内部错误。' });
  }
};
