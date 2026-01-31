# Project Module

## Overview
Project management module for FlowX application. Handles project creation, updates, member management, and project-related operations.

## API Endpoints

### Core Endpoints
- `POST /api/project/create` - Create new project
- `PUT /api/project/update/{id}` - Update project
- `DELETE /api/project/delete/{id}` - Delete project
- `GET /api/project/get/{id}` - Get project by ID

### Query Endpoints
- `GET /api/project/get-all?page=0&size=10` - Get all projects (paginated, requires MANAGER role)
- `GET /api/project/my-projects` - Get my projects (no pagination)

### Special Endpoints
- `PUT /api/project/{id}/background?fileId={fileId}` - Update project background/cover photo

## Store Structure

### Two Store Versions

#### 1. Basic Store (`project-store.ts`)
**Usage**: Simple use cases, dashboard, sidebar
- Lightweight
- Auto-fallback (try get-all, fallback to my-projects)
- Used in: Dashboard, Sidebar, Auth flow

**State**:
- `myProjects: ProjectResponse[]`
- `isLoading: boolean`
- `error: string | null`

**Methods**:
- `fetchMyProjects()` - Fetch projects with auto-fallback
- `clearProjects()` - Clear state

#### 2. Enhanced Store (`project-store-enhanced.ts`)
**Usage**: Full CRUD operations, project management pages
- Complete feature set
- Pagination support
- Filter management
- CRUD operations
- Used in: ProjectListPage, ProjectCreateModal, ProjectEditModal

**State**:
- `projects: ProjectResponse[]` - All projects
- `myProjects: ProjectResponse[]` - User's projects
- `currentProject: ProjectResponse | null`
- `pagination: { page, size, totalElements, totalPages }`
- `filters: ProjectFilters`
- `isLoading: boolean`
- `error: string | null`

**Methods**:
- `createProject(request)` - Create new project
- `updateProject(id, request)` - Update project
- `deleteProject(id)` - Delete project
- `getProjectById(id)` - Get single project
- `fetchAllProjects(page, size)` - Fetch with pagination
- `fetchMyProjects()` - Fetch user's projects
- `updateFilters(filters)` - Update filter state
- `resetFilters()` - Reset filters
- `clearProjects()` - Clear state
- `clearError()` - Clear error

## Components

### Pages
- `ProjectListPage` - List all projects with pagination and filters
- `ProjectDetailPage` - Detailed view of a single project

### Components
- `ProjectCard` - Individual project card
- `ProjectCreateModal` - Modal for creating new projects
- `ProjectEditModal` - Modal for editing projects
- `ProjectAboutSection` - Project information section

### Hooks
- `useProject` - Project operations hook
- `useProjectMembers` - Project member management hook

## Authorization

### Project Access
- **MANAGER role**: Can access all projects via `/get-all`
- **Regular users**: Can only access their own projects via `/my-projects`

### Project Operations
- **Create**: Requires MANAGER role or specific permissions
- **Update**: Requires project ownership or MANAGER role
- **Delete**: Requires project ownership or MANAGER role
- **View**: All project members can view

## Auto-Fallback Logic

The basic store implements smart fallback:

```typescript
try {
  // Try to get all projects (for managers)
  const response = await projectService.getAllProjects();
  // Success - user is manager
} catch (error) {
  if (error.status === 403) {
    // Fallback to my projects (for regular users)
    const response = await projectService.getMyProjects();
  }
}
```

**Note**: This makes 2 API calls for regular users. Consider checking role first for better performance.

## Performance Considerations

### Current Implementation
- ⚠️ Try-catch fallback makes 2 requests for regular users
- ✅ Pagination support in enhanced store
- ✅ State persistence for offline support

### Recommended Optimization
```typescript
// Check role before API call
const isManager = hasRole('MANAGER');
if (isManager) {
  await projectService.getAllProjects();
} else {
  await projectService.getMyProjects();
}
```

## Project Members

Project member management is handled by a separate service and store:
- `project-member.service.ts` - API calls for member operations
- `project-member-store.ts` - State management for members
- `useProjectMembers` hook - Convenient member operations

## File Attachments

Projects support background/cover photos:
1. Upload file first using file service
2. Get file ID from upload response
3. Call `/api/project/{id}/background?fileId={fileId}`
4. Optionally include a post body/caption

## Usage Examples

### Basic Usage (Dashboard, Sidebar)
```typescript
import { useProjectStore } from '@/features/projects';

const { myProjects, fetchMyProjects, isLoading } = useProjectStore();

useEffect(() => {
  fetchMyProjects();
}, []);
```

### Full CRUD (Project Management)
```typescript
import { useProjectStoreEnhanced } from '@/features/projects/stores/project-store-enhanced';

const {
  projects,
  pagination,
  filters,
  createProject,
  updateProject,
  deleteProject,
  fetchAllProjects,
  updateFilters
} = useProjectStoreEnhanced();

// Create project
await createProject(projectData);

// Fetch with pagination
await fetchAllProjects(0, 12);

// Update filters
updateFilters({ searchTerm: 'test', statusFilter: 'ACTIVE' });
```

## Future Improvements

### Backend
- [ ] Add pagination to `/my-projects` endpoint
- [ ] Add unified `/projects` endpoint (like task module)
- [ ] Add role-based filtering at database level

### Frontend
- [ ] Consolidate stores into single store with feature flags
- [ ] Implement role check before API call
- [ ] Add advanced filtering options
- [ ] Add project templates
- [ ] Add project archiving

## Migration from Task Module Pattern

The task module uses a cleaner pattern that could be applied here:

**Task Module**:
- Single store
- Single `/tasks` endpoint returns both assigned and created
- Role check before query

**Project Module** (current):
- Two stores (basic + enhanced)
- Separate endpoints with fallback
- Try-catch for role detection

Consider migrating to task module pattern for consistency.

## Notes

- Both stores are functional and maintained
- Choose store based on use case complexity
- Enhanced store is recommended for new features
- Basic store is sufficient for simple displays
