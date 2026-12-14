const express = require('express');
const router = express.Router();
const { getTodos, createTodo, getById, deletedTodo, updateTodo } = require('./todos.controller');

router.get('/', getTodos);
router.get('/:id', getById);
router.post('/', createTodo);
router.put('/:id', updateTodo);
router.delete('/:id', deletedTodo);

module.exports = router;