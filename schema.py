from ariadne import make_executable_schema, ObjectType, QueryType, MutationType
from flask_jwt_extended import create_access_token, get_jwt_identity
from models import db, User, Project, Task, UserRole, TaskStatus
from auth import get_current_user, can_access_project, can_manage_users, can_create_projects, can_assign_tasks
from sqlalchemy import or_

type_defs = """
    enum UserRole {
        ADMIN
        PROJECT_MANAGER
        COORDINATOR
    }
    
    enum TaskStatus {
        TODO
        IN_PROGRESS
        COMPLETED
    }
    
    type User {
        id: ID!
        email: String!
        username: String!
        role: UserRole!
        createdAt: String!
    }
    
    type Project {
        id: ID!
        name: String!
        description: String
        owner: User!
        tasks: [Task!]!
        createdAt: String!
        updatedAt: String!
    }
    
    type Task {
        id: ID!
        title: String!
        description: String
        status: TaskStatus!
        project: Project!
        assignee: User
        createdAt: String!
        updatedAt: String!
    }
    
    type AuthPayload {
        token: String!
        user: User!
    }
    
    type Query {
        me: User
        users: [User!]!
        projects: [Project!]!
        project(id: ID!): Project
        tasks: [Task!]!
        projectTasks(projectId: ID!): [Task!]!
    }
    
    type Mutation {
        register(email: String!, username: String!, password: String!): AuthPayload!
        login(email: String!, password: String!): AuthPayload!
        updateUserRole(userId: ID!, role: UserRole!): User!
        
        createProject(name: String!, description: String): Project!
        updateProject(id: ID!, name: String, description: String): Project!
        deleteProject(id: ID!): Boolean!
        
        createTask(title: String!, description: String, projectId: ID!): Task!
        updateTask(id: ID!, title: String, description: String, status: TaskStatus, assigneeId: ID): Task!
        deleteTask(id: ID!): Boolean!
        assignTask(taskId: ID!, assigneeId: ID!): Task!
    }
"""

query = QueryType()
mutation = MutationType()
user_type = ObjectType("User")
project_type = ObjectType("Project")
task_type = ObjectType("Task")

# Query resolvers
@query.field("me")
def resolve_me(_, info):
    current_user = get_current_user()
    return current_user

@query.field("users")
def resolve_users(_, info):
    current_user = get_current_user()
    if not current_user or not can_manage_users(current_user):
        raise Exception("Insufficient permissions")
    return User.query.all()

@query.field("projects")
def resolve_projects(_, info):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    if current_user.role == UserRole.ADMIN:
        return Project.query.all()
    elif current_user.role == UserRole.PROJECT_MANAGER:
        return Project.query.filter_by(owner_id=current_user.id).all()
    else:  # COORDINATOR
        # Return projects where user has assigned tasks
        return Project.query.join(Task).filter(Task.assignee_id == current_user.id).distinct().all()

@query.field("project")
def resolve_project(_, info, id):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    project = Project.query.get(id)
    if not project:
        raise Exception("Project not found")
    
    if not can_access_project(current_user, project):
        raise Exception("Insufficient permissions")
    
    return project

@query.field("tasks")
def resolve_tasks(_, info):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    if current_user.role == UserRole.ADMIN:
        return Task.query.all()
    elif current_user.role == UserRole.PROJECT_MANAGER:
        return Task.query.join(Project).filter(Project.owner_id == current_user.id).all()
    else:  # COORDINATOR
        return Task.query.filter_by(assignee_id=current_user.id).all()

@query.field("projectTasks")
def resolve_project_tasks_query(_, info, projectId):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    project = Project.query.get(projectId)
    if not project or not can_access_project(current_user, project):
        raise Exception("Insufficient permissions")
    
    return Task.query.filter_by(project_id=projectId).all()

# Mutation resolvers
@mutation.field("register")
def resolve_register(_, info, email, username, password):
    if User.query.filter(or_(User.email == email, User.username == username)).first():
        raise Exception("User already exists")
    
    user = User()
    user.email = email
    user.username = username
    user.set_password(password)
    db.session.add(user)
    db.session.commit()
    
    token = create_access_token(identity=user.id)
    return {"token": token, "user": user}

@mutation.field("login")
def resolve_login(_, info, email, password):
    user = User.query.filter_by(email=email).first()
    if not user or not user.check_password(password):
        raise Exception("Invalid credentials")
    
    token = create_access_token(identity=user.id)
    return {"token": token, "user": user}

@mutation.field("updateUserRole")
def resolve_update_user_role(_, info, userId, role):
    current_user = get_current_user()
    if not current_user or not can_manage_users(current_user):
        raise Exception("Insufficient permissions")
    
    user = User.query.get(userId)
    if not user:
        raise Exception("User not found")
    
    user.role = UserRole(role)
    db.session.commit()
    return user

@mutation.field("createProject")
def resolve_create_project(_, info, name, description=None):
    current_user = get_current_user()
    if not current_user or not can_create_projects(current_user):
        raise Exception("Insufficient permissions")
    
    project = Project()
    project.name = name
    project.description = description
    project.owner_id = current_user.id
    db.session.add(project)
    db.session.commit()
    return project

@mutation.field("updateProject")
def resolve_update_project(_, info, id, name=None, description=None):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    project = Project.query.get(id)
    if not project:
        raise Exception("Project not found")
    
    if current_user.role != UserRole.ADMIN and project.owner_id != current_user.id:
        raise Exception("Insufficient permissions")
    
    if name is not None:
        project.name = name
    if description is not None:
        project.description = description
    
    db.session.commit()
    return project

@mutation.field("deleteProject")
def resolve_delete_project(_, info, id):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    project = Project.query.get(id)
    if not project:
        raise Exception("Project not found")
    
    if current_user.role != UserRole.ADMIN and project.owner_id != current_user.id:
        raise Exception("Insufficient permissions")
    
    db.session.delete(project)
    db.session.commit()
    return True

@mutation.field("createTask")
def resolve_create_task(_, info, title, projectId, description=None):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    project = Project.query.get(projectId)
    if not project:
        raise Exception("Project not found")
    
    if not can_assign_tasks(current_user, project):
        raise Exception("Insufficient permissions")
    
    task = Task()
    task.title = title
    task.description = description
    task.project_id = projectId
    db.session.add(task)
    db.session.commit()
    return task

@mutation.field("updateTask")
def resolve_update_task(_, info, id, title=None, description=None, status=None, assigneeId=None):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    task = Task.query.get(id)
    if not task:
        raise Exception("Task not found")
    
    # Check permissions
    if current_user.role == UserRole.COORDINATOR and task.assignee_id != current_user.id:
        raise Exception("Insufficient permissions")
    elif current_user.role == UserRole.PROJECT_MANAGER and task.project.owner_id != current_user.id:
        raise Exception("Insufficient permissions")
    elif current_user.role != UserRole.ADMIN:
        pass  # Admin can update any task
    
    if title is not None:
        task.title = title
    if description is not None:
        task.description = description
    if status is not None:
        task.status = TaskStatus(status)
    if assigneeId is not None:
        assignee = User.query.get(assigneeId)
        if assignee:
            task.assignee_id = assigneeId
    
    db.session.commit()
    return task

@mutation.field("assignTask")
def resolve_assign_task(_, info, taskId, assigneeId):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    task = Task.query.get(taskId)
    if not task:
        raise Exception("Task not found")
    
    if not can_assign_tasks(current_user, task.project):
        raise Exception("Insufficient permissions")
    
    assignee = User.query.get(assigneeId)
    if not assignee:
        raise Exception("Assignee not found")
    
    task.assignee_id = assigneeId
    db.session.commit()
    return task

@mutation.field("deleteTask")
def resolve_delete_task(_, info, id):
    current_user = get_current_user()
    if not current_user:
        raise Exception("Authentication required")
    
    task = Task.query.get(id)
    if not task:
        raise Exception("Task not found")
    
    if current_user.role != UserRole.ADMIN and task.project.owner_id != current_user.id:
        raise Exception("Insufficient permissions")
    
    db.session.delete(task)
    db.session.commit()
    return True

# Type resolvers
@user_type.field("createdAt")
def resolve_user_created_at(user, info):
    return user.created_at.isoformat()

@user_type.field("role")
def resolve_user_role(user, info):
    role_mapping = {
        UserRole.ADMIN: 'ADMIN',
        UserRole.PROJECT_MANAGER: 'PROJECT_MANAGER', 
        UserRole.COORDINATOR: 'COORDINATOR'
    }
    return role_mapping.get(user.role, 'COORDINATOR')

@project_type.field("owner")
def resolve_project_owner(project, info):
    return project.owner

@project_type.field("tasks")
def resolve_project_tasks(project, info):
    return project.tasks

@project_type.field("createdAt")
def resolve_project_created_at(project, info):
    return project.created_at.isoformat()

@project_type.field("updatedAt")
def resolve_project_updated_at(project, info):
    return project.updated_at.isoformat()

@task_type.field("project")
def resolve_task_project(task, info):
    return task.project

@task_type.field("assignee")
def resolve_task_assignee(task, info):
    return task.assignee

@task_type.field("createdAt")
def resolve_task_created_at(task, info):
    return task.created_at.isoformat()

@task_type.field("updatedAt")
def resolve_task_updated_at(task, info):
    return task.updated_at.isoformat()

schema = make_executable_schema(type_defs, query, mutation, user_type, project_type, task_type)