document.addEventListener('DOMContentLoaded', () => {

  let tasks = JSON.parse(localStorage.getItem('tasks')) || [

  ];
 
  const ongoingTaskContainer = document.getElementById('ongoing-task');

  const overdueTaskContainer = document.getElementById('overdue-task');

  const completedTaskContainer = document.getElementById('completed-task');

  const form = document.getElementById('task-form');

  const submitBtn = form.querySelector('button[type="submit"]');

  const globalEditBtn = document.getElementById('global-edit-btn');

  const globalDeleteBtn = document.getElementById('global-delete-btn');

  const selectedTaskIds = new Set();

  const dueDateInput = form.querySelector('#task-due-date');

  const todayStr = new Date().toISOString().split('T')[0];

  if (dueDateInput) {

    dueDateInput.setAttribute('min', todayStr);

  }
 
  function isOverdue(dueDate) {

    if (!dueDate) return false;

    const today = new Date();

    const due = new Date(dueDate);

    return due < new Date(today.getFullYear(), today.getMonth(), today.getDate());

  }
 
  function saveTasks() {

    localStorage.setItem('tasks', JSON.stringify(tasks));

  }
 
  function updateGlobalButtonsState() {

    const selectedCount = selectedTaskIds.size;

    globalEditBtn.disabled = selectedCount !== 1;

    globalDeleteBtn.disabled = selectedCount === 0;

  }
 
  function enterEditMode(task, taskDiv) {

    taskDiv.innerHTML = '';

    taskDiv.style.display = 'block';
 
    const titleInput = document.createElement('input');

    titleInput.type = 'text';

    titleInput.value = task.title;

    titleInput.className = 'border rounded px-4 py-3 w-full mb-4 text-lg block';
 
    const descInput = document.createElement('textarea');

    descInput.value = task.description || '';

    descInput.className = 'border rounded px-4 py-3 w-full mb-4 resize-none text-base block';

    descInput.rows = 5;
 
    const dueDateInput = document.createElement('input');

    dueDateInput.type = 'date';

    dueDateInput.value = task.dueDate || '';

    dueDateInput.className = 'border rounded px-4 py-3 w-full mb-4 text-lg block';
 
    const saveBtn = document.createElement('button');

    saveBtn.textContent = 'Save';

    saveBtn.className = 'mr-2 px-5 py-2 bg-green-600 text-white rounded hover:bg-green-700 transition text-lg';
 
    const cancelBtn = document.createElement('button');

    cancelBtn.textContent = 'Cancel';

    cancelBtn.className = 'px-5 py-2 bg-gray-400 text-white rounded hover:bg-gray-500 transition text-lg';
 
    const btnContainer = document.createElement('div');

    btnContainer.className = 'flex space-x-3 mt-2';

    btnContainer.appendChild(saveBtn);

    btnContainer.appendChild(cancelBtn);
 
    taskDiv.appendChild(titleInput);

    taskDiv.appendChild(descInput);

    taskDiv.appendChild(dueDateInput);

    taskDiv.appendChild(btnContainer);
 
    saveBtn.addEventListener('click', () => {

      const newTitle = titleInput.value.trim();

      if (!newTitle) {

        alert('Task title cannot be empty.');

        return;

      }

      task.title = newTitle;

      task.description = descInput.value.trim();

      task.dueDate = dueDateInput.value;
 
      saveTasks();

      renderTasks();

    });
 
    cancelBtn.addEventListener('click', () => {

      renderTasks();

    });

  }
 
  function createTaskElement(task) {

    const taskDiv = document.createElement('div');

    taskDiv.dataset.taskId = task.id;

    taskDiv.className = 'p-4 border border-slate-300 rounded-xl bg-slate-50 shadow-sm flex items-center justify-between cursor-pointer';
 
    if (selectedTaskIds.has(task.id)) {

      taskDiv.classList.add('border-blue-600', 'bg-blue-200');

    } else {

      taskDiv.classList.remove('border-blue-600', 'bg-blue-200');

    }
 
    const leftDiv = document.createElement('div');

    leftDiv.className = 'flex flex-col';
 
    const title = document.createElement('h3');

    title.className = 'font-semibold text-lg';

    title.textContent = task.title;
 
    const desc = document.createElement('p');

    desc.className = 'text-sm text-slate-700 my-1';

    desc.textContent = task.description || '';
 
    const due = document.createElement('p');

    due.className = 'text-xs text-slate-500';

    due.textContent = task.dueDate ? `Due: ${task.dueDate}` : '';
 
    leftDiv.appendChild(title);

    if (task.description) leftDiv.appendChild(desc);

    if (task.dueDate) leftDiv.appendChild(due);
 
    taskDiv.appendChild(leftDiv);
 
    const completedBtn = document.createElement('button');

    completedBtn.textContent = task.completed ? '✓' : '▢';

    completedBtn.className = task.completed

      ? 'px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 transition'

      : 'px-3 py-1 bg-gray-300 text-gray-700 rounded hover:bg-gray-400 transition';
 
    completedBtn.addEventListener('click', (e) => {

      e.stopPropagation();

      task.completed = !task.completed;

      saveTasks();

      renderTasks();

    });
 
    taskDiv.appendChild(completedBtn);
 
    taskDiv.addEventListener('click', () => {

      if (selectedTaskIds.has(task.id)) {

        selectedTaskIds.delete(task.id);

        taskDiv.classList.remove('border-blue-600', 'bg-blue-200');

      } else {

        selectedTaskIds.add(task.id);

        taskDiv.classList.add('border-blue-600', 'bg-blue-200');

      }

      updateGlobalButtonsState();

    });
 
    return taskDiv;

  }
 
  function renderTasks() {

    ongoingTaskContainer.innerHTML = '';

    overdueTaskContainer.innerHTML = '';

    completedTaskContainer.innerHTML = '';
 
    selectedTaskIds.clear();

    updateGlobalButtonsState();
 
    tasks.forEach((task) => {

      const taskEl = createTaskElement(task);
 
      if (task.completed) {

        completedTaskContainer.appendChild(taskEl);

      } else if (isOverdue(task.dueDate)) {

        overdueTaskContainer.appendChild(taskEl);

      } else {

        ongoingTaskContainer.appendChild(taskEl);

      }

    });

  }
 
  globalEditBtn.addEventListener('click', () => {

    if (selectedTaskIds.size !== 1) return;

    const taskId = [...selectedTaskIds][0];

    const task = tasks.find(t => t.id === taskId);

    if (!task) return;
 
    const allContainers = [ongoingTaskContainer, overdueTaskContainer, completedTaskContainer];

    let taskDiv = null;

    for (const container of allContainers) {

      taskDiv = container.querySelector(`[data-task-id="${taskId}"]`);

      if (taskDiv) break;

    }
 
    if (taskDiv) {

      enterEditMode(task, taskDiv);

    }

  });
 
  globalDeleteBtn.addEventListener('click', () => {

    if (selectedTaskIds.size === 0) return;

    if (!confirm(`Delete ${selectedTaskIds.size} selected task(s)?`)) return;
 
    tasks = tasks.filter(t => !selectedTaskIds.has(t.id));

    selectedTaskIds.clear();

    saveTasks();

    renderTasks();

    updateGlobalButtonsState();

  });
 
  form.addEventListener('submit', (e) => {

    e.preventDefault();
 
    submitBtn.disabled = true;

    submitBtn.innerText = "Adding...";
 
    setTimeout(() => {

      submitBtn.disabled = false;

      submitBtn.innerText = "Add Task";

    }, 2500);
 
    const titleInput = form.querySelector('#title');

    const descInput = form.querySelector('#task-description');

    const dueDateInput = form.querySelector('#task-due-date');
 
    const newTitle = titleInput.value.trim();

    const newDesc = descInput.value.trim();

    const newDueDate = dueDateInput.value;
 
    if (!newTitle) {

      alert('Please enter a task title.');

      submitBtn.disabled = false;

      submitBtn.innerText = "Add Task";

      return;

    }
 
    const newTask = {

      id: tasks.length ? tasks[tasks.length - 1].id + 1 : 1,

      title: newTitle,

      description: newDesc,

      dueDate: newDueDate,

      completed: false,

    };
 
    tasks.push(newTask);

    saveTasks();

    form.reset();

    renderTasks();

  });
 
  renderTasks();

});