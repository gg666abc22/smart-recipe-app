import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import { ingredientsRouter } from './routes/ingredients';
import { recipesRouter } from './routes/recipes';
import { restaurantsRouter } from './routes/restaurants'; // 加在上面 import 區


const app = express();
const port = process.env.PORT || 3001;

app.use(cors());
app.use(express.json({ limit: '15mb' })); // 允許接收壓縮後的圖片 Base64

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok' });
});

app.use('/api/ingredients', ingredientsRouter);
app.use('/api/recipes', recipesRouter);
app.use('/api/restaurants', restaurantsRouter); // 加在 app.use('/api/recipes', ...) 下方


app.listen(port, () => {
  console.log(`Backend server running at http://localhost:${port}`);
});