'use strict';

let tasks = [];

const saveTaskStorage = () => {
  localStorage.setItem('tasks', JSON.stringify(tasks));
};

const loadTasksFromStorage = () => {
  const storedTasks = localStorage.getItem('tasks');
  if (!storedTasks) return;

  try {
    tasks = JSON.parse(storedTasks);
    tasks.forEach(renderTasks);
  } catch (error) {
    console.error('Error parsing tasks from storage:', error);
    localStorage.removeItem('tasks');
  }
  tasks = JSON.parse(storedTasks);
  tasks.forEach(renderTasks);

  ['home', 'urgent', 'work', 'leisure'].forEach(updateEmptyState);
};

function openMobileNav() {
  const menu = document.querySelector('#menu-bar');
  const mobileMenu = document.querySelector('.mobile-menu');
  const mobileOverlay = document.querySelector('#mobile-overlay');

  menu.addEventListener('click', () => {
    mobileMenu.classList.toggle('open');
    mobileOverlay.classList.toggle('open');
  });
}
openMobileNav();

const closeMobileNav = () => {
  const CloseBtn = document.querySelector('#drawer-close-btn');
  const mobileOverlay = document.querySelector('#mobile-overlay');
  const mobileMenu = document.querySelector('.mobile-menu');

  CloseBtn.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    mobileOverlay.classList.remove('open');
  });
};
closeMobileNav();

function mobileOverlay() {
  const mobileOverlay = document.querySelector('#mobile-overlay');
  const mobileMenu = document.querySelector('.mobile-menu');

  mobileOverlay.addEventListener('click', () => {
    mobileMenu.classList.remove('open');
    mobileOverlay.classList.remove('open');
  });
}
mobileOverlay();

function initTabNavigation() {
  const tabTriggers = document.querySelectorAll('[data-tab]');
  const views = document.querySelectorAll('.view');

  const setActiveTab = tab => {
    tabTriggers.forEach(trigger => {
      trigger.classList.toggle('active', trigger.dataset.tab === tab);
    });

    views.forEach(view => {
      view.classList.toggle('active', view.dataset.view === tab);
    });

    try {
      localStorage.setItem('activeTab', tab);
    } catch (e) {
      // ignore storage errors
    }
  };

  tabTriggers.forEach(trigger => {
    trigger.addEventListener('click', () => {
      const selectedTab = trigger.dataset.tab;
      if (!selectedTab) return;

      setActiveTab(selectedTab);

      const mobileMenu = document.querySelector('.mobile-menu');
      const mobileOverlay = document.querySelector('#mobile-overlay');
      if (mobileMenu.classList.contains('open')) {
        mobileMenu.classList.remove('open');
        mobileOverlay.classList.remove('open');
      }
    });
  });

  try {
    const stored = localStorage.getItem('activeTab') || 'home';
    setActiveTab(stored);
  } catch (e) {
    setActiveTab('home');
  }
}

initTabNavigation();

const renderTasks = task => {
  const li = document.createElement('li');
  li.classList.add('task-item');

  li.dataset.id = task.id;
  if (task.completed) {
    li.classList.add('completed');
  }
  li.innerHTML = `
  <input type='checkbox' class='task-checkbox' ${
    task.completed ? 'checked' : ''
  }>
    <div class='task-body'>
      <span class='task-text'>${task.text}</span>

      ${
        task.dueDate && !task.completed
          ? `<span class='due-badge upcoming' data-due="${task.dueDate}">
              Calculating...
            </span>`
          : ''
      }
    </div>
     <div class='task-actions'>
      <button class='icon-btn edit-btn'>
        <img src='images/edit.svg' alt='edit'/>
      </button>

      <button class='icon-btn'>
        <img class='delete-btn' src='images/delete.svg' alt='delete'/>
      </button>
    </div>
  `;
  const ul = document.querySelector(`#list-${task.category}`);
  if (!ul) return;
  ul.appendChild(li);

  updateBadgeCount(task.category);
};

const findTaskIndex = id => tasks.findIndex(task => task.id === id);
const getTaskById = id => tasks.find(task => task.id === id);

const addTasks = () => {
  const inputField = document.querySelectorAll('input[data-category]');
  const addBtn = document.querySelectorAll('button[data-category]');
  const complete = true;

  const addTask = category => {
    const input = document.querySelector(`input[data-category='${category}']`);
    const dueInput = document.querySelector(`#due-${category}`);
    const dueDate = dueInput ? dueInput.value : '';
    const taskText = input.value.trim();
    if (taskText === '') {
      input.classList.add('input-error');

      setTimeout(() => {
        input.classList.remove('input-error');
      }, 1500);

      return;
    }
    const tasKData = {
      id: Date.now(),
      text: taskText,
      category: category,
      dueDate: dueDate,
      completed: false,
    };

    tasks.push(tasKData);
    saveTaskStorage();
    renderTasks(tasKData);
    // const li = document.createElement('li');
    // li.classList.add('task-item');
    // li.innerHTML = `<input type='checkbox' class='task-checkbox'>
    //   <div class='task-body'><span class='task-text'>${taskText}</span>
    //   ${
    //     dueDate
    //       ? `<span class='due-badge upcoming' data-due="${dueDate}">
    //       Calculating...
    //     </span>`
    //       : ''
    //   }
    //   </div>
    //   <div class='task-actions'><button class='icon-btn edit-btn'><img  src='images/edit.svg' alt='edit'/></button><button class='icon-btn'><img class='delete-btn' src='images/delete.svg' alt='delete'/></button></div>`;

    // const ul = document.querySelector(`#list-${category}`);
    // ul.appendChild(li);
    updateBadgeCount(category);
    input.value = '';
    if (dueInput) {
      dueInput.value = '';
    }
  };

  addBtn.forEach(btn => {
    btn.addEventListener('click', () => {
      const category = btn.dataset.category;
      addTask(category);
    });
  });

  inputField.forEach(input => {
    input.addEventListener('keydown', event => {
      if (event.key === 'Enter') {
        event.preventDefault();
        const category = input.dataset.category;
        addTask(category);
      }
    });
  });
};

const initTaskCompletion = () => {
  const lists = document.querySelectorAll('.normal-list');

  lists.forEach(list => {
    list.addEventListener('click', event => {
      const target = event.target;
      const taskItem = target.closest('li.task-item');
      if (!taskItem) return;

      const taskId = Number(taskItem.dataset.id);
      const task = getTaskById(taskId);
      const checkbox = taskItem.querySelector('.task-checkbox');
      const clickedBody = target.closest('.task-body');
      const clickedCheckbox = target.matches('.task-checkbox');
      const clickedActions = target.closest('.task-actions');

      if (!task || !checkbox || clickedActions) return;

      if (clickedCheckbox) {
        task.completed = checkbox.checked;
        taskItem.classList.toggle('completed', checkbox.checked);
        const dueBadge = taskItem.querySelector('.due-badge');

        if (task.completed) {
          dueBadge?.remove();
        } else if (!dueBadge && task.dueDate) {
          const span = document.createElement('span');
          span.className = 'due-badge upcoming';
          span.dataset.due = task.dueDate;
          span.textContent = 'Calculating...';
          taskItem.querySelector('.task-body').appendChild(span);
          updateDueDate();
        }
        saveTaskStorage();
        return;
      }

      if (clickedBody) {
        checkbox.checked = !checkbox.checked;
        task.completed = checkbox.checked;
        const dueBadge = taskItem.querySelector('.due-badge');

        if (task.completed) {
          dueBadge?.remove();
        } else if (!dueBadge && task.dueDate) {
          const span = document.createElement('span');
          span.className = 'due-badge upcoming';
          span.dataset.due = task.dueDate;
          span.textContent = 'Calculating...';
          taskItem.querySelector('.task-body').appendChild(span);
          updateDueDate();
        }
        taskItem.classList.toggle('completed', checkbox.checked);
        saveTaskStorage();
      }
    });
  });
};

function taskActions() {
  const lists = document.querySelectorAll('.normal-list');

  lists.forEach(list => {
    list.addEventListener('click', event => {
      const target = event.target;

      const taskItem = target.closest('li.task-item');
      if (!taskItem) return;

      const taskId = Number(taskItem.dataset.id);
      const task = getTaskById(taskId);
      const deleteBtn = target.closest('.delete-btn');
      const saveBtn = target.closest('.save-btn');
      const editBtn = target.closest('.edit-btn');

      if (deleteBtn) {
        const parentList = taskItem.closest('.normal-list');
        taskItem.remove();
        tasks = tasks.filter(item => item.id !== taskId);
        saveTaskStorage();
        const category = parentList.id.replace('list-', '');
        updateBadgeCount(category);
        return;
      }

      if (saveBtn) {
        const taskBody = taskItem.querySelector('.task-body');
        const input = taskBody.querySelector('.task-edit-input');
        const currentText =
          taskItem.querySelector('.task-text')?.textContent || '';
        const newText = input ? input.value.trim() : currentText;
        const finalText = newText !== '' ? newText : currentText;

        taskBody.innerHTML = `<span class='task-text'>${finalText}</span>`;
        saveBtn.classList.remove('save-btn');
        saveBtn.classList.add('edit-btn');
        saveBtn.innerHTML = `<img src='images/edit.svg' alt='edit'/>`;

        if (task) {
          task.text = finalText;
          saveTaskStorage();
        }
        return;
      }

      if (editBtn) {
        const taskText = taskItem.querySelector('.task-text');
        const taskBody = taskItem.querySelector('.task-body');
        let isSaveClick = false;

        const input = document.createElement('input');
        input.type = 'text';
        input.className = 'task-edit-input';
        input.value = taskText.textContent;

        let hasSaved = false;

        const saveEdit = () => {
          if (hasSaved) return;
          hasSaved = true;

          const input = taskBody.querySelector('.task-edit-input');
          const newText = input ? input.value.trim() : taskText.textContent;
          const finalText = newText !== '' ? newText : taskText.textContent;

          taskBody.innerHTML = `<span class='task-text'>${finalText}</span>`;
          editBtn.classList.remove('save-btn');
          editBtn.classList.add('edit-btn');
          editBtn.innerHTML = `<img src='images/edit.svg' alt='edit'/>`;

          if (task) {
            task.text = finalText;
            saveTaskStorage();
          }
        };

        taskBody.innerHTML = '';
        taskBody.appendChild(input);

        editBtn.classList.remove('edit-btn');
        editBtn.classList.add('save-btn');
        editBtn.textContent = '💾';

        input.focus();
        input.select();

        editBtn.addEventListener(
          'mousedown',
          () => {
            isSaveClick = true;
          },
          { once: true },
        );

        input.addEventListener(
          'blur',
          () => {
            if (!isSaveClick && !hasSaved) {
              saveEdit();
            }
          },
          { once: true },
        );

        input.addEventListener('keydown', e => {
          if (e.key === 'Enter' && !hasSaved) saveEdit();
          if (e.key === 'Escape' && !hasSaved) {
            taskBody.innerHTML = `<span class='task-text'>${taskText.textContent}</span>`;
            editBtn.classList.remove('save-btn');
            editBtn.classList.add('edit-btn');
            editBtn.innerHTML = `<img src='images/edit.svg' alt='edit'/>`;
            hasSaved = true;
          }
        });
      }
    });
  });
}

const updateBadgeCount = category => {
  const taskList = document.querySelector(`#list-${category}`);
  const totalTasks = taskList.querySelectorAll('.task-item').length;

  const desktopBadge = document.querySelector(`#badge-${category}`);
  const mobileBadge = document.querySelector(`#badge-${category}-m`);

  desktopBadge.textContent = totalTasks;
  mobileBadge.textContent = totalTasks;

  if (totalTasks > 0) {
    desktopBadge.style.display = 'flex';
    desktopBadge.style.alignItems = 'center';
  } else {
    desktopBadge.style.display = 'none';
  }
  if (totalTasks > 0) {
    mobileBadge.style.display = 'flex';
    mobileBadge.style.alignItems = 'center';
  } else {
    mobileBadge.style.display = 'none';
  }

  updateEmptyState(category);
};

const updateEmptyState = category => {
  const taskList = document.querySelector(`#list-${category}`);
  const emptyState = document.querySelector(`#empty-${category}`);
  if (!taskList || !emptyState) return;

  emptyState.style.display = taskList.children.length === 0 ? 'block' : 'none';
};

const updateDueDate = () => {
  const dueBadges = document.querySelectorAll('.due-badge');
  dueBadges.forEach(badge => {
    const taskItem = badge.closest('li.task-item');
    if (taskItem && taskItem.classList.contains('completed')) {
      badge.remove();
      return;
    }

    const dueDate = new Date(badge.dataset.due);
    const now = new Date();
    const distance = dueDate - now;

    const absDistance = Math.abs(distance);
    const days = Math.floor(absDistance / (1000 * 60 * 60 * 24));
    const hours = Math.floor((absDistance / (1000 * 60 * 60)) % 24);
    const minutes = Math.floor((absDistance / (1000 * 60)) % 60);

    const seconds = Math.floor((absDistance / 1000) % 60);
    let timeText = '';

    if (days > 0) {
      timeText = ` ${days} day${days > 1 ? 's' : ''}`;
    } else if (hours > 0) {
      timeText = ` ${hours} hour${hours > 1 ? 's' : ''}`;
    } else if (minutes > 0) {
      timeText = ` ${minutes} minute${minutes > 1 ? 's' : ''}`;
    } else {
      timeText = ` ${seconds} second${seconds > 1 ? 's' : ''}`;
    }
    if (distance > 0) {
      badge.textContent = `Due in ${timeText}`;
      badge.classList.remove('overdue');
      if (days > 0) {
        badge.classList.add('upcoming');
        badge.classList.remove('soon');
      } else {
        badge.classList.remove('upcoming');
        badge.classList.add('soon');
      }
    } else {
      badge.textContent = `Overdue by ${timeText}`;

      badge.classList.remove('upcoming', 'soon');
      badge.classList.add('overdue');
    }
  });
};
loadTasksFromStorage();
taskActions();
addTasks();
initTaskCompletion();
updateDueDate();
setInterval(updateDueDate, 1000);
