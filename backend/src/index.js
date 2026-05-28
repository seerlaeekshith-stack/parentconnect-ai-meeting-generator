import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import apiRoutes from './routes.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Enable Cross-Origin Resource Sharing for the React frontend
app.use(cors({
  origin: ['http://localhost:5173', 'http://127.0.0.1:5173'],
  credentials: true
}));

// Express built-in parser for application/json payloads
// Enable larger limit for school logos base64 uploads
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString(), mode: process.env.GEMINI_API_KEY ? 'production' : 'demo' });
});

// Bind API routing sub-system
app.use('/api', apiRoutes);

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('Unhandled Server Error:', err.stack);
  res.status(500).json({
    error: 'Internal Server Error',
    message: err.message || 'An unexpected error occurred.'
  });
});

// Start Server
app.listen(PORT, () => {
  console.log(`=========================================`);
  console.log(`🚀 ParentConnect AI Backend Running`);
  console.log(`📻 Port: ${PORT}`);
  console.log(`⚙️  AI Mode: ${process.env.GEMINI_API_KEY ? 'Google Gemini AI Enabled' : 'Local Simulation Demo Mode'}`);
  console.log(`=========================================`);
});
