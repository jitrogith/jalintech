const multer = require('multer');
const { fail } = require('../utils/apiResponse');

function errorHandler(err, _req, res, _next) {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return fail(res, 'Uploaded file exceeds the maximum allowed size limit', 400);
    }
    return fail(res, err.message || 'File upload error', 400);
  }

  if (err?.name === 'SequelizeUniqueConstraintError') {
    const field = err.errors?.[0]?.path || 'field';
    return fail(res, `A record with this ${field} already exists`, 409);
  }

  if (err?.name === 'SequelizeForeignKeyConstraintError') {
    return fail(res, 'Cannot complete operation because this record is referenced elsewhere', 409);
  }

  const status = err.status || 500;
  const message = status >= 500 ? 'Internal server error' : err.message;
  if (status >= 500) {
    console.error('[Error]', err);
  }
  return fail(res, message, status);
}

module.exports = errorHandler;
