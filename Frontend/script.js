const taskInput = document.querySelector('#taks-input');
const addBtn = document.querySelector('#add-btn');
const errorMsg = document.querySelector('#failed-msg');
const taskList = document.querySelector('#daftar');
const statsTodo = document.querySelector('#stats-todo');
const emptyMsg = document.querySelector('#empty-msg');

const Data_APi = 'https://be-pertemuan8-hitlab26-webdev.vercel.app/api/todos';

const showErrorMsg = (msg) => {
  if (errorMsg) {
    errorMsg.textContent = msg;
    errorMsg.style.display = 'block';
  }
};

const clearErrorMessage = () => {
  if (errorMsg) {
    errorMsg.textContent = '';
    errorMsg.style.display = 'none';
  }
};

const showEmptyMsg = (msg) => {
  if (emptyMsg) {
    emptyMsg.textContent = msg;
    emptyMsg.style.display = 'block';
  }
};

const clearEmptyMsg = () => {
  if (emptyMsg) {
    emptyMsg.textContent = '';
    emptyMsg.style.display = 'none';
  }
};

const updateStats = (todos) => {
  if (!statsTodo) return;
  const total = todos.length;
  const selesai = todos.filter((item) => Boolean(item.completed)).length;
  statsTodo.textContent = `${selesai} dari ${total} tugas selesai`;
};

const createTodoElement = (todo) => {
  const li = document.createElement('li');
  li.className = todo.completed ? 'todo-item completed' : 'todo-item';
  li.dataset.id = todo.id;

  const span = document.createElement('span');
  span.className = 'todo-text';
  span.textContent = todo.text;
  span.title = todo.completed ? 'Sudah selesai' : 'Klik untuk menandai selesai';

  const actionsDiv = document.createElement('div');
  actionsDiv.className = 'todo-actions';

  const editBtn = document.createElement('button');
  editBtn.className = 'edit-btn';
  editBtn.type = 'button';
  editBtn.textContent = 'Edit';

  const delBtn = document.createElement('button');
  delBtn.className = 'delete-btn';
  delBtn.type = 'button';
  delBtn.textContent = 'Hapus';

  actionsDiv.appendChild(editBtn);
  actionsDiv.appendChild(delBtn);

  li.appendChild(span);
  li.appendChild(actionsDiv);
  return li;
};

const renderTodos = (todos) => {
  if (!taskList) return;
  taskList.innerHTML = '';

  const listData = Array.isArray(todos) ? todos : [];
  const belumSelesai = listData.filter((item) => !Boolean(item.completed));
  const sudahSelesai = listData.filter((item) => Boolean(item.completed));

  belumSelesai.forEach((todo) => {
    taskList.appendChild(createTodoElement(todo));
  });

  if (belumSelesai.length > 0 && sudahSelesai.length > 0) {
    const divider = document.createElement('li');
    divider.className = 'todo-divider-item';
    divider.setAttribute('aria-hidden', 'true');

    const hr = document.createElement('hr');
    hr.className = 'todo-divider';

    divider.appendChild(hr);
    taskList.appendChild(divider);
  }

  sudahSelesai.forEach((todo) => {
    taskList.appendChild(createTodoElement(todo));
  });

  updateStats(listData);
};

const toggleCompleteTask = async (id, completed) => {
  if (!id) {
    showErrorMsg('Id tidak ditemukan');
    return;
  }

  clearErrorMessage();

  try {
    const response = await fetch(`${Data_APi}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ completed })
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || 'Gagal memperbarui status tugas');
    }

    await fetchData();
  } catch (error) {
    console.error('Gagal mengubah status tugas:', error.message);
    showErrorMsg(error.message || 'Gagal memperbarui status tugas');
  }
};

// Fungsi utama update tulisan ke endpoint PUT /api/todos/:id
const updateTaskText = async (id, newText) => {
  if (!id) {
    showErrorMsg('Id tidak ditemukan');
    return false;
  }

  const trimmedText = String(newText ?? '').trim();
  if (!trimmedText) {
    showErrorMsg('Tulisan tugas tidak boleh kosong');
    return false;
  }

  clearErrorMessage();

  try {
    const response = await fetch(`${Data_APi}/${id}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text: trimmedText })
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || 'Gagal memperbarui tulisan tugas');
    }

    await fetchData();
    return true;
  } catch (error) {
    console.error('Gagal memperbarui tulisan tugas:', error.message);
    showErrorMsg(error.message || 'Gagal memperbarui tulisan tugas');
    return false;
  }
};

const startEditTodo = (todoItem) => {
  if (!todoItem || todoItem.dataset.editing === 'true') return;

  const id = todoItem.dataset.id;
  const span = todoItem.querySelector('.todo-text');
  const actionsDiv = todoItem.querySelector('.todo-actions');
  if (!span || !actionsDiv) return;

  const originalText = span.textContent;
  todoItem.dataset.editing = 'true';

  const input = document.createElement('input');
  input.type = 'text';
  input.className = 'edit-input';
  input.value = originalText;

  const saveBtn = document.createElement('button');
  saveBtn.type = 'button';
  saveBtn.className = 'save-btn';
  saveBtn.textContent = 'Simpan';

  const cancelBtn = document.createElement('button');
  cancelBtn.type = 'button';
  cancelBtn.className = 'cancel-btn';
  cancelBtn.textContent = 'Batal';

  const editActionsDiv = document.createElement('div');
  editActionsDiv.className = 'todo-actions';
  editActionsDiv.appendChild(saveBtn);
  editActionsDiv.appendChild(cancelBtn);

  span.replaceWith(input);
  actionsDiv.replaceWith(editActionsDiv);

  input.focus();
  input.select();

  let isSubmitting = false;

  const cancelEdit = () => {
    delete todoItem.dataset.editing;
    renderTodosFromCurrentOrRefetch();
  };

  const renderTodosFromCurrentOrRefetch = () => {
    const restoredSpan = document.createElement('span');
    restoredSpan.className = 'todo-text';
    restoredSpan.textContent = originalText;
    restoredSpan.title = todoItem.classList.contains('completed')
      ? 'Sudah selesai'
      : 'Klik untuk menandai selesai';

    input.replaceWith(restoredSpan);
    editActionsDiv.replaceWith(actionsDiv);
  };

  const saveEdit = async () => {
    if (isSubmitting) return;

    const updatedText = input.value.trim();
    if (!updatedText) {
      showErrorMsg('Tulisan tugas tidak boleh kosong');
      input.focus();
      return;
    }

    if (updatedText === originalText) {
      cancelEdit();
      return;
    }

    isSubmitting = true;
    input.disabled = true;
    saveBtn.disabled = true;
    cancelBtn.disabled = true;

    const success = await updateTaskText(id, updatedText);
    if (!success) {
      isSubmitting = false;
      input.disabled = false;
      saveBtn.disabled = false;
      cancelBtn.disabled = false;
      input.focus();
    }
  };

  saveBtn.addEventListener('click', saveEdit);

  cancelBtn.addEventListener('click', () => {
    clearErrorMessage();
    cancelEdit();
  });

  input.addEventListener('keydown', async (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      await saveEdit();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      clearErrorMessage();
      cancelEdit();
    }
  });
};

const fetchData = async () => {
  clearErrorMessage();
  clearEmptyMsg();

  try {
    const response = await fetch(Data_APi);
    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || `Status response: ${response.status}`);
    }

    const listData = Array.isArray(result.data) ? result.data : [];

    if (listData.length === 0) {
      showEmptyMsg('data kosong, silahkan tambah tugas lagi');
    } else {
      clearEmptyMsg();
    }

    console.log('Data: ', result);
    renderTodos(listData);
    return result;
  } catch (error) {
    clearEmptyMsg();
    console.error('Gagal mengambil data:', error.message);
    showErrorMsg(error.message || 'Gagal mengambil data dari server');
    renderTodos([]);
    return null;
  }
};

const addTask = async () => {
  const text = taskInput.value.trim();

  if (!text) {
    showErrorMsg('Tugas tidak boleh kosong');
    return;
  }

  clearErrorMessage();

  try {
    const response = await fetch(Data_APi, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ text })
    });

    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || 'Gagal menambahkan tugas');
    }

    taskInput.value = '';
    clearEmptyMsg();
    await fetchData();
  } catch (error) {
    console.error('Gagal menambah data:', error.message);
    showErrorMsg(error.message || 'Gagal menambahkan tugas');
  }
};

addBtn.addEventListener('click', addTask);

taskInput.addEventListener('keypress', (event) => {
  if (event.key === 'Enter') {
    addTask();
  }
});

taskInput.addEventListener('input', () => {
  if (taskInput.value.trim() !== '') {
    clearErrorMessage();
  }
});

const deleteTask = async (id) => {
  if (!id) {
    showErrorMsg('Id tidak ditemukan');
    return;
  }
  clearErrorMessage();
  try {
    const response = await fetch(`${Data_APi}/${id}`, {
      method: 'DELETE'
    });
    const result = await response.json();

    if (!response.ok || result.success === false) {
      throw new Error(result.message || 'Gagal menghapus tugas');
    }

    await fetchData();
  } catch (error) {
    console.log('Gagal menghapus data:', error.message);
    showErrorMsg(error.message || 'Gagal menghapus tugas');
  }
};

taskList.addEventListener('click', async (event) => {
  const editBtn = event.target.closest('.edit-btn');
  if (editBtn) {
    const todoItem = editBtn.closest('li.todo-item');
    startEditTodo(todoItem);
    return;
  }

  const delBtn = event.target.closest('.delete-btn');
  if (delBtn) {
    const todoItem = delBtn.closest('li.todo-item');
    const id = todoItem?.dataset.id;
    await deleteTask(id);
    return;
  }

  const todoText = event.target.closest('.todo-text');
  if (todoText) {
    const todoItem = todoText.closest('li.todo-item');
    if (todoItem?.dataset.editing === 'true') return;
    const id = todoItem?.dataset.id;
    const isCurrentlyCompleted = todoItem?.classList.contains('completed');
    await toggleCompleteTask(id, !isCurrentlyCompleted);
  }
});

fetchData();