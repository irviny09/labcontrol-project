// Error con código HTTP para que el middleware de errores responda correctamente
class HttpError extends Error {
  constructor(status, message, detalles) {
    super(message);
    this.status = status;
    this.detalles = detalles;
  }
}

const badRequest = (msg, det) => new HttpError(400, msg, det);
const unauthorized = (msg = 'No autenticado') => new HttpError(401, msg);
const forbidden = (msg = 'No tienes permiso para realizar esta acción') => new HttpError(403, msg);
const notFound = (msg = 'Recurso no encontrado') => new HttpError(404, msg);
const conflict = (msg, det) => new HttpError(409, msg, det);

module.exports = { HttpError, badRequest, unauthorized, forbidden, notFound, conflict };
