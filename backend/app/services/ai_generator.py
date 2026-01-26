
# backend/app/services/ai_generator.py
import os
import json
from groq import Groq

GROQ_API_KEY = os.getenv("GROQ_API_KEY")

class AIGenerator:
    def __init__(self):
        self.client = None
        if GROQ_API_KEY:
            self.client = Groq(api_key=GROQ_API_KEY)
        
    def generate_workflow(self, prompt: str):
        if not self.client:
            raise Exception("AI Provider not configured (Missing API Key)")

        system_prompt = """
        You are an expert n8n workflow architect. 
        Your task is to generate a valid n8n workflow JSON based on the user's description.
        
        The output must be a valid JSON object with the following structure:
        {
            "workflow": { ... valid n8n workflow json ... },
            "input_schema": [ 
                { "label": "Email", "placeholder": "{{EMAIL}}", "type": "string" },
                { "label": "Slack Token", "placeholder": "{{SLACK_TOKEN}}", "type": "credential" }
            ]
        }
        
        RULES:
        1. "workflow": Must be a valid n8n JSON export.
        2. "nodes": Include necessary nodes (Webhook, HttpRequest, AI Agent, etc).
        3. "input_schema": Define fields that the user needs to provide to run this workflow.
           - "type" can be "string", "number", "boolean", or "credential".
           - Use UPPERCASE placeholders in the workflow (e.g., {{EMAIL}}) where these values should be injected.
        4. Do NOT wrap the output in markdown blocks (```json). Return RAW JSON only.
        5. Make the workflow robust and production-ready.
        """

        try:
            completion = self.client.chat.completions.create(
                model="llama-3.3-70b-versatile",
                messages=[
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": prompt}
                ],
                temperature=0.7,
                max_tokens=2048,
                response_format={"type": "json_object"}
            )
            
            result_content = completion.choices[0].message.content
            return json.loads(result_content)
            
        except Exception as e:
            print(f"AI Generation Error: {e}")
            raise Exception(f"Failed to generate workflow: {str(e)}")

ai_generator = AIGenerator()
