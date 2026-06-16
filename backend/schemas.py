"""Pydantic schemas for request/response validation."""
from datetime import datetime
from typing import Optional, List
from enum import Enum

from pydantic import BaseModel, Field


class TaskStatus(str, Enum):
    PENDING = "pending"
    IN_PROGRESS = "in_progress"
    COMPLETED = "completed"
    CANCELLED = "cancelled"


class TaskPriority(str, Enum):
    LOW = "low"
    MEDIUM = "medium"
    HIGH = "high"


# Task schemas
class TaskCreate(BaseModel):
    title: str = Field(..., min_length=1, max_length=255)
    description: Optional[str] = None
    priority: Optional[TaskPriority] = TaskPriority.MEDIUM
    assignee: Optional[str] = None
    created_by: str = Field(..., min_length=1, max_length=100)


class TaskResponse(BaseModel):
    id: str
    title: str
    description: Optional[str]
    status: TaskStatus
    priority: TaskPriority
    assignee: Optional[str]
    created_by: str
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True


class TaskDetailResponse(TaskResponse):
    comments: List["CommentResponse"] = []


class TaskListResponse(BaseModel):
    tasks: List[TaskResponse]
    total: int


class TaskStatusUpdate(BaseModel):
    status: TaskStatus
    updated_by: str = Field(..., min_length=1, max_length=100)


class TaskStatusResponse(BaseModel):
    id: str
    status: TaskStatus
    updated_at: datetime

    class Config:
        from_attributes = True


# Comment schemas
class CommentCreate(BaseModel):
    author: str = Field(..., min_length=1, max_length=100)
    content: str = Field(..., min_length=1)


class CommentResponse(BaseModel):
    id: str
    task_id: str
    author: str
    content: str
    created_at: datetime

    class Config:
        from_attributes = True


# Update forward references
TaskDetailResponse.model_rebuild()
