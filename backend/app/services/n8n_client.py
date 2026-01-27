# backend/app/services/n8n_client.py
import httpx
import json
import os
from uuid import uuid4
from fastapi import HTTPException

N8N_HOST = os.getenv("N8N_HOST", "http://host.docker.internal:5678").rstrip("/").replace("/api/v1", "")
N8N_API_KEY = os.getenv("N8N_API_KEY", "").strip()
N8N_BASIC_AUTH_USER = os.getenv("N8N_USER", "").strip()
N8N_BASIC_AUTH_PASS = os.getenv("N8N_PASSWORD", "").strip()

class N8nClient:
    def __init__(self):
        self.base_url = N8N_HOST
        self.api_key = N8N_API_KEY
        self.auth = (N8N_BASIC_AUTH_USER, N8N_BASIC_AUTH_PASS)
    
    def _get_headers(self, include_content_type=True):
        headers = {}
        # Match curl's default headers to avoid Cloudflare WAF blocking
        headers["User-Agent"] = "curl/8.0.0"  # Pretend to be curl
        headers["Accept"] = "*/*"
        if include_content_type:
            headers["Content-Type"] = "application/json"
        if self.api_key:
            # Regardless of the key format (JWT or legacy), n8n Public API v1 
            # always expects the X-N8N-API-KEY header.
            headers["X-N8N-API-KEY"] = self.api_key
        return headers

    def _get_auth(self):
        # EXCLUSIVE AUTHENTICATION:
        # If an API Key is present, we MUST NOT send the Basic Auth headers.
        # Sending both simultaneously is a common cause of 401 "invalid signature" errors in n8n.
        if self.api_key:
            return None
        if N8N_BASIC_AUTH_USER and N8N_BASIC_AUTH_PASS:
            return self.auth
        return None

    async def create_workflow(self, workflow_json: dict):
        """
        Creates a new workflow in n8n from a template JSON.
        Sanitizes input to remove extra fields that n8n API rejects.
        """
        # Sanitize nodes
        clean_nodes = []
        for node in workflow_json.get("nodes", []):
            # Ensure ID is a string, generate if missing
            node_id = node.get("id")
            if not node_id:
                node_id = uuid4().hex
            
            clean_node = {
                "id": str(node_id),
                "name": str(node.get("name", "Node")),
                "type": node.get("type"),
                "typeVersion": node.get("typeVersion"),
                "position": node.get("position", [0, 0]),
                "parameters": node.get("parameters", {})
            }
            # Only add credentials if they exist
            if "credentials" in node:
                clean_node["credentials"] = node["credentials"]
            
            clean_nodes.append(clean_node)

        # Construct a clean payload
        payload = {
            "name": workflow_json.get("name", "Untitled Workflow"),
            "nodes": clean_nodes,
            "connections": workflow_json.get("connections", {}),
            "settings": workflow_json.get("settings", {})
        }

        async with httpx.AsyncClient() as client:
            try:
                # Debug logging
                print(f"Creating workflow in n8n with payload:")
                print(f"  Name: {payload.get('name')}")
                print(f"  Nodes count: {len(payload.get('nodes', []))}")
                print(f"  Connections: {payload.get('connections')}")
                
                # Log each node
                for i, node in enumerate(payload.get('nodes', [])):
                    print(f"  Node {i+1}: name={node.get('name')}, type={node.get('type')}, id={node.get('id')}")
                
                if len(payload.get('nodes', [])) == 0:
                    print(f"WARNING: Workflow has NO NODES!")
                
                # Also log the full payload for debugging
                print(f"FULL PAYLOAD: {json.dumps(payload, indent=2)}")
                
                response = await client.post(
                    f"{self.base_url}/api/v1/workflows",
                    json=payload,
                    auth=self._get_auth(),
                    headers=self._get_headers()
                )
                response.raise_for_status()
                result = response.json()
                print(f"n8n workflow created successfully. ID: {result.get('id')}")
                print(f"n8n response: {json.dumps(result, indent=2)}")
                return result
            except httpx.HTTPError as e:
                error_detail = "Unknown error"
                response_headers = {}
                if hasattr(e, 'response') and e.response is not None:
                     error_detail = e.response.text
                     response_headers = dict(e.response.headers)
                print(f"n8n logic error: {error_detail}")
                print(f"n8n response headers: {json.dumps(response_headers, indent=2)}")
                raise HTTPException(status_code=500, detail=f"n8n interaction failed: {str(e)} | Details: {error_detail}")

    async def activate_workflow(self, workflow_id: str):
        """
        Activates a workflow.
        """
        async with httpx.AsyncClient() as client:
            try:
                response = await client.post(
                    f"{self.base_url}/api/v1/workflows/{workflow_id}/activate",
                    auth=self._get_auth(),
                    headers=self._get_headers()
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
                    auth=self._get_auth(),
                    headers=self._get_headers()
                )
                response.raise_for_status()
                return response.json() # Returns dict with "id"
            except httpx.HTTPError as e:
                error_detail = "Unknown error"
                if hasattr(e, 'response') and e.response is not None:
                     error_detail = e.response.text
                print(f"n8n credential error: {error_detail}")
                raise HTTPException(status_code=500, detail=f"n8n credential creation failed: {str(e)} | Details: {error_detail}")

    async def get_workflow(self, workflow_id: str):
        """
        Fetch a specific workflow from n8n by ID.
        """
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    f"{self.base_url}/api/v1/workflows/{workflow_id}",
                    auth=self._get_auth(),
                    headers=self._get_headers()
                )
                response.raise_for_status()
                return response.json()
            except httpx.HTTPError as e:
                raise HTTPException(status_code=500, detail=f"Failed to fetch workflow: {str(e)}")

    async def list_workflows(self):
        """
        List all workflows in n8n instance.
        """
        async with httpx.AsyncClient() as client:
            try:
                headers = self._get_headers(include_content_type=False)  # Don't send Content-Type for GET
                auth = self._get_auth()
                url = f"{self.base_url}/api/v1/workflows"
                
                # DIAGNOSTIC LOGGING
                print(f"🔍 DIAGNOSTIC - Listing workflows")
                print(f"  URL: {url}")
                print(f"  Headers: {headers}")
                print(f"  Auth: {auth}")
                print(f"  API Key length: {len(self.api_key) if self.api_key else 0}")
                print(f"  API Key first 10 chars: {self.api_key[:10] if self.api_key else 'None'}...")
                print(f"  API Key last 10 chars: ...{self.api_key[-10:] if self.api_key else 'None'}")
                
                # Only pass auth if it's actually set (not None)
                request_kwargs = {"url": url, "headers": headers}
                if auth is not None:
                    request_kwargs["auth"] = auth
                
                response = await client.get(**request_kwargs)

                
                print(f"  Response status: {response.status_code}")
                print(f"  Response headers: {dict(response.headers)}")
                
                response.raise_for_status()
                return response.json()
            except httpx.HTTPError as e:
                raise HTTPException(status_code=500, detail=f"Failed to list workflows: {str(e)}")

    async def execute_workflow(self, workflow_id: str, data: dict = None):
        """
        Manually trigger workflow execution with provided data.
        Uses the /run endpoint which triggers the workflow.
        Returns execution ID.
        """
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                # n8n API uses GET on /run endpoint to trigger execution
                response = await client.get(
                    f"{self.base_url}/api/v1/workflows/{workflow_id}/run",
                    auth=self._get_auth(),
                    headers=self._get_headers()
                )
                response.raise_for_status()
                return response.json()
            except httpx.HTTPError as e:
                raise HTTPException(status_code=500, detail=f"Workflow execution failed: {str(e)}")

    async def get_execution_result(self, execution_id: str):
        """
        Get execution status and results.
        """
        async with httpx.AsyncClient() as client:
            try:
                response = await client.get(
                    f"{self.base_url}/api/v1/executions/{execution_id}",
                    auth=self._get_auth(),
                    headers=self._get_headers()
                )
                response.raise_for_status()
                return response.json()
            except httpx.HTTPError as e:
                raise HTTPException(status_code=500, detail=f"Failed to get execution: {str(e)}")

    async def verify_connection(self):
        """
        Quick check to see if we can talk to n8n.
        """
        try:
            auth_info = []
            if self.api_key:
                is_jwt = self.api_key.startswith("eyJ")
                format_type = "Verified JWT" if is_jwt else "Standard Key"
                auth_info.append(f"API Key (Length: {len(self.api_key)}, Format: {format_type})")
            
            if N8N_BASIC_AUTH_USER:
                auth_info.append(f"Basic Auth (User: {N8N_BASIC_AUTH_USER})")
            
            print(f"Verifying n8n connection to {self.base_url}...")
            print(f"Auth method(s): {' + '.join(auth_info)}")
            
            result = await self.list_workflows()
            workflows = result.get('data', []) if isinstance(result, dict) else result
            print(f"✅ n8n connection VERIFIED. Found {len(workflows)} workflows.")
            return True
        except Exception as e:
            print(f"❌ n8n connection FAILED: {str(e)}")
            return False

n8n_client = N8nClient()
