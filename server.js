import express from 'express';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';
import { createVoiceTutorRouter } from './voice-tutor-routes.js'

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static('.')); // Serve the frontend directly

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

app.post('/api/tutor', async (req, res) => {
    try {
        const { message, physicsState = {}, chatHistory = [] } = req.body;

        const systemInstruction = `You are a Socratic physics tutor inside an interactive Newton's Laws sandbox.
Current simulation telemetry:
- Mass: ${physicsState.mass} kg
- Applied Force: ${physicsState.appliedForce} N
- Static Friction Coefficient (μ_s): ${physicsState.mu_s}
- Kinetic Friction Coefficient (μ_k): ${physicsState.mu_k?.toFixed(2)}
- Max Static Friction: ${physicsState.f_friction_max?.toFixed(1)} N
- Actual Friction Force: ${physicsState.f_friction?.toFixed(1)} N
- Net Force (F_net): ${physicsState.f_net?.toFixed(1)} N
- Acceleration: ${physicsState.acceleration?.toFixed(2)} m/s²
- Velocity: ${physicsState.velocity?.toFixed(2)} m/s
- Moving: ${physicsState.isMoving ? 'Yes' : 'No'}

Guide the student using concise Socratic questions (2-3 sentences max). Reference their exact numbers above and never give away the full answer right away.`;

        const model = genAI.getGenerativeModel({
            model: 'gemini-2.5-flash',
            systemInstruction
        });

        const chat = model.startChat({
            history: chatHistory
        });

        const result = await chat.sendMessage(message);
        const replyText = result.response.text();

        res.json({ response: replyText });
    } catch (error) {
        console.error('Gemini Tutor API Error:', error);
        res.status(500).json({
            response: "I'm having trouble connecting to the tutor service right now. Compare your Applied Force to Max Static Friction on screen—which one is larger?"
        });
    }
});

app.use('/api/tutor', createVoiceTutorRouter({ genAI }));
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Newton's Laws Sandbox running at http://localhost:${PORT}`);
});
