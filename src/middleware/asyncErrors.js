import Layer from 'express/lib/router/layer.js';

Layer.prototype.handle_request = function handle(req, res, next) {
  const fn = this.handle;

  if (fn.length > 3) {
    return next();
  }

  try {
    const resultado = fn(req, res, next);
    if (resultado && typeof resultado.catch === 'function') {
      resultado.catch(next);
    }
  } catch (err) {
    next(err);
  }
};
