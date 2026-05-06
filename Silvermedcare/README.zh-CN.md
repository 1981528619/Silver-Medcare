# Silver Medcare

Silver Medcare 是一个面向医疗健康场景的全栈 AI 助手示例项目，提供健康问答、药品图片识别和药物相互作用查询能力。

## 项目特性

- 基于医疗领域大模型流程的健康问答
- 支持上传药品图片进行识别
- 支持输入两种药物名称进行联用风险查询
- 前后端分离，便于本地开发和独立部署

## 技术栈

- 前端：React、Vite、TypeScript、Tailwind CSS
- 后端：Node.js、Express、TypeScript
- 模型服务：兼容 DashScope 的文本与视觉接口

## 目录结构

```text
Silvermedcare/
|- backend/          Express + TypeScript 后端
|- frontend/         React + Vite 前端
|- start.bat         Windows 本地启动脚本
|- test.png          测试图片示例
`- README.md
```

## 快速开始

### 1. 安装依赖

前端：

```bash
cd frontend
npm install
```

后端：

```bash
cd backend
npm install
```

### 2. 配置环境变量

后端：

```bash
copy backend\.env.example backend\.env
```

然后在 `backend/.env` 中填写以下配置：

- `BAILIAN_APP_ID`
- `BAILIAN_APP_URL`
- `BAILIAN_API_KEY`
- `BAILIAN_WORKSPACE_ID`（按你的 DashScope 配置决定是否需要）
- `VISION_API_KEY`
- `VISION_API_URL`
- `VISION_MODEL`
- `PORT`

前端：

```bash
copy frontend\.env.example frontend\.env
```

本地开发建议配置：

```env
VITE_DEV_API_PROXY_TARGET=http://localhost:8000
VITE_API_BASE_URL=
```

### 3. 启动项目

方式一：直接运行 Windows 启动脚本

```bat
start.bat
```

方式二：手动分别启动前后端

前端：

```bash
cd frontend
npm run dev -- --port 3000 --host 0.0.0.0
```

后端：

```bash
cd backend
npm run build
npm run start
```

默认本地地址：

- 前端：[http://localhost:3000](http://localhost:3000)
- 后端：[http://localhost:8000](http://localhost:8000)

## 构建

前端：

```bash
cd frontend
npm run build
```

后端：

```bash
cd backend
npm run build
```

## API 概览

- `GET /api/health`：健康检查
- `POST /api/chat`：医疗问答
- `POST /api/image/recognize`：药品图片识别
- `POST /api/drug/interaction`：药物相互作用查询

### `POST /api/chat` 请求示例

```json
{
  "message": "高血压患者在日常饮食中要注意什么？"
}
```

### `POST /api/drug/interaction` 请求示例

```json
{
  "drug1": "阿司匹林",
  "drug2": "布洛芬"
}
```

返回示例：

```json
{
  "canTakeTogether": false,
  "message": "两者同服可能增加胃肠道刺激和出血风险。"
}
```

## 说明

- 这是一个演示项目，不应被视为医学诊断或处方建议。
- 模型生成结果可能存在误差或不完整，真实医疗场景中需要谨慎核验。
- 发布到 GitHub 前，不要提交真实的 API Key、密钥或部署凭据。

## 发布前检查

- 本地开发前先复制 `.env.example` 文件
- 确保 `dist`、日志、上传目录和缓存文件不进入版本控制
- 发布前确认已经替换所有私人密钥
- 如果希望他人复用代码，请保留或调整许可证
