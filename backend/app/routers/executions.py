# backend/app/routers/executions.py
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from uuid import UUID
from ..database import get_db
from ..models import User, WorkflowInstance
from ..worker import execute_workflow_task
from .auth import get_current_user

router = APIRouter(prefix="/executions", tags=["executions"])

@router.post("/{workflow_instance_id}")
def trigger_execution(
    workflow_instance_id: str, 
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    # Verify ownership (Mock check since we didn't fully implement WorkflowInstance creation API yet)
    # In real app: check if workflow_instance belongs to user
    # workflow = db.query(WorkflowInstance).filter(WorkflowInstance.id == workflow_instance_id, WorkflowInstance.user_id == current_user.id).first()
    # if not workflow: raise HTTPException(404)

    # For MVP: We just assume valid ID and pass to worker
    # Worker handles the heavy lifting / additional checks
    
    # 3 mock credits cost for demo
    cost = 2 
    if current_user.credits_balance < cost:
        raise HTTPException(status_code=402, detail="Insufficient credits. Please top up.")

    task = execute_workflow_task.delay(workflow_instance_id, str(current_user.id), cost)
    
    return {"status": "queued", "task_id": str(task.id)}

@router.get("/")
def list_my_executions(current_user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    # Returns history
    # Returns history, sorted by most recent
    from ..models import Execution
    from ..services.sync_service import sync_executions_for_user
    
    # Sync first
    sync_executions_for_user(current_user.id, db)
    
    return db.query(Execution).filter(
        Execution.user_id == current_user.id
    ).order_by(Execution.started_at.desc()).limit(10).all()
