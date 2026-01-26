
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
        
        CRITICAL - Valid n8n Node Types & Parameters:
        Use ONLY these built-in node types and EXACT parameter names:
        
        1. n8n-nodes-base.webhook:
           - Parameters: {"httpMethod": "GET", "path": "your-unique-path"}
        
        2. n8n-nodes-base.httpRequest (v1):
           - Parameters: {"url": "https://api.com", "method": "GET", "authentication": "none"}
           - NOTE: Use "method", NOT "httpMethod" for httpRequest.
           - For query params, use global placeholders in the URL string: "url": "https://api.com?key={{API_KEY}}"
        
        3. n8n-nodes-base.scheduleTrigger:
           - Parameters: {"trigger": "daily", "cron": "0 0 * * *"}
        
        4. n8n-nodes-base.set (v1):
           - Parameters: {"values": {"string": [{"name": "VarName", "value": "Value"}]}}
        
        5. n8n-nodes-base.emailSend:
           - Parameters: {"fromEmail": "{{FROM}}", "toEmail": "{{TO}}", "subject": "Hello", "text": "Content"}
        
        CRITICAL - n8n Connection Format:
        The "connections" object MUST use this exact structure:
        {
          "NodeName": {
            "main": [[{
              "node": "TargetNodeName",
              "type": "main",
              "index": 0
            }]]
          }
        }
        
        Example of correct connections:
        {
          "Webhook Trigger": {
            "main": [[{"node": "Process Data", "type": "main", "index": 0}]]
          },
          "Process Data": {
            "main": [[{"node": "Send Result", "type": "main", "index": 0}]]
          }
        }
        
        RULES:
        1. "workflow": Must be a valid n8n JSON export.
        2. "nodes": Use ONLY the valid node types and parameters listed above.
        3. "connections": MUST follow the exact format shown above.
        4. "input_schema": Define fields that the user needs to provide.
           - "type" can be "string", "number", "boolean", or "credential".
           - Use UPPERCASE placeholders in the workflow (e.g., {{EMAIL}}) where these values should be injected.
        5. Do NOT wrap the output in markdown blocks (```json). Return RAW JSON only.
        6. Make the workflow robust and production-ready.
        7. ALWAYS start workflows with either webhook, scheduleTrigger, or manualTrigger nodes.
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
