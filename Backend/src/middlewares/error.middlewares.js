const config = require('../config');
const { AppError } = require('../lib/error');
const { sendError } = require('../lib/response');

function notFoundHandler(req, res) {
  sendError(res, {
    status: 404,
    message: `Endpoint ${req.method} ${req.originalUrl} tidak ditemukan`
  });
}

function errorHandler(err, req, res, next) {
  if (res.headersSent) {
    return next(err);
  }

  if (err instanceof AppError) {
    return sendError(res, {
      status: err.status,
      message: err.message,
      errors: err.errors
    });
  }

  if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
    return sendError(res, {
      status: 400,
      message: 'Format JSON pada body request tidak valid'
    });
  }

  console.error(err);
  return sendError(res, {
    status: 500,
    message: 'Terjadi kesalahan pada server'
  });
}

module.exports = { notFoundHandler, errorHandler };