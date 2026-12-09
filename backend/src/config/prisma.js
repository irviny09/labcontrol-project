// Cliente único de Prisma para todo el backend.
// Usa el adaptador de MariaDB/MySQL (motor "client" de Prisma, sin binarios nativos).
require('dotenv').config({ quiet: true });
const { PrismaClient } = require('@prisma/client');
const { PrismaMariaDb } = require('@prisma/adapter-mariadb');

function crearAdaptador() {
  const url = new URL(process.env.DATABASE_URL);
  return new PrismaMariaDb({
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: url.pathname.replace('/', ''),
    connectionLimit: 5,
    // Necesario para MySQL 8 (caching_sha2_password) sin SSL, como en Docker
    allowPublicKeyRetrieval: true,
  });
}

const prisma = new PrismaClient({ adapter: crearAdaptador() });

module.exports = prisma;
