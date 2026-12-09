// Punto de entrada del backend LabControl
const app = require('./src/app');
const { PORT } = require('./src/config/env');

if (process.env.NODE_ENV !== 'test') {
  app.listen(PORT, () => {
    console.log(`Backend LabControl escuchando en http://localhost:${PORT}`);
  });
}

module.exports = app;
