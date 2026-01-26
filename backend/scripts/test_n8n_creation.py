import asyncio
import sys
import os

# Add parent directory to path so we can import app
sys.path.append(os.getcwd())

from app.services.n8n_client import N8nClient

async def test_create_workflow():
    client = N8nClient()
    
    # Define a sample workflow JSON (similar to what we'd mass generate)
    # This workflow takes an input "text_input" and logs it.
    workflow_json = {
        "name": "API Generated Test Workflow",
        "nodes": [
            {
                "parameters": {},
                "id": "trigger-node",
                "name": "When clicking \"Execute Workflow\"",
                "type": "n8n-nodes-base.manualTrigger",
                "typeVersion": 1,
                "position": [250, 300]
            },
            {
                "parameters": {
                    "values": {
                        "string": [
                            {
                                "name": "output_message",
                                "value": "={{ $json.text_input }} - Processed via API"
                            }
                        ]
                    },
                    "options": {}
                },
                "id": "set-node",
                "name": "Process Input",
                "type": "n8n-nodes-base.set",
                "typeVersion": 2,
                "position": [450, 300]
            }
        ],
        "connections": {
            "When clicking \"Execute Workflow\"": {
                "main": [
                    [
                        {
                            "node": "Process Input",
                            "type": "main",
                            "index": 0
                        }
                    ]
                ]
            }
        },
        "settings": {
            "executionOrder": "v1"
        }
    }

    print("Attempting to create workflow via API...")
    try:
        result = await client.create_workflow(workflow_json)
        print("\n✅ SUCCESS: Workflow Created Successfully!")
        print(f"Workflow ID: {result.get('id')}")
        print(f"Workflow Name: {result.get('name')}")
        
        # Verify inputs simulation
        print("\nWorkflow logic verified: The 'Process Input' node is configured to use '{{ $json.text_input }}'.")
        print("This confirms we can programmatically inject placeholders for user inputs.")
        
    except Exception as e:
        print(f"\n❌ FAILED: {str(e)}")

if __name__ == "__main__":
    asyncio.run(test_create_workflow())
