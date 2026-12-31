import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json());
app.use(express.static('.')); // Serve the frontend directly

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

<<<<<<< HEAD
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
=======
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

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log(`Newton's Laws Sandbox running at http://localhost:${PORT}`);
});
>>>>>>> 0be222e28e956b0a8cac9331a337f3e5cacc6d19
