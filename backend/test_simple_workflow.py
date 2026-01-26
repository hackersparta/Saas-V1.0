import httpx
import json
import asyncio
import os

# Simple test workflow
simple_workflow = {
    "name": "SIMPLE_TEST_WORKFLOW_FIXED",
    "nodes": [
        {
            "id": "webhook-node",
            "name": "Webhook",
            "type": "n8n-nodes-base.webhook",
            "typeVersion": 1,
            "position": [100, 100],
            "parameters": {
                "httpMethod": "GET",
                "path": "test-fixed"
            }
        },
        {
            "id": "http-node",
            "name": "HTTP Request",
            "type": "n8n-nodes-base.httpRequest",
            "typeVersion": 1,
            "position": [300, 100],
            "parameters": {
                "url": "https://httpbin.org/get",
                "method": "GET"
            }
        }
    ],
    "connections": {
        "Webhook": {
            "main": [[{
                "node": "HTTP Request",
                "type": "main",
                "index": 0
            }]]
        }
    },
    "settings": {}
}

async def send_workflow():
    n8n_url = "http://n8n:5678/api/v1/workflows"
    api_key = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIwMjkyMTg2Ni0xOWUwLTQ5YmUtYmQxNS1lM2NkY2YxNTM3ZWIiLCJpc3MiOiJuOG4iLCJhdWQiOiJwdWJsaWMtYXBpIiwiaWF0IjoxNzY5NDU2ODI1fQ.49OA6KtaH34wVNupOVmdNqTtrU6uI33dvIV4PtwODIo"
    
    headers = {
        "X-N8N-API-KEY": api_key
    }
    
    async with httpx.AsyncClient() as client:
        try:
            response = await client.post(
                n8n_url,
                json=simple_workflow,
                headers=headers
            )
            print(f"Status: {response.status_code}")
            print(f"Response: {json.dumps(response.json(), indent=2)}")
        except Exception as e:
            print(f"Error: {e}")

if __name__ == "__main__":
    asyncio.run(send_workflow())
