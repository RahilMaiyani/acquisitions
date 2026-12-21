import logger from '#config/logger.js';

export const errorHandler = (err, req, res, _next) => {
  if (res.headersSent) {
    return _next(err);
  }

  const rawStatus = err.status || err.statusCode;
  const status =
    Number.isInteger(rawStatus) && rawStatus >= 400 && rawStatus < 600
      ? rawStatus
      : 500;

  logger.error(`${req.method} ${req.originalUrl} failed`, {
    message: err.message,
    stack: err.stack,
  });

  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid JSON payload' });
  }

  return res.status(status).json({
    error: status >= 500 ? 'Internal server error' : err.message,
  });
};
