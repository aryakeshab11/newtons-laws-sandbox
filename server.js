import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static('.')); // Serve the frontend directly

const genAI = new googleGenerativeAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/tutor', async (req, res) => {

})