# Task Module

## Overview
Task management module for FlowX application. Handles task creation, assignment, tracking, and file attachments.

## API Endpoints

### Core Endpoints
- `POST /api/task` - Create new task
- `PUT /api/task/{id}` - Update task
- `PUT /api/task/{id}/status` - Update task status
- `DELETE /api/task/{id}` - Delete task
- `GET /api/task/{id}` - Get task by ID

### Query Endpoints
- `GET /api/task/tasks` - Get all my tasks (assigned + created) with pagination
- `GET /api/task/project/{projectId}` - Get tasks by project (role-based query)
  - **Manager**: Queries all tasks in project
  - **Member**: Queries only tasks assigned to them (optimized for large projects)

### File Endpoints
- `POST /api/task/{id}/files` - Attach files to task
- `DELETE /api/task/{id}/files/{fileId}` - Detach file from task

## Store Structure

### State
- `myAssignedTasks: TaskResponse[]` - Tasks assigned to current user
- `myCreatedTasks: TaskResponse[]` - Tasks created by current user
- `currentTask: TaskResponse | null` - Currently selected task
- `isLoading: boolean` - Loading state
- `error: string | null` - Error message

### Key Methods
- `fetchMyTasks(page?, size?)` - Fetch both assigned and created tasks
- `fetchTasksByProject(projectId, page?, size?)` - Fetch tasks by project (respects role)
- `createTask(request)` - Create new task
- `updateTask(id, request)` - Update task
- `updateTaskStatus(id, status)` - Update task status
- `markTaskCompleted(id)` - Mark task as completed
- `markTaskIncomplete(id)` - Reopen task
- `deleteTask(id)` - Delete task

## Components

### Pages
- `TaskPage` - Main task management page with tabs
- `TaskDetailPage` - Detailed view of a single task

### Components
- `TaskList` - List of tasks with actions
- `TaskCard` - Individual task card
- `TaskTabs` - Tab navigation (My Assigned / My Created)
- `TaskStats` - Task statistics display
- `TaskCreateForm` - Form for creating new tasks
- `TaskDetail` - Detailed task view
- `TaskFileUpload` - File upload for tasks

## Task Tabs
- **My Assigned Tasks**: Tasks assigned to the current user
- **My Created Tasks**: Tasks created by the current user

## Authorization
- Task creation requires MANAGER role or project MANAGER role
- Task updates require being the assigner or project manager
- Task deletion requires being the assigner or project manager
- Status updates can be done by assignee, assigner, or project manager

## Performance Optimization
- **Role-based querying**: Checks user role BEFORE querying database
  - Manager: Queries all project tasks
  - Member: Queries only assigned tasks (prevents loading unnecessary data)
- **Pagination**: All list endpoints support pagination
- **Lazy loading**: Files are loaded on-demand
- **Batch operations**: Multiple file operations in single transaction

## File Attachments
- Files must be uploaded to the project first
- Files are attached by ID
- Detaching a file removes the association and deletes the file
- Tasks track file IDs in `fileIds` array
- `hasFiles` flag indicates if task has attachments
