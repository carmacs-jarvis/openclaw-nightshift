const columns = {
  todo: document.getElementById('todo'),
  in_progress: document.getElementById('in_progress'),
  done: document.getElementById('done'),
};

const statusOrder = ['todo', 'in_progress', 'done'];
const form = document.getElementById('task-form');

async function fetchTasks() {
  const response = await fetch('/api/tasks');
  const tasks = await response.json();
  renderTasks(tasks);
}

function renderTasks(tasks) {
  Object.values(columns).forEach((column) => {
    column.innerHTML = '';
  });

  tasks.forEach((task) => {
    const card = document.createElement('article');
    card.className = 'task-card';

    const title = document.createElement('h3');
    title.textContent = task.title;

    const description = document.createElement('p');
    description.textContent = task.description || 'No description';

    const workspace = document.createElement('p');
    workspace.textContent = `Workspace: ${task.workspace_id}`;

    const actions = document.createElement('div');
    actions.className = 'task-actions';

    const currentIndex = statusOrder.indexOf(task.status);

    if (currentIndex > 0) {
      const leftBtn = document.createElement('button');
      leftBtn.textContent = '← Move';
      leftBtn.addEventListener('click', () => updateTaskStatus(task.id, statusOrder[currentIndex - 1]));
      actions.appendChild(leftBtn);
    }

    if (currentIndex < statusOrder.length - 1) {
      const rightBtn = document.createElement('button');
      rightBtn.textContent = 'Move →';
      rightBtn.addEventListener('click', () => updateTaskStatus(task.id, statusOrder[currentIndex + 1]));
      actions.appendChild(rightBtn);
    }

    card.append(title, description, workspace, actions);
    columns[task.status].appendChild(card);
  });
}

async function updateTaskStatus(taskId, status) {
  await fetch(`/api/tasks/${taskId}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ status }),
  });

  fetchTasks();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const payload = {
    title: document.getElementById('title').value.trim(),
    description: document.getElementById('description').value.trim(),
    workspace_id: document.getElementById('workspace_id').value.trim(),
  };

  const response = await fetch('/api/tasks', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });

  if (response.ok) {
    form.reset();
    fetchTasks();
  }
});

fetchTasks();
