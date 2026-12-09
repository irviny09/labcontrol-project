// Configuración de la aplicación Express (T1.04)
const express = require('express');
const cors = require('cors');
const { CORS_ORIGIN } = require('./config/env');
const { notFoundHandler, errorHandler } = require('./middleware/errorMiddleware');

const app = express();

app.use(cors({ origin: CORS_ORIGIN.split(',').map((o) => o.trim()) }));
app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ status: 'success', message: 'LabControl API running' });
});
app.get('/api/health', (req, res) => res.json({ status: 'ok', fecha: new Date().toISOString() }));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/usuarios', require('./routes/userRoutes'));
app.use('/api/categorias', require('./routes/categoryRoutes'));
app.use('/api/recursos', require('./routes/resourceRoutes'));
app.use('/api/prestamos', require('./routes/loanRoutes'));
app.use('/api/dashboard', require('./routes/dashboardRoutes'));
app.use('/api/auditoria', require('./routes/auditRoutes'));

app.use(notFoundHandler);
app.use(errorHandler);

module.exports = app;
