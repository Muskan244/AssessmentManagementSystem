import express from 'express';
import bodyParser from 'body-parser';
import cors from 'cors';
import authRoutes from './routes/auth';
import reportRoutes from './routes/report';
import fs from 'fs';
import path from 'path';


const app = express();
const PORT = process.env.PORT || 5001;


app.use(cors());
app.use(bodyParser.json());

const reportsDir = path.join(__dirname, '..', 'reports');
if (!fs.existsSync(reportsDir)) fs.mkdirSync(reportsDir, { recursive: true });

app.use('/reports', express.static(reportsDir));
app.use('/auth', authRoutes);
app.use('/api', reportRoutes);


app.get('/', (_req, res) => res.send('Assessment Management Backend (TypeScript)'));


app.listen(PORT, () => console.log(`Server running on http://localhost:${PORT}`));