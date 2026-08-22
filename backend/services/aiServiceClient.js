const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY
});

async function classifyRequest(complaintText) {

  try {

    console.log("\n========================================");
    console.log("STARTING AI COMPLAINT ANALYSIS");
    console.log("========================================");

    console.log("Complaint:", complaintText);

    const prompt = `
You are an AI assistant for a civic engagement platform.

Analyze the following citizen complaint:

"${complaintText}"

Return ONLY valid JSON.

The JSON must contain exactly these fields:

{
  "detected_language": "language code such as en, ta, hi",
  "original_text": "exact original complaint",
  "translated_text": "English translation",
  "category": "Roads | Water | Electricity | Sanitation | Other",
  "urgency": "Low | Medium | High | Critical",
  "summary": "brief English summary"
}

Rules:

1. Detect the original language.
2. Preserve original_text exactly.
3. Translate the complaint into English.
4. Select the most appropriate category.
5. Select the appropriate urgency.
6. Give a short English summary.
7. Return ONLY JSON.
`;

    console.log("Sending request to Gemini...");

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt
    });

    console.log("Gemini response received.");

    let responseText = response.text.trim();

    console.log("\nRAW GEMINI RESPONSE:");
    console.log(responseText);

    // Remove markdown code block if Gemini returns one
    if (responseText.startsWith("```json")) {
      responseText = responseText.slice(7);
    } else if (responseText.startsWith("```")) {
      responseText = responseText.slice(3);
    }

    if (responseText.endsWith("```")) {
      responseText = responseText.slice(0, -3);
    }

    responseText = responseText.trim();

    const result = JSON.parse(responseText);

    console.log("\n========== AI RESULT ==========");
    console.log(result);
    console.log("===============================");

    return result;

  } catch (error) {

    console.error("\n========== GEMINI ERROR ==========");
    console.error(error);
    console.error("===================================");

    throw error;
  }
}

async function askPolicymakerAssistant(question, contextData) {
  try {
    const prompt = `
You are an expert AI Policymaker Assistant for CivicPulse.
You must answer the policymaker's question based ONLY on the provided JSON data.
Do NOT invent, hallucinate, or assume any numbers or facts not present in the data.
If the data does not contain the answer, politely state that the information is not available in the current dataset.

Context Data (JSON):
${JSON.stringify(contextData)}

Policymaker Question:
"${question}"

Provide a clear, concise, and professional answer grounded strictly in the provided data.
`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt
    });

    return response.text.trim();
  } catch (error) {
    console.error("Gemini Error in askPolicymakerAssistant:", error);
    throw error;
  }
}

module.exports = {
  classifyRequest,
  askPolicymakerAssistant
};