import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import weatherRouter from './routes/weather.js';

// Resolve __dirname in ES Modules context
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environmental variables
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing (CORS)
app.use(cors());

// Parse incoming JSON payloads
app.use(express.json());

// Serve API routes
app.use('/api', weatherRouter);

// Serve static frontend assets
app.use(express.static(path.join(__dirname, '../frontend')));

// Fallback to index.html for single page application routing
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, '../frontend/index.html'));
});

// Start listening for requests
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`  Weather App server running successfully`);
  console.log(`  Local Address: http://localhost:${PORT}`);
  console.log(`  API Endpoint:  http://localhost:${PORT}/api/weather`);
  console.log(`=========================================`);
});
