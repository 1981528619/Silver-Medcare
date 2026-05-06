import express from 'express';
import multer from 'multer';
import { handleImageRecognition } from '../controllers/imageController';

const router = express.Router();
const upload = multer({
  dest: 'uploads/',
  fileFilter: (_req, file, callback) => {
    if (!file.mimetype.startsWith('image/')) {
      callback(new Error('仅支持上传图片文件'));
      return;
    }

    callback(null, true);
  },
});

router.post('/recognize', upload.single('image'), handleImageRecognition);

export default router;
