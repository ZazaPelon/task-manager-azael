const API_URL = 'http://localhost:3000/api';

let currentEditId = null;

// Load tasks on page load
document.addEventListener('DOMContentLoaded', () => {
    loadTasks();
    document.getElementById('createBtn').addEventListener('click', createOrUpdateTask);
});

async function loadTasks() {
    try {
        const response = await fetch(`${API_URL}/tasks`);
        if (!response.ok) throw new Error('Failed to load tasks');
        const tasks = await response.json();
        displayTasks(tasks);
    } catch (error) {
        showError('Error loading tasks: ' + error.message);
    }
}

function displayTasks(tasks) {
    const container = document.getElementById('tasksContainer');
    
    if (tasks.length === 0) {
        container.innerHTML = '<p style="text-align: center; color: #666;">No tasks yet. Create your first task!</p>';
        return;
    }
    
    container.innerHTML = tasks.map(task => `
        <div class="task-card">
            <div class="task-status status-${task.status}">${task.status.replace('_', ' ').toUpperCase()}</div>
            <h3>${escapeHtml(task.title)}</h3>
            <p>${escapeHtml(task.description || 'No description')}</p>
            <small>Created: ${new Date(task.created_at).toLocaleDateString()}</small>
            <div class="task-actions">
                <button class="edit-btn" onclick="editTask(${task.id})">✏️ Edit</button>
                <button class="delete-btn" onclick="deleteTask(${task.id})">🗑️ Delete</button>
            </div>
        </div>
    `).join('');
}

async function createOrUpdateTask() {
    const title = document.getElementById('taskTitle').value.trim();
    const description = document.getElementById('taskDesc').value;
    const status = document.getElementById('taskStatus').value;
    
    if (!title) {
        showError('Title is required');
        return;
    }
    
    const taskData = { title, description, status };
    
    try {
        let response;
        if (currentEditId) {
            response = await fetch(`${API_URL}/tasks/${currentEditId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
        } else {
            response = await fetch(`${API_URL}/tasks`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(taskData)
            });
        }
        
        if (!response.ok) throw new Error('Operation failed');
        
        resetForm();
        loadTasks();
        showSuccess(currentEditId ? 'Task updated!' : 'Task created!');
    } catch (error) {
        showError('Error: ' + error.message);
    }
}

async function editTask(id) {
    try {
        const response = await fetch(`${API_URL}/tasks/${id}`);
        if (!response.ok) throw new Error('Task not found');
        const task = await response.json();
        
        document.getElementById('taskTitle').value = task.title;
        document.getElementById('taskDesc').value = task.description || '';
        document.getElementById('taskStatus').value = task.status;
        currentEditId = id;
        
        document.getElementById('createBtn').textContent = '✏️ Update Task';
        document.getElementById('createBtn').style.background = '#28a745';
    } catch (error) {
        showError('Error loading task for edit');
    }
}

async function deleteTask(id) {
    if (!confirm('Are you sure you want to delete this task?')) return;
    
    try {
        const response = await fetch(`${API_URL}/tasks/${id}`, {
            method: 'DELETE'
        });
        
        if (!response.ok) throw new Error('Delete failed');
        
        loadTasks();
        showSuccess('Task deleted!');
        
        if (currentEditId === id) resetForm();
    } catch (error) {
        showError('Error deleting task');
    }
}

function resetForm() {
    document.getElementById('taskTitle').value = '';
    document.getElementById('taskDesc').value = '';
    document.getElementById('taskStatus').value = 'pending';
    currentEditId = null;
    document.getElementById('createBtn').textContent = '➕ Create Task';
    document.getElementById('createBtn').style.background = '#667eea';
}

function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error';
    errorDiv.textContent = message;
    document.querySelector('.task-form').prepend(errorDiv);
    setTimeout(() => errorDiv.remove(), 3000);
}

function showSuccess(message) {
    const successDiv = document.createElement('div');
    successDiv.className = 'success';
    successDiv.textContent = message;
    document.querySelector('.task-form').prepend(successDiv);
    setTimeout(() => successDiv.remove(), 3000);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}