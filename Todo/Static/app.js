/**
 * TaskFlow — Application Logic
 * State-driven todo application with storage sync, filtering, sorting, and UI feedback
 */

// ==========================================================================
// Application State
// ==========================================================================
let state = {
  todos: [],
  filter: 'all',
  sortBy: 'dateCreatedDesc',
  searchQuery: '',
  theme: 'dark'
};

// SVG Progress Ring Constants
const PROGRESS_CIRCUMFERENCE = 2 * Math.PI * 50; // 314.16

// ==========================================================================
// Initialization and Event Listeners
// ==========================================================================
document.addEventListener('DOMContentLoaded', () => {
  loadStateFromLocalStorage();
  initTheme();
  initDOMReferences();
  setupEventListeners();
  render();
});

// Cache DOM elements
let DOM = {};
function initDOMReferences() {
  DOM.todoForm = document.getElementById('todoForm');
  DOM.taskInput = document.getElementById('taskInput');
  DOM.categorySelect = document.getElementById('categorySelect');
  DOM.dueDateInput = document.getElementById('dueDateInput');
  DOM.searchInput = document.getElementById('searchInput');
  DOM.sortSelect = document.getElementById('sortSelect');
  DOM.todoList = document.getElementById('todoList');
  DOM.themeToggleBtn = document.getElementById('themeToggleBtn');
  DOM.clearCompletedBtn = document.getElementById('clearCompletedBtn');
  
  DOM.totalTasksCount = document.getElementById('totalTasksCount');
  DOM.completedTasksCount = document.getElementById('completedTasksCount');
  DOM.pendingTasksCount = document.getElementById('pendingTasksCount');
  DOM.progressPercentage = document.getElementById('progressPercentage');
  DOM.progressCircle = document.getElementById('progressCircle');
  DOM.toastContainer = document.getElementById('toastContainer');
  DOM.filterTabs = document.querySelectorAll('.filter-tab');
  
  // Set tomorrow as default due date
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  DOM.dueDateInput.value = tomorrow.toISOString().split('T')[0];
}

function setupEventListeners() {
  // Form submission
  DOM.todoForm.addEventListener('submit', handleAddTask);
  
  // Search input
  DOM.searchInput.addEventListener('input', handleSearch);
  
  // Filter tabs
  DOM.filterTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      DOM.filterTabs.forEach(t => {
        t.classList.remove('active');
        t.setAttribute('aria-selected', 'false');
      });
      tab.classList.add('active');
      tab.setAttribute('aria-selected', 'true');
      state.filter = tab.dataset.filter;
      render();
    });
  });
  
  // Sorting selection
  DOM.sortSelect.addEventListener('change', (e) => {
    state.sortBy = e.target.value;
    render();
  });
  
  // Clear completed tasks
  DOM.clearCompletedBtn.addEventListener('click', handleClearCompleted);
  
  // Theme toggle button
  DOM.themeToggleBtn.addEventListener('click', toggleTheme);
  
  // Delegation for list interactions (Check, Delete, Edit, Save)
  DOM.todoList.addEventListener('click', handleListClick);
  DOM.todoList.addEventListener('dblclick', handleListDblClick);
  DOM.todoList.addEventListener('focusout', handleEditBlur);
  DOM.todoList.addEventListener('keydown', handleEditKeyDown);
}

// ==========================================================================
// State & Storage Methods
// ==========================================================================
function loadStateFromLocalStorage() {
  const storedTodos = localStorage.getItem('taskflow_todos');
  if (storedTodos) {
    try {
      state.todos = JSON.parse(storedTodos);
    } catch (e) {
      state.todos = [];
      showToast('Error reading tasks from storage', 'warning');
    }
  } else {
    // Demo data for fresh experience
    state.todos = [
      {
        id: '1',
        text: 'Review project requirements & specs',
        completed: true,
        priority: 'high',
        category: 'Work',
        dueDate: new Date().toISOString().split('T')[0],
        dateCreated: new Date(Date.now() - 3600000 * 2).toISOString()
      },
      {
        id: '2',
        text: 'Design premium custom glassmorphic UI',
        completed: false,
        priority: 'medium',
        category: 'Work',
        dueDate: new Date().toISOString().split('T')[0],
        dateCreated: new Date(Date.now() - 3600000).toISOString()
      },
      {
        id: '3',
        text: 'Drink 2.5L of water & stretch',
        completed: false,
        priority: 'low',
        category: 'Wellness',
        dueDate: new Date(Date.now() + 86400000).toISOString().split('T')[0],
        dateCreated: new Date().toISOString()
      }
    ];
    saveStateToLocalStorage();
  }
  
  state.theme = localStorage.getItem('taskflow_theme') || 'dark';
}

function saveStateToLocalStorage() {
  localStorage.setItem('taskflow_todos', JSON.stringify(state.todos));
}

// ==========================================================================
// Theme Logic
// ==========================================================================
function initTheme() {
  const currentTheme = localStorage.getItem('taskflow_theme') || 'dark';
  document.documentElement.setAttribute('data-theme', currentTheme);
  state.theme = currentTheme;
}

function toggleTheme() {
  const nextTheme = state.theme === 'dark' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', nextTheme);
  state.theme = nextTheme;
  localStorage.setItem('taskflow_theme', nextTheme);
  showToast(`Switched to ${nextTheme} theme`, 'info');
}

// ==========================================================================
// Add, Delete, Toggle, Edit Actions
// ==========================================================================
function handleAddTask(e) {
  e.preventDefault();
  
  const text = DOM.taskInput.value.trim();
  if (!text) return;
  
  const priority = document.querySelector('input[name="priority"]:checked').value;
  const category = DOM.categorySelect.value;
  const dueDate = DOM.dueDateInput.value;
  
  const newTodo = {
    id: Date.now().toString(),
    text,
    completed: false,
    priority,
    category,
    dueDate: dueDate || null,
    dateCreated: new Date().toISOString()
  };
  
  state.todos.push(newTodo);
  saveStateToLocalStorage();
  render();
  
  // Reset Form Text
  DOM.taskInput.value = '';
  DOM.taskInput.focus();
  
  showToast('Task added successfully', 'success');
}

function handleListClick(e) {
  const target = e.target;
  const todoItem = target.closest('.todo-item');
  if (!todoItem) return;
  
  const id = todoItem.dataset.id;
  
  // Complete checkbox toggle
  if (target.classList.contains('checkbox-input') || target.classList.contains('checkmark')) {
    toggleTodoComplete(id);
  }
  
  // Delete task
  if (target.closest('.btn-delete')) {
    animateAndDeleteTodo(todoItem, id);
  }
  
  // Edit icon trigger
  if (target.closest('.btn-edit')) {
    enableEditMode(todoItem);
  }
  
  // Save edit button
  if (target.closest('.btn-save')) {
    saveTaskEdit(todoItem);
  }
}

function toggleTodoComplete(id) {
  const todoIndex = state.todos.findIndex(t => t.id === id);
  if (todoIndex === -1) return;
  
  state.todos[todoIndex].completed = !state.todos[todoIndex].completed;
  saveStateToLocalStorage();
  render();
  
  const statusText = state.todos[todoIndex].completed ? 'completed' : 'reactivated';
  showToast(`Task ${statusText}`, 'success');
}

function animateAndDeleteTodo(todoItemElement, id) {
  todoItemElement.classList.add('fade-out');
  
  // Wait for the slide/fade animation to complete before actually modifying array and rendering
  setTimeout(() => {
    state.todos = state.todos.filter(t => t.id !== id);
    saveStateToLocalStorage();
    render();
    showToast('Task deleted', 'info');
  }, 300);
}

function handleClearCompleted() {
  const completedCount = state.todos.filter(t => t.completed).length;
  if (completedCount === 0) {
    showToast('No completed tasks to clear', 'info');
    return;
  }
  
  // Apply fade-out class to all completed items first
  const completedItems = DOM.todoList.querySelectorAll('.todo-item.completed');
  completedItems.forEach(item => item.classList.add('fade-out'));
  
  setTimeout(() => {
    state.todos = state.todos.filter(t => !t.completed);
    saveStateToLocalStorage();
    render();
    showToast(`Cleared ${completedCount} completed tasks`, 'info');
  }, 300);
}

// ==========================================================================
// Edit Mode Logic
// ==========================================================================
function handleListDblClick(e) {
  const todoItem = e.target.closest('.todo-item');
  if (!todoItem || todoItem.classList.contains('completed')) return;
  
  // Prevent edit triggering on buttons
  if (e.target.closest('.todo-item-actions') || e.target.closest('.custom-checkbox-wrapper')) {
    return;
  }
  
  enableEditMode(todoItem);
}

function enableEditMode(todoItem) {
  if (todoItem.classList.contains('editing')) return;
  
  const textSpan = todoItem.querySelector('.todo-text');
  const currentText = textSpan.textContent;
  
  // Create input
  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'todo-edit-input';
  input.value = currentText;
  
  // Replace span with input
  textSpan.replaceWith(input);
  input.focus();
  
  // Select all text in input
  input.setSelectionRange(0, input.value.length);
  
  // Add class
  todoItem.classList.add('editing');
  
  // Toggle buttons
  const editBtn = todoItem.querySelector('.btn-edit');
  if (editBtn) {
    editBtn.className = 'todo-action-btn btn-save';
    editBtn.innerHTML = '<i data-lucide="check" class="action-icon"></i>';
    lucide.createIcons();
  }
}

function saveTaskEdit(todoItem) {
  const input = todoItem.querySelector('.todo-edit-input');
  if (!input) return;
  
  const newText = input.value.trim();
  const id = todoItem.dataset.id;
  
  if (newText) {
    const todoIndex = state.todos.findIndex(t => t.id === id);
    if (todoIndex !== -1) {
      state.todos[todoIndex].text = newText;
      saveStateToLocalStorage();
      showToast('Task updated', 'success');
    }
  }
  
  render();
}

function handleEditBlur(e) {
  if (!e.relatedTarget || !e.relatedTarget.closest('.btn-save')) {
    const todoItem = e.target.closest('.todo-item.editing');
    if (todoItem) {
      saveTaskEdit(todoItem);
    }
  }
}

function handleEditKeyDown(e) {
  const todoItem = e.target.closest('.todo-item.editing');
  if (!todoItem) return;
  
  if (e.key === 'Enter') {
    saveTaskEdit(todoItem);
  } else if (e.key === 'Escape') {
    render(); // Cancels edit mode by rerendering the stable state
    showToast('Edit cancelled', 'info');
  }
}

// ==========================================================================
// Search & Filter state changes
// ==========================================================================
function handleSearch(e) {
  state.searchQuery = e.target.value.toLowerCase();
  render();
}

// ==========================================================================
// Calculations and Relative Dates
// ==========================================================================
function getPriorityValue(priorityStr) {
  switch (priorityStr) {
    case 'high': return 3;
    case 'medium': return 2;
    case 'low': return 1;
    default: return 0;
  }
}

function getRelativeDateString(dateStr) {
  if (!dateStr) return '';
  
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  
  const targetDate = new Date(dateStr);
  targetDate.setHours(0, 0, 0, 0);
  
  const diffTime = targetDate.getTime() - today.getTime();
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  
  if (diffDays === 0) return 'Today';
  if (diffDays === 1) return 'Tomorrow';
  if (diffDays === -1) return 'Yesterday';
  if (diffDays > 1 && diffDays <= 7) return `In ${diffDays} days`;
  if (diffDays < -1) return `${Math.abs(diffDays)} days overdue`;
  
  // For dates further out
  return targetDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
}

function isOverdue(dateStr) {
  if (!dateStr) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const targetDate = new Date(dateStr);
  targetDate.setHours(0, 0, 0, 0);
  return targetDate < today;
}

// ==========================================================================
// Render Logic
// ==========================================================================
function render() {
  renderStats();
  renderTodoList();
  lucide.createIcons(); // Initialize loaded SVGs
}

function renderStats() {
  const total = state.todos.length;
  const completed = state.todos.filter(t => t.completed).length;
  const pending = total - completed;
  
  DOM.totalTasksCount.textContent = total;
  DOM.completedTasksCount.textContent = completed;
  DOM.pendingTasksCount.textContent = pending;
  
  // Percent complete
  const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
  DOM.progressPercentage.textContent = `${percentage}%`;
  
  // SVG Stroke offset animate
  const strokeOffset = PROGRESS_CIRCUMFERENCE - (percentage / 100) * PROGRESS_CIRCUMFERENCE;
  DOM.progressCircle.style.strokeDashoffset = strokeOffset;
}

function renderTodoList() {
  DOM.todoList.innerHTML = '';
  
  // 1. Filter
  let filteredTodos = state.todos.filter(todo => {
    // Status Filter
    if (state.filter === 'active' && todo.completed) return false;
    if (state.filter === 'completed' && !todo.completed) return false;
    
    // Search Query
    if (state.searchQuery) {
      return todo.text.toLowerCase().includes(state.searchQuery) ||
             todo.category.toLowerCase().includes(state.searchQuery);
    }
    
    return true;
  });
  
  // 2. Sort
  filteredTodos.sort((a, b) => {
    if (state.sortBy === 'dateCreatedDesc') {
      return new Date(b.dateCreated) - new Date(a.dateCreated);
    }
    if (state.sortBy === 'dateCreatedAsc') {
      return new Date(a.dateCreated) - new Date(b.dateCreated);
    }
    if (state.sortBy === 'dueDateAsc') {
      if (!a.dueDate) return 1;
      if (!b.dueDate) return -1;
      return new Date(a.dueDate) - new Date(b.dueDate);
    }
    if (state.sortBy === 'priorityDesc') {
      return getPriorityValue(b.priority) - getPriorityValue(a.priority);
    }
    return 0;
  });
  
  // 3. Render
  if (filteredTodos.length === 0) {
    DOM.todoList.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon-wrapper">
          <i data-lucide="sparkles" class="empty-icon"></i>
        </div>
        <h3>No matches found</h3>
        <p>${state.todos.length === 0 ? 'Create a task to get started!' : 'Try modifying your search or filters.'}</p>
      </div>
    `;
    return;
  }
  
  filteredTodos.forEach(todo => {
    const todoEl = document.createElement('div');
    todoEl.className = `todo-item ${todo.completed ? 'completed' : ''}`;
    todoEl.dataset.id = todo.id;
    
    // Category classes
    const catClass = `cat-${todo.category.toLowerCase()}`;
    
    // Due Date
    const isTodoOverdue = isOverdue(todo.dueDate) && !todo.completed;
    const relativeDate = getRelativeDateString(todo.dueDate);
    const dateBadgeHtml = todo.dueDate 
      ? `<span class="badge-date ${isTodoOverdue ? 'overdue' : ''}">
           <i data-lucide="calendar" class="badge-date-icon"></i> 
           ${relativeDate}
         </span>`
      : '';
      
    todoEl.innerHTML = `
      <div class="todo-item-left">
        <label class="custom-checkbox-wrapper">
          <input type="checkbox" class="checkbox-input" ${todo.completed ? 'checked' : ''}>
          <span class="checkmark"></span>
        </label>
        
        <div class="todo-content-block">
          <span class="todo-text">${escapeHTML(todo.text)}</span>
          <div class="todo-meta">
            <span class="prio-dot ${todo.priority}" title="Priority: ${todo.priority}"></span>
            <span class="badge-tag ${catClass}">${todo.category}</span>
            ${dateBadgeHtml}
          </div>
        </div>
      </div>
      
      <div class="todo-item-actions">
        ${!todo.completed ? `
          <button class="todo-action-btn btn-edit" aria-label="Edit task">
            <i data-lucide="edit-3" class="action-icon"></i>
          </button>
        ` : ''}
        <button class="todo-action-btn btn-delete" aria-label="Delete task">
          <i data-lucide="trash" class="action-icon"></i>
        </button>
      </div>
    `;
    
    DOM.todoList.appendChild(todoEl);
  });
}

// Helper to escape HTML tags to prevent XSS injection
function escapeHTML(str) {
  return str.replace(/[&<>'"]/g, 
    tag => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      "'": '&#39;',
      '"': '&quot;'
    }[tag] || tag)
  );
}

// ==========================================================================
// Toast Notifications System
// ==========================================================================
function showToast(message, type = 'info') {
  if (!DOM.toastContainer) return;
  
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  
  let iconName = 'info';
  if (type === 'success') iconName = 'check-circle-2';
  if (type === 'warning') iconName = 'alert-triangle';
  
  toast.innerHTML = `
    <i data-lucide="${iconName}" class="toast-icon"></i>
    <span class="toast-message">${message}</span>
  `;
  
  DOM.toastContainer.appendChild(toast);
  lucide.createIcons();
  
  // Slide down & remove after delay
  setTimeout(() => {
    toast.classList.add('removing');
    // Allow animation to end before removal
    toast.addEventListener('transitionend', () => {
      toast.remove();
    });
  }, 3000);
}
