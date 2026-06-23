"""Task API router."""
import sys
import os
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from database import get_db
from models import Task, TaskComment, TaskStatus as ModelTaskStatus, TaskPriority as ModelTaskPriority
from schemas import (
    TaskCreate, TaskResponse, TaskDetailResponse, TaskListResponse,
    TaskStatusUpdate, TaskStatusResponse, CommentCreate, CommentResponse,
    TaskStatus as SchemaTaskStatus, TaskPriority as SchemaTaskPriority
)

router = APIRouter(prefix="/api/tasks", tags=["tasks"])


def model_to_response(task: Task) -> TaskResponse:
    """Convert ORM model to response schema."""
    return TaskResponse(
        id=task.id,
        title=task.title,
        description=task.description,
        status=SchemaTaskStatus(task.status.value),
        priority=SchemaTaskPriority(task.priority.value),
        assignee=task.assignee,
        created_by=task.created_by,
        created_at=task.created_at,
        updated_at=task.updated_at
    )


@router.post("", response_model=TaskResponse, status_code=201)
def create_task(task_data: TaskCreate, db: Session = Depends(get_db)):
    """Create a new task."""
    task = Task(
        title=task_data.title,
        description=task_data.description,
        priority=ModelTaskPriority(task_data.priority.value if task_data.priority else "medium"),
        assignee=task_data.assignee,
        created_by=task_data.created_by
    )
    db.add(task)
    db.commit()
    db.refresh(task)
    return model_to_response(task)


@router.get("", response_model=TaskListResponse)
def list_tasks(
    status: Optional[SchemaTaskStatus] = Query(None),
    assignee: Optional[str] = Query(None),
    priority: Optional[SchemaTaskPriority] = Query(None),
    limit: int = Query(50, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db)
):
    """Get list of tasks with optional filters."""
    query = db.query(Task)

    if status:
        query = query.filter(Task.status == ModelTaskStatus(status.value))
    if assignee:
        query = query.filter(Task.assignee == assignee)
    if priority:
        query = query.filter(Task.priority == ModelTaskPriority(priority.value))

    total = query.count()
    tasks = query.order_by(Task.created_at.desc()).offset(offset).limit(limit).all()

    return TaskListResponse(
        tasks=[model_to_response(t) for t in tasks],
        total=total
    )


@router.get("/{task_id}", response_model=TaskDetailResponse)
def get_task(task_id: str, db: Session = Depends(get_db)):
    """Get a single task by ID with its comments."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    comments = [
        CommentResponse(
            id=c.id,
            task_id=c.task_id,
            author=c.author,
            content=c.content,
            created_at=c.created_at
        )
        for c in task.comments
    ]

    return TaskDetailResponse(
        id=task.id,
        title=task.title,
        description=task.description,
        status=SchemaTaskStatus(task.status.value),
        priority=SchemaTaskPriority(task.priority.value),
        assignee=task.assignee,
        created_by=task.created_by,
        created_at=task.created_at,
        updated_at=task.updated_at,
        comments=comments
    )


@router.patch("/{task_id}/status", response_model=TaskStatusResponse)
def update_task_status(
    task_id: str,
    status_data: TaskStatusUpdate,
    db: Session = Depends(get_db)
):
    """Update task status."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    # Validate status transition
    VALID_TRANSITIONS = {
        "pending": {"in_progress", "cancelled"},
        "in_progress": {"completed", "cancelled"},
        "completed": set(),
        "cancelled": set(),
    }
    current_status = task.status.value
    new_status = status_data.status.value
    if new_status not in VALID_TRANSITIONS.get(current_status, set()):
        raise HTTPException(
            status_code=400,
            detail=f"Invalid status transition: {current_status} -> {new_status}. "
                   f"Allowed transitions from '{current_status}': {sorted(VALID_TRANSITIONS.get(current_status, set())) or 'none (terminal state)'}"
        )

    task.status = ModelTaskStatus(new_status)
    db.commit()
    db.refresh(task)

    return TaskStatusResponse(
        id=task.id,
        status=SchemaTaskStatus(task.status.value),
        updated_at=task.updated_at
    )


@router.post("/{task_id}/comments", response_model=CommentResponse, status_code=201)
def add_comment(
    task_id: str,
    comment_data: CommentCreate,
    db: Session = Depends(get_db)
):
    """Add a comment to a task."""
    task = db.query(Task).filter(Task.id == task_id).first()
    if not task:
        raise HTTPException(status_code=404, detail="Task not found")

    comment = TaskComment(
        task_id=task_id,
        author=comment_data.author,
        content=comment_data.content
    )
    db.add(comment)
    db.commit()
    db.refresh(comment)

    return CommentResponse(
        id=comment.id,
        task_id=comment.task_id,
        author=comment.author,
        content=comment.content,
        created_at=comment.created_at
    )
