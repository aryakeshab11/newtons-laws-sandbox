<<<<<<< HEAD
// same as server.js
=======
// ai-tutor.js - Handles communication between browser chat and your backend server
const chatHistory = [];

async function askAITutor(userMessage, currentPhysicsState) {
    try {
        const response = await fetch('/api/tutor', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: userMessage,
                physicsState: currentPhysicsState,
                chatHistory: chatHistory
            }),
        });

        const data = await response.json();
        
        // Store conversation history so the AI remembers context
        chatHistory.push({ role: 'user', parts: [{ text: userMessage }] });
        chatHistory.push({ role: 'model', parts: [{ text: data.response }] });

        return data.response;
    } catch (error) {
        console.error('Error talking to AI Tutor:', error);
        return "I'm having trouble connecting to my neural core right now. Let's look at the force vectors on screen: is Applied Force greater than Maximum Static Friction?";
    }
}
>>>>>>> 0be222e28e956b0a8cac9331a337f3e5cacc6d19
