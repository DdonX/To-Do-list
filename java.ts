export {};

interface Task {
  id: number;
  title: string;
  description: string;
  dueDate?: string;
  completed: boolean;
}

const ongoingTaskContainer = document.getElementById('ongoing-task') as HTMLElement;
const overdueTaskContainer = document.getElementById('overdue-task') as HTMLElement;
const completedTaskContainer = document.getElementById('completed-task') as HTMLElement;
const form = document.getElementById('task-form') as HTMLFormElement;
const submitBtn = form?.querySelector('button[type="submit"]') as HTMLButtonElement;
const globalEditBtn = document.getElementById('global-edit-btn') as HTMLButtonElement;
const globalDeleteBtn = document.getElementById('global-delete-btn') as HTMLButtonElement;

const selectedTaskIds = new Set<number>();
let tasks: Task[] = JSON.parse(localStorage.getItem('tasks') || '[]');

const dueDateInput = form?.querySelector('#task-due-date') as HTMLInputElement | null;
const todayStr = new Date().toISOString().split('T')[0] || '';
if (dueDateInput) {
  dueDateInput.setAttribute('min', todayStr);
}

function isOverdue(dueDate?: string): boolean {
  if (!dueDate) return false;
  const today = new Date();
  const due = new Date(dueDate);
  return due < new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function saveTasks(): void {
  localStorage.setItem('tasks', JSON.stringify(tasks));
}

function updateGlobalButtonsState(): void {
  if (!globalEditBtn || !globalDeleteBtn) return;
  const selectedCount = selectedTaskIds.size;
  globalEditBtn.disabled = selectedCount !== 1;
  globalDeleteBtn.disabled = selectedCount === 0;
}

function enterEditMode(task: Task, taskDiv: HTMLElement): void {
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

  const editDueDateInput = document.createElement('input');
  editDueDateInput.type = 'date';
  editDueDateInput.value = task.dueDate || '';
  editDueDateInput.className = 'border rounded px-4 py-3 w-full mb-4 text-lg block';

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
  taskDiv.appendChild(editDueDateInput);
  taskDiv.appendChild(btnContainer);

  saveBtn.addEventListener('click', () => {
    const newTitle = titleInput.value.trim();
    
    task.title = newTitle;
    task.description = descInput.value.trim();
    task.dueDate = editDueDateInput.value;

    saveTasks();
    renderTasks();
  });

  cancelBtn.addEventListener('click', () => {
    renderTasks();
  });
}

function createTaskElement(task: Task): HTMLElement {
  const taskDiv = document.createElement('div');
  taskDiv.dataset.taskId = task.id.toString();
  taskDiv.className = 'p-4 border border-slate-300 rounded-xl bg-slate-50 shadow-sm flex items-center justify-between cursor-pointer';

  if (selectedTaskIds.has(task.id)) {
    taskDiv.classList.add('border-blue-600', 'bg-blue-200');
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
  completedBtn.textContent = task.completed ? '✔️' : '☐';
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

const renderTasks = (): void => {
  if (!ongoingTaskContainer || !overdueTaskContainer || !completedTaskContainer) return;

  const containers = {
    completed: completedTaskContainer,
    overdue: overdueTaskContainer,
    ongoing: ongoingTaskContainer,
  };

  Object.values(containers).forEach((container) => {
    container.innerHTML = '';
  });

  updateGlobalButtonsState();

  tasks.forEach((task) => {
    const taskEl = createTaskElement(task);

    if (task.completed) {
      containers.completed.appendChild(taskEl);
      return;
    }

    if (isOverdue(task.dueDate)) {
      containers.overdue.appendChild(taskEl);
      return;
    }

    containers.ongoing.appendChild(taskEl);
  });
};

globalEditBtn?.addEventListener('click', () => {
  if (selectedTaskIds.size !== 1) return;
  const taskId = [...selectedTaskIds][0];
  const task = tasks.find(t => t.id === taskId);
  if (!task) return;

  const allContainers = [ongoingTaskContainer, overdueTaskContainer, completedTaskContainer];
  let taskDiv: HTMLElement | null = null;
  for (const container of allContainers) {
    taskDiv = container.querySelector(`[data-task-id="${taskId}"]`);
    if (taskDiv) break;
  }

  if (taskDiv) {
    enterEditMode(task, taskDiv);
  }
});

globalDeleteBtn?.addEventListener('click', () => {
  if (selectedTaskIds.size === 0) return;
  if (!confirm(`Delete ${selectedTaskIds.size} selected task(s)?`)) return;

  tasks = tasks.filter(t => !selectedTaskIds.has(t.id));
  selectedTaskIds.clear();
  saveTasks();
  renderTasks();
});

form?.addEventListener('submit', (e: Event) => {
  e.preventDefault();

  const titleInput = form.querySelector('#title') as HTMLInputElement;
  const descInput = form.querySelector('#task-description') as HTMLTextAreaElement;
  const taskDueDateInput = form.querySelector('#task-due-date') as HTMLInputElement;

  if (!titleInput) return;

  const newTitle = titleInput.value.trim();
  const newDesc = descInput ? descInput.value.trim() : '';
  const newDueDate = taskDueDateInput ? taskDueDateInput.value : '';

  if (!newTitle) {
    alert('Please enter a task title.');
    return;
  }

  if (submitBtn) {
    submitBtn.disabled = true;
    submitBtn.innerText = "Adding...";
  }

  const newTask: Task = {
    id: Date.now(),
    title: newTitle,
    description: newDesc,
    dueDate: newDueDate,
    completed: false,
  };

  tasks.push(newTask);
  saveTasks();
  form.reset();
  renderTasks();

  if (submitBtn) {
    submitBtn.disabled = false;
    submitBtn.innerText = "Add Task";
  }
});

renderTasks();
