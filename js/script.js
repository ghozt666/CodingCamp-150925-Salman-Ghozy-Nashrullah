document.addEventListener('DOMContentLoaded', function() {
    // DOM elements
    const todoForm = document.getElementById('todo-form');
    const todoInput = document.getElementById('todo-input');
    const dateInput = document.getElementById('date-input');
    const todoList = document.getElementById('todo-list');
    const filterBtns = document.querySelectorAll('.filter-btn');
    const emptyState = document.getElementById('empty-state');
    
    // State management
    let todos = JSON.parse(localStorage.getItem('todos')) || [];
    let currentFilter = 'all';
    
    // Initialize the app
    function init() {
        renderTodos();
        setupEventListeners();
        
        // Set today's date as the default for the date input
        const today = new Date().toISOString().split('T')[0];
        dateInput.value = today;
        dateInput.min = today;
    }
    
    // Set up event listeners
    function setupEventListeners() {
        todoForm.addEventListener('submit', addTodo);
        
        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                // Update active filter button
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');
                
                // Filter todos
                currentFilter = btn.dataset.filter;
                renderTodos();
            });
        });
        
        // Prevent past dates
        dateInput.addEventListener('change', function() {
            const today = new Date().toISOString().split('T')[0];
            if (this.value < today) {
                this.value = today;
            }
        });
    }
    
    // Add a new todo
    function addTodo(e) {
        e.preventDefault();
        
        // Validate form
        if (!validateForm()) return;
        
        // Create new todo object
        const newTodo = {
            id: Date.now(),
            text: todoInput.value.trim(),
            date: dateInput.value,
            completed: false
        };
        
        // Add to todos array
        todos.push(newTodo);
        
        // Save to localStorage
        saveTodos();
        
        // Clear form and re-render
        todoInput.value = '';
        renderTodos();
        
        // Reset validation
        resetValidation();
    }
    
    // Validate form inputs
    function validateForm() {
        let isValid = true;
        
        // Reset previous errors
        resetValidation();
        
        // Validate todo text
        if (todoInput.value.trim() === '') {
            document.getElementById('todo-error').textContent = 'Task description is required';
            todoInput.style.borderColor = '#e74c3c';
            isValid = false;
        }
        
        // Validate date
        if (dateInput.value === '') {
            document.getElementById('date-error').textContent = 'Date is required';
            dateInput.style.borderColor = '#e74c3c';
            isValid = false;
        }
        
        return isValid;
    }
    
    // Reset validation styles and messages
    function resetValidation() {
        document.getElementById('todo-error').textContent = '';
        document.getElementById('date-error').textContent = '';
        todoInput.style.borderColor = '#ddd';
        dateInput.style.borderColor = '#ddd';
    }
    
    // Render todos based on current filter
    function renderTodos() {
        // Filter todos
        let filteredTodos = [];
        
        switch(currentFilter) {
            case 'active':
                filteredTodos = todos.filter(todo => !todo.completed);
                break;
            case 'completed':
                filteredTodos = todos.filter(todo => todo.completed);
                break;
            default:
                filteredTodos = todos;
        }
        
        // Clear the list
        todoList.innerHTML = '';
        
        // Show empty state if no todos
        if (filteredTodos.length === 0) {
            const emptyText = currentFilter === 'all' ? 
                'No tasks yet. Add a task to get started!' :
                `No ${currentFilter} tasks.`;
            
            emptyState.textContent = emptyText;
            todoList.appendChild(emptyState);
            return;
        }
        
        // Create todo items
        filteredTodos.forEach(todo => {
            const todoElement = createTodoElement(todo);
            todoList.appendChild(todoElement);
        });
    }
    
    // Create DOM element for a todo
    function createTodoElement(todo) {
        const todoItem = document.createElement('div');
        todoItem.className = 'todo-item';
        todoItem.dataset.id = todo.id;
        
        if (todo.completed) {
            todoItem.classList.add('completed');
        }
        
        // Check if task is overdue
        const today = new Date();
        const taskDate = new Date(todo.date);
        if (!todo.completed && taskDate < today) {
            todoItem.classList.add('overdue');
        }
        
        todoItem.innerHTML = `
            <input type="checkbox" class="todo-checkbox" ${todo.completed ? 'checked' : ''}>
            <div class="todo-content">
                <div class="todo-text">${todo.text}</div>
                <div class="todo-date">Due: ${formatDate(todo.date)}</div>
            </div>
            <button class="delete-btn">×</button>
        `;
        
        // Add event listeners to the checkbox and delete button
        const checkbox = todoItem.querySelector('.todo-checkbox');
        checkbox.addEventListener('change', () => toggleTodoComplete(todo.id));
        
        const deleteBtn = todoItem.querySelector('.delete-btn');
        deleteBtn.addEventListener('click', () => deleteTodo(todo.id));
        
        return todoItem;
    }
    
    // Toggle todo completion status
    function toggleTodoComplete(id) {
        todos = todos.map(todo => {
            if (todo.id === id) {
                return {...todo, completed: !todo.completed};
            }
            return todo;
        });
        
        saveTodos();
        renderTodos();
    }
    
    // Delete a todo
    function deleteTodo(id) {
        todos = todos.filter(todo => todo.id !== id);
        saveTodos();
        renderTodos();
    }
    
    // Format date for display
    function formatDate(dateString) {
        const options = { year: 'numeric', month: 'short', day: 'numeric' };
        return new Date(dateString).toLocaleDateString(undefined, options);
    }
    
    // Save todos to localStorage
    function saveTodos() {
        localStorage.setItem('todos', JSON.stringify(todos));
    }
    
    // Initialize the app
    init();
});