import './config/env';
import cors from 'cors';
import express from 'express';
import chatRoutes from './routes/chatRoutes';
import drugRoutes from './routes/drugRoutes';
import imageRoutes from './routes/imageRoutes';

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/chat', chatRoutes);
app.use('/api/image', imageRoutes);
app.use('/api/drug', drugRoutes);

app.get('/api/health', (_req, res) => {
  res.status(200).json({ status: 'ok' });
});

app.use((error: Error, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error.message === '仅支持上传图片文件') {
    return res.status(400).json({ error: error.message });
  }

  console.error('未处理的服务器错误:', error);
  return res.status(500).json({ error: '服务器内部错误' });
});

app.listen(PORT, () => {
  console.log(`服务器运行在 http://localhost:${PORT}`);
});
