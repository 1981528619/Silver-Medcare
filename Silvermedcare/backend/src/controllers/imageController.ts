import express from 'express';
import fs from 'fs';
import { medicalModelService } from '../services/medicalModelService';
import { visionService } from '../services/visionService';
import { ServiceError } from '../utils/serviceError';

export const handleImageRecognition = async (req: express.Request, res: express.Response) => {
  const imagePath = req.file?.path;

  try {
    if (!imagePath) {
      return res.status(400).json({ error: '请上传图片。' });
    }

    const imageData = fs.readFileSync(imagePath);
    const base64Image = imageData.toString('base64');
    const recognitionResult = await visionService.recognizeDrug(base64Image);
    const instructions = await medicalModelService.generateDrugInstructions(recognitionResult.drugName);

    return res.status(200).json({
      drugName: recognitionResult.drugName,
      instructions,
    });
  } catch (error: any) {
    console.error('Image recognition handler error:', error);
    if (error instanceof ServiceError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    return res.status(500).json({
      error: error.message || '服务器内部错误。',
    });
  } finally {
    if (imagePath && fs.existsSync(imagePath)) {
      fs.unlinkSync(imagePath);
    }
  }
};
