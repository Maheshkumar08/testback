/**
 * Wraps an async route handler and forwards any rejected promise
 * to Express's error handling middleware, avoiding repetitive try/catch
 * blocks in every controller.
 */
function asyncHandler(fn) {
  return function wrapped(req, res, next) {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

module.exports = asyncHandler;
