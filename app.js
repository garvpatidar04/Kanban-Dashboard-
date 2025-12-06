const deleteTaskButtons = document.querySelectorAll('.delete-task'); // btn on task card to delete task
const todoColumn = document.getElementById('todo'); // todo column
const progressColumn = document.getElementById('progress'); // progress column
const doneColumn = document.getElementById('done'); // done column
const taskColumns = document.querySelectorAll('.task-columns'); // all task columns
const tasks = document.querySelectorAll('.task'); // all tasks
const modal = document.querySelector('.modal'); // modal element
const modaltoggle = document.querySelector('.nav-right');   // button to toggle modal
const modalbg = document.querySelector('.modal .bg'); // modal background
const adddTaskbtn = document.getElementById('add-new-task'); // button to add new task
const themeToggleBtn = document.querySelector('.theme-toggle'); // button to toggle theme

let draggedTask = null;
const THEME_KEY = 'kanban-theme';
let taskData = {};
const UpdateLocalStorage = {
    saveData: function setItems(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch (error) {
            console.log('Error saving to local storage', error);
        }
    },
    getData: function getItems(key) {
        try {
            const temp = localStorage.getItem(key);
            return temp ? JSON.parse(temp) : null;
        } catch (error) {
            console.log('Error saving to local storage', error);
        }
    },
    removeData: function removeItems(key) {
        try {
            localStorage.removeItem(key);
        } catch (error) {
            console.log('Error removing from local storage', error);
        }
    }
};

if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
        const isLight = !document.body.classList.contains('light-theme');
        const nextTheme = isLight ? 'light' : 'dark';

        applyTheme(nextTheme);
        UpdateLocalStorage.saveData(THEME_KEY, nextTheme);
    });
}

if (UpdateLocalStorage.getData('tasks')) {
    countTasks();
    taskData = UpdateLocalStorage.getData('tasks');
    Array.from(taskColumns).forEach(column => {
        const columnid = taskData[column.id];
        columnid.forEach(t => {
            makeTasks(t.title, t.desc, column);
            countTasks();
        })
    })
}

initTheme();

dragOnEvents(todoColumn);
dragOnEvents(progressColumn);
dragOnEvents(doneColumn);

tasks.forEach(task => {
    dragStart(task);
});

modaltoggle.addEventListener('click', () => {
    modal.classList.toggle('open');
});

modalbg.addEventListener('click', (e) => {
    if (e.target.classList.contains('bg')) {
        modal.classList.remove('open');
    }
});

adddTaskbtn.addEventListener('click', () => {
    const taskTitle = document.getElementById('task-title').value;
    const taskDescripton = document.getElementById('task-descripton').value;
    document.getElementById('task-title').value = '';
    document.getElementById('task-descripton').value = '';

    if (!taskTitle || !taskDescripton) {
        alert('Please fill in all fields');
        modal.classList.remove('open');
        return;
    }
    requestAnimationFrame(()=>{ 
        makeTasks(taskTitle, taskDescripton, todoColumn);
        UpdateLocal();
        countTasks();
        modal.classList.remove('open');
    })
});

function applyTheme(theme) {
    if (theme === 'light') {
        document.body.classList.add('light-theme');
        if (themeToggleBtn) themeToggleBtn.textContent = '🌞'; // show sun = light on
    } else {
        document.body.classList.remove('light-theme');
        if (themeToggleBtn) themeToggleBtn.textContent = '🌙'; // show moon = dark on
    }
}

function initTheme() {
    const savedTheme = UpdateLocalStorage.getData(THEME_KEY);

    if (savedTheme === 'light' || savedTheme === 'dark') {
        applyTheme(savedTheme);
    } else {
        applyTheme('dark');
    }
}

function dragStart(task) {
    task.addEventListener('drag', () => {
        draggedTask = task;
    });
}

function dragOnEvents(column) {
    column.addEventListener('dragenter', (e) => {
        e.preventDefault();
        column.classList.add('active');
    });
    column.addEventListener('dragleave', (e) => {
        e.preventDefault();
        column.classList.remove('active');
    });
    column.addEventListener('dragover', (e) => {
        e.preventDefault();
    });
    column.addEventListener('drop', (e) => {
        e.preventDefault();
        column.classList.remove('active');
        if (draggedTask) {
            column.appendChild(draggedTask);
        }
        countTasks();
        UpdateLocal();
    });
}

function deleteEvent(deletebtn) {
    deletebtn.addEventListener('click', () => {
        deletebtn.parentElement.remove();
        countTasks();
        UpdateLocal();
    });
}

function makeTasks(title, desc, column) {
    const div = document.createElement('div'), h2 = document.createElement('h2'), p = document.createElement('p'), btn = document.createElement('button');

    div.classList.add('task');
    btn.id = 'delete-task';

    div.setAttribute('draggable', 'true');
    h2.textContent = title;
    p.textContent = desc;
    btn.textContent = 'Delete';

    deleteEvent(btn);
    div.append(h2, p, btn);
    dragStart(div);
    column.append(div);
}

function countTasks() {
    Array.from(taskColumns).forEach(col => {
        const allTask = col.querySelectorAll('.task');
        const count = col.querySelector('.left');
        count.textContent = allTask.length;
    })
};

function UpdateLocal(){
    Array.from(taskColumns).forEach(col=>{
        const allTask = col.querySelectorAll('.task');
        taskData[ col.id ] = Array.from(allTask).map(t=>{
            return {
                title: t.querySelector('.task h2').textContent,
                desc: t.querySelector('.task p').textContent
            }
        });
        UpdateLocalStorage.saveData('tasks', taskData);
    })
}
