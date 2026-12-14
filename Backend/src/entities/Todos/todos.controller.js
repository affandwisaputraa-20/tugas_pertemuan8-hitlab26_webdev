const todoModel = require('./todos.model');
const { AppError } = require('../../lib/error');

function getTodos(req, res, next) {
  try {
    const data = todoModel.getAll();

    if (!Array.isArray(data)) {
      throw new AppError(500, 'Gagal mengambil data to-do');
    }

    return res.status(200).json({
      success: true,
      message:
        data.length === 0
          ? 'Data to-do masih kosong'
          : 'Berhasil mengambil data to-do',
      data
    });
  } catch (err) {
    next(err);
  }
}

function getById(req, res, next) {
  try {
    const data = todoModel.getById(req.params.id);

    if (!data || typeof data !== 'object') {
      throw new AppError(500, 'Gagal mengambil detail to-do');
    }

    return res.status(200).json({
      success: true,
      message: 'Berhasil mengambil detail to-do',
      data
    });
  } catch (err) {
    next(err);
  }
}

function createTodo(req, res, next) {
  try {
    if (!req.body || typeof req.body !== 'object') {
      throw new AppError(400, 'Body request harus berupa objek JSON');
    }

    const { text, completed } = req.body;

    if (typeof text !== 'string') {
      throw new AppError(400, 'Field "text" wajib bertipe teks (string)');
    }

    if (text.trim() === '') {
      throw new AppError(400, 'Field "text" tidak boleh kosong');
    }

    if (completed !== undefined) {
      throw new AppError(400, 'Field "completed" tidak diperbolehkan saat membuat to-do baru');
    }

    const created = todoModel.push({
      text: text.trim()
    });

    return res.status(201).json({
      success: true,
      message: 'To-do berhasil ditambahkan',
      data: created
    });
  } catch (err) {
    next(err);
  }
}

const updateTodo = (req, res, next) => {
  try {
    if (!req.body || typeof req.body !== 'object' || Array.isArray(req.body)) {
      throw new AppError(400, 'Body request harus berupa objek JSON');
    }

    const { text, completed } = req.body;

    if (text === undefined && completed === undefined) {
      throw new AppError(400, 'Minimal kirimkan field "text" atau "completed" untuk diperbarui');
    }

    const payload = {};

    if (text !== undefined) {
      if (typeof text !== 'string' || text.trim() === '') {
        throw new AppError(400, 'Field "text" wajib diisi dan berupa teks (string)');
      }
      payload.text = text.trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== 'boolean') {
        throw new AppError(400, 'Field "completed" harus berupa boolean (true/false)');
      }
      payload.completed = completed;
    }

    const updated = todoModel.updateById(req.params.id, payload);

    if (!updated || typeof updated !== 'object') {
      throw new AppError(500, 'Gagal memperbarui to-do');
    }

    return res.status(200).json({
      success: true,
      message: 'To-do berhasil diperbarui',
      data: updated
    });
  } catch (err) {
    next(err);
  }
};

const deletedTodo = (req, res, next) => {
  try {
    const deleted = todoModel.deletedByiD(req.params.id);

    if(!deleted || typeof deleted !== 'object') {
      throw new AppError(500, 'Gagal menghapus to-do');
    }

    return res.status(200).json({
      success: true,
      message: 'To-do berhasil untuk dihapus',
      data: deleted
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getTodos,
  getById,
  createTodo,
  updateTodo,
  deletedTodo
};