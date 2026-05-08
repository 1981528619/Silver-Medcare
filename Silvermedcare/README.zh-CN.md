# Silver Medcare

Silver Medcare 现已调整为纯前端医疗 AI 演示项目。浏览器会直接请求兼容 DashScope 的文本与视觉模型，用于健康问答、药品图片识别和药物相互作用查询。

## 项目特性

- 基于浏览器直连模型的医疗健康问答
- 支持上传药品图片进行识别
- 支持输入两种药物名称进行联用风险查询
- 前端可直接部署到静态网站，无运行时后端依赖

## 技术栈

- 前端：React、Vite、TypeScript、Tailwind CSS
- 模型服务：兼容 DashScope 的文本与视觉接口

## 目录结构

```text
Silvermedcare/
|- backend/          历史后端代码，纯前端部署时不再需要
|- frontend/         React + Vite 前端
|- start.bat         Windows 本地启动脚本
|- test.png          测试图片示例
`- README.md
```

## 快速开始

### 1. 安装依赖

```bash
cd frontend
npm install
```

### 2. 配置环境变量

```bash
copy frontend\.env.example frontend\.env
```

在 `frontend/.env` 中填写：

```env
VITE_BAILIAN_APP_ID=
VITE_BAILIAN_APP_URL=
VITE_BAILIAN_API_KEY=
VITE_BAILIAN_WORKSPACE_ID=
VITE_VISION_API_KEY=
VITE_VISION_API_URL=https://dashscope.aliyuncs.com/compatible-mode/v1
VITE_VISION_MODEL=qwen3.6-flash
```

说明：

- `VITE_BAILIAN_APP_ID` 和 `VITE_BAILIAN_APP_URL` 二选一即可。
- `VITE_BAILIAN_API_KEY` 用于文本问答和药物联用分析。
- `VITE_VISION_API_KEY` 用于图片识别。
- 这些变量会被打包进前端产物，用户在浏览器侧可以看到。

### 3. 本地运行

```bash
cd frontend
npm run dev -- --port 3000 --host 0.0.0.0
```

默认地址：

- 前端：[http://localhost:3000](http://localhost:3000)

## 构建

```bash
cd frontend
npm run build
```

构建后的静态文件位于 `frontend/dist`，可以部署到 Vercel、Netlify、GitHub Pages 或任意静态托管平台。

## 部署建议

### Vercel

1. 导入仓库
2. Root Directory 选择 `frontend`
3. Build Command 填 `npm run build`
4. Output Directory 填 `dist`
5. 在环境变量中填写：
   `VITE_BAILIAN_APP_ID`
   `VITE_BAILIAN_APP_URL`
   `VITE_BAILIAN_API_KEY`
   `VITE_BAILIAN_WORKSPACE_ID`
   `VITE_VISION_API_KEY`
   `VITE_VISION_API_URL`
   `VITE_VISION_MODEL`

### Netlify

1. 导入仓库
2. Base directory 选择 `frontend`
3. Build command 填 `npm run build`
4. Publish directory 填 `dist`
5. 在站点环境变量中填写与上面相同的 `VITE_*` 配置

### GitHub Pages

不推荐直接用 GitHub Pages 部署当前版本，因为它通常仍需要你在本地先完成构建，而你这台机器当前 Node 环境存在 `spawn EPERM` 问题。

## 说明

- 这是一个演示项目，不应被视为医学诊断或处方建议。
- 模型生成结果可能存在误差或不完整，真实医疗场景中需要谨慎核验。
- 纯前端部署会暴露 API Key，仅适合演示、测试或低风险场景。
- 如果本地执行 `npm run dev` 或 `npm run build` 报 `spawn EPERM`，通常不是项目代码问题，而是当前机器上的 Node 运行环境禁止 Node 再启动子进程，Vite/esbuild 因此无法运行。

## 发布前检查

- 本地开发前先复制 `.env.example`
- 除非你明确要提交构建产物，否则不要把 `dist` 提交到版本库
- 发布前替换掉任何暴露过的演示密钥
- 如果要用于生产环境，建议把模型调用迁回服务端或 Serverless
