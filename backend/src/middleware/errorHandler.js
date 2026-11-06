export const errorHandler = (err, req, res, next) => {
  console.error('💥 [Server Error]:', err.stack || err.message);

  const statusCode = err.status || err.statusCode || 500;
  const isProduction = process.env.NODE_ENV === 'production';

  res.status(statusCode).json({
    success: false,
    error: {
      message: err.message || 'Internal server error occurred in NEXORA AI engine',
      ...(isProduction ? {} : { stack: err.stack }),
    },
  });
};

