# backend/app/services/n8n_client.py
import httpx
import os
from fastapi import HTTPException

N8N_HOST = os.getenv("N8N_HOST", "http://n8n:5678")
N8N_API_KEY = os.getenv("N8N_API_KEY", "") # If using API key, else Basic Auth
N8N_BASIC_AUTH_USER = os.getenv("N8N_USER", "admin")
N8N_BASIC_AUTH_PASS = os.getenv("N8N_PASSWORD", "password")

class N8nClient:
    def __init__(self):
        self.base_url = N8N_HOST
        self.auth = (N8N_BASIC_AUTH_USER, N8N_BASIC_AUTH_PASS)
    
    async def create_workflow(self, workflow_json: dict):
        """
        Creates a new workflow in n8n from a template JSON.
        """
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/api/v1/workflows",
                    json=workflow_json,
                    auth=self.auth
                )
                response.raise_for_status()
                return response.json()
            except httpx.HTTPError as e:
                # Log error here
                raise HTTPException(status_code=500, detail=f"n8n interaction failed: {str(e)}")

    async def activate_workflow(self, workflow_id: str):
        """
        Activates a workflow.
        """
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/api/v1/workflows/{workflow_id}/activate",
                    auth=self.auth
                )
                response.raise_for_status()
                return True
            except httpx.HTTPError:
                return False

    async def create_credential(self, name: str, credential_type: str, data: dict):
        """
        Creates a credential in n8n.
        Data should be the decrypted secret dictionary required by n8n.
        """
        payload = {
            "name": name,
            "type": credential_type,
            "data": data
        }
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/api/v1/credentials",
                    json=payload,
                    auth=self.auth
                )
                response.raise_for_status()
                return response.json() # Returns dict with "id"
            except httpx.HTTPError as e:
                raise HTTPException(status_code=500, detail=f"n8n credential creation failed: {str(e)}")

n8n_client = N8nClient()
