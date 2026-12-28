import express from 'express';
import { GoogleGenAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static('.')); // Serve the frontend directly

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/tutor', async (requestAnimationFrame, res) => {
    const { message, physicsState, chatHistory } = requestAnimationFrame.body;

    const systemPrompt = `
    You are expert, encouraging Socratic Physics and Engineering tutor.
    Your goal is to guide students to physical intuition without directly giving answers.
    
    Current Simulation State:
    - Mass: ${physicsState.mass} kg
    - Applied Force: ${physicsState.appliedForce} N
    - Static Friction Limit: ${physicsState.f_friction_max} N
    - Net Force: ${physicsState.f_net} N
    - Acceleration: ${physicsState.acceleration} m/s^2
    - Is Moving: ${physicsState.isMoving}
    
    Pedagogical Rules:
    1. NEVER give the direct numerical answer instantly.
    2. Respond as an encouraging mentor.
    3. Ask guiding questions about vector balance, Newton's 1st vs 2nd Law, and why motion requires overcoming inertia and static friction.
    4. Keep answers concise (2-3 sentences), engaging, and reference the on-screen physical variables.`

    try {
        const model = ai.getGenerativeModel({ model: 'gemini-1.5-flash' });
        const chat = model.startChat({
            history: chatHistory,
            systemInstruction: systemPrompt
        });
        const result = await chat.sendMessage(message);
        res.json({ response: result.response.text() });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Failed to query AI tutor.' });
    };
});

app.listen(3000, () => console.log('Interactive Physics Sandbox running on http://localhost:3000'));