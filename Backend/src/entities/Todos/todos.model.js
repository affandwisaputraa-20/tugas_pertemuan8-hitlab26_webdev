const { AppError } = require('../../lib/error');

let ArrayTodos = [
  {
    id: 1,
    text: 'Belajar Matematika Diskrit',
    completed: false
  },
  {
    id: 2,
    text: 'Presentasi Literasi Digital pak Yusdur',
    completed: false
  },
  {
    id: 3,
    text: 'Tugas Java DDP',
    completed: false
  }
];

let nextId = 4;

function getAll() {
  if (!Array.isArray(ArrayTodos)) {
    throw new AppError(500, 'Gagal mengambil data to-do dari penyimpanan');
  }
  return ArrayTodos;
}

function getById(id) {
  const numericId = Number(id);

  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new AppError(400, `ID to-do "${id}" tidak valid`);
  }

  const todo = ArrayTodos.find((item) => item.id === numericId);

  if (!todo) {
    throw new AppError(404, `To-do dengan id ${id} tidak ditemukan`);
  }

  return todo;
}

function push(payload) {
  const { text, completed } = payload || {};

  if (!text || typeof text !== 'string' || text.trim() === '') {
    throw new AppError(400, 'Field "text" wajib diisi dan berupa teks');
  }

  if (completed !== undefined) {
    throw new AppError(400, 'Field "completed" tidak diperbolehkan saat membuat to-do baru');
  }

  const newTodos = {
    id: nextId++,
    text: text.trim(),
    completed: false
  };

  ArrayTodos.push(newTodos);
  return newTodos;
}

const deletedByiD = (id) => {
  const numeric = Number(id);
  if(!Number.isInteger(numeric) || numeric <= 0) {
    throw new AppError(404, `Id to-do ${id} tidak valid`);
  }

  const index = ArrayTodos.findIndex((item) => item.id === numeric);
  if(index === -1){
    throw new AppError(404, `To-do dengan Id ${id} tidak ditemukan`);
  }
  const [deeletedTodo] = ArrayTodos.splice(index, 1);
  return deeletedTodo; 

}

const updateById = (id, payload) => {
  const numericId = Number(id);
  if (!Number.isInteger(numericId) || numericId <= 0) {
    throw new AppError(`ID to-do "${id}" tidak valid`, 400);
  }

  const todo = ArrayTodos.find((item) => item.id === numericId);
  if (!todo) {
    throw new AppError(`To-do dengan id ${id} tidak ditemukan`, 404);
  }

  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    throw new AppError('Body request harus berupa objek JSON', 400);
  }

  const { text, completed } = payload;

  if (text === undefined && completed === undefined) {
    throw new AppError('Minimal kirimkan field "text" atau "completed" untuk diperbarui', 400);
  }

  if (text !== undefined) {
    if (typeof text !== 'string' || text.trim() === '') {
      throw new AppError('Field "text" wajib diisi dan berupa teks', 400);
    }
    todo.text = text.trim();
  }

  if (completed !== undefined) {
    if (typeof completed !== 'boolean') {
      throw new AppError('Field "completed" harus berupa boolean (true/false)', 400);
    }
    todo.completed = completed;
  }

  return todo;
};

module.exports = {
  getAll,
  getById,
  push,
  updateById,
  deletedByiD
};