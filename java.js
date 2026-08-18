document.addEventListener('DOMContentLoaded', () => {
  let tasks = JSON.parse(localStorage.getItem('tasks')) || [
    {
      id: 1,
      title: 'Review Project Proposal',
      description: 'Read through the initial draft and provide feedback on the budget section.',
      dueDate: '2026-08-10',
      completed: true,
    },
    {
      id: 2,
      title: 'Team Sync Meeting',
      description: undefined,
      dueDate: '2026-08-11',
      completed: false,
    },
    {
      id: 3,
      title: 'Database Optimization',
      description: 'Run index tuning scripts on the production cluster to improve query response times.',
      dueDate: '2026-08-12',
      completed: false,
    },
    {
      id: 4,
      title: 'Gym Session',
      description: 'Cardio and upper body workout.',
      dueDate: '2026-08-12',
      completed: true,
    },
    {
      id: 5,
      title: 'Doctor Appointment',
      description: undefined,
      dueDate: '2026-08-14',
      completed: false,
    },
    {
      id: 6,
      title: 'Grocery Shopping',
      description: 'Pick up milk, eggs, chicken breast, and fresh vegetables.Pick up milk, eggs, chicken breast, and fresh vegetables.',
      dueDate: '2026-08-15',
      completed: false,
    },
    {
      id: 7,
      title: 'Submit Expense Reports',
      description: 'Compile and upload all travel receipts from the Q2 conference.',
      dueDate: '2026-08-17',
      completed: true,
    },
    {
      id: 8,
      title: 'Update Documentation',
      description: 'Document the new API endpoints added during the last sprint.',
      dueDate: '2026-08-18',
      completed: false,
    },
    {
      id: 9,
      title: 'Car Maintenance',
      description: 'Scheduled oil change and tire rotation at the local dealership.',
      dueDate: '2026-08-19',
      completed: false,
    },
    {
      id: 10,
      title: 'Plan Weekend Getaway',
      description: undefined,
      dueDate: '2026-08-20',
      completed: false,
    },
    {
      id: 11,
      title: 'Plan Weekend Getaway',
      description: 'Check the authentication middleware logic for potential edge cases.',
      dueDate: '2026-08-21',
      completed: true,
    },
    {
      id: 12,
      title: 'Call Parents',
      description: 'Catch up and finalize plans for Sunday dinner',
      dueDate: '2026-08-23',
      completed: false,
    },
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
