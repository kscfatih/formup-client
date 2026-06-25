const https = require('https');
const fs = require('fs');
const path = require('path');

// Manually parse .env file for the key since dotenv might not be installed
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

async function listModels() {
    const apiKey = getApiKey();
    if (!apiKey) {
        console.error("No API KEY found.");
        return;
    }

    const url = `https://generativelanguage.googleapis.com/v1beta/models?key=${apiKey}`;

    console.log(`Fetching models from: ${url.replace(apiKey, 'HIDDEN_KEY')}`);

    https.get(url, (res) => {
        let data = '';

        res.on('data', (chunk) => {
            data += chunk;
        });

        res.on('end', () => {
            if (res.statusCode !== 200) {
                console.error(`Error: Status Code ${res.statusCode}`);
                console.error(`Response: ${data}`);
                return;
            }

            try {
                const json = JSON.parse(data);
                if (json.models) {
                    console.log("Available Models:");
                    json.models.forEach(m => {
                        if (m.supportedGenerationMethods && m.supportedGenerationMethods.includes('generateContent')) {
                            console.log(`- ${m.name}`);
                        }
                    });
                } else {
                    console.log("No models found in response:", json);
                }
            } catch (e) {
                console.error("Error parsing JSON:", e.message);
            }
        });

    }).on('error', (err) => {
        console.error("Error fetching models:", err.message);
    });
}

listModels();
