const { badRequest } = require('./httpError');

function parseId(valor, nombre = 'id') {
  const n = Number(valor);
  if (!Number.isInteger(n) || n <= 0) throw badRequest(`El parámetro ${nombre} no es válido`);
  return n;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

module.exports = { parseId, EMAIL_RE };
