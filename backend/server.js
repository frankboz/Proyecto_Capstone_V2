const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middlewares
app.use(cors());
app.use(express.json());

// Conectar a MongoDB
mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch((err) => console.error("❌ Error conectando a MongoDB:", err.message));

// Importar rutas
const eventosRoutes = require("./routes/eventos");
const authRoutes = require("./routes/auth");
const comprasRoutes = require("./routes/compras");

// Usar rutas
app.use("/api/eventos", eventosRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/compras", comprasRoutes);

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({ mensaje: "¡API de EventosApp funcionando!" });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
  console.log(`📍 Endpoints disponibles:`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/registro`);
  console.log(`   - POST http://localhost:${PORT}/api/auth/login`);
  console.log(`   - GET  http://localhost:${PORT}/api/eventos`);
  console.log(`   - POST http://localhost:${PORT}/api/compras`);
  console.log(`   - GET  http://localhost:${PORT}/api/compras/mis-compras`);
});
