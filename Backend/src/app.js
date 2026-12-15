const express = require('express');
const cors = require('cors');
const { requestLogger } = require('./middlewares/log.middlewares');
const { notFoundHandler, errorHandler } = require('./middlewares/error.middlewares');
const todosRoute = require('./entities/Todos/todos.route');

const app = express();

app.use(cors());
app.use(express.json());
app.use(requestLogger);

app.use('/api/todos', todosRoute);

app.get('/api/debug', (req, res) => {
  res.json({
    url: req.url,
    originalUrl: req.originalUrl,
    path: req.path
  });
});
app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;