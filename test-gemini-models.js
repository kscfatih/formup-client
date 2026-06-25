const { GoogleGenerativeAI } = require("@google/generative-ai");
const fs = require('fs');
const path = require('path');

function getApiKey() {
    try {
        const envPath = path.resolve(process.cwd(), '.env');
        const envContent = fs.readFileSync(envPath, 'utf8');
        const match = envContent.match(/GOOGLE_GENERATIVE_AI_API_KEY=(.*)/);
        return match ? match[1].trim() : null;
    } catch (e) {
        return process.env.GOOGLE_GENERATIVE_AI_API_KEY;
    }
}

async function test() {
    const apiKey = getApiKey();
    const genAI = new GoogleGenerativeAI(apiKey);

    const modelsToTry = [
        'gemini-2.0-flash',
        'gemini-2.0-flash-001',
        'gemini-2.5-flash'
    ];

    console.log("Testing available models...");

    for (const modelName of modelsToTry) {
        console.log(`\n--- Testing ${modelName} ---`);
        try {
            const model = genAI.getGenerativeModel({ model: modelName });
            const result = await model.generateContent("Hello");
            const response = await result.response;
            console.log(`✅ SUCCESS: ${modelName} is working!`);
            return;
        } catch (error) {
            console.error(`❌ FAILED: ${modelName}`);
            console.error(`Error: ${error.message.split('\n')[0]}`);
        }
    }
}

test();
