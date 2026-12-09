require('dotenv').config({ quiet: true });

const obligatorias = ['DATABASE_URL', 'JWT_SECRET'];
for (const nombre of obligatorias) {
  if (!process.env[nombre]) {
    throw new Error(`Falta la variable de entorno ${nombre}. Copia backend/.env.example a backend/.env`);
  }
}

module.exports = {
  PORT: Number(process.env.PORT || 3000),
  JWT_SECRET: process.env.JWT_SECRET,
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '2h',
  CORS_ORIGIN: process.env.CORS_ORIGIN || 'http://localhost:5173',
};
