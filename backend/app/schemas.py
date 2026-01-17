from pydantic import BaseModel, UUID4, EmailStr
from typing import Optional, List
from datetime import datetime
from enum import Enum

class ExecutionStatus(str, Enum):
    PENDING = "PENDING"
    RUNNING = "RUNNING"
    SUCCESS = "SUCCESS"
    FAILED = "FAILED"
    BLOCKED = "BLOCKED"

class UserBase(BaseModel):
    email: EmailStr

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: UUID4
    credits_balance: int
    is_active: bool

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    email: Optional[str] = None

class ExecutionBase(BaseModel):
    workflow_instance_id: UUID4

class ExecutionCreate(ExecutionBase):
    pass

class Execution(ExecutionBase):
    id: UUID4
    user_id: UUID4
    status: ExecutionStatus
    credits_used: int
    started_at: datetime
    ended_at: Optional[datetime] = None
    error_message: Optional[str] = None

    class Config:
        from_attributes = True
