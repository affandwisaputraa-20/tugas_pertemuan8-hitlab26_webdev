function sendError(res, { status = 500, message = 'Terjadi kesalahan', errors = null } = {}) {
  const numericStatus = Number.isInteger(status) ? status : 500;
  const payload = {
    success: false,
    message
  };

  if (errors) {
    payload.errors = errors;
  }

  return res.status(numericStatus).json(payload);
}

module.exports = { sendError };