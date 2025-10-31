const mongoose = require("mongoose");

const eventoSchema = new mongoose.Schema({
  nombre: {
    type: String,
    required: true,
  },
  fecha: {
    type: Date,
    required: true,
  },
  lugar: {
    type: String,
    required: true,
  },
  precio: {
    type: Number,
    required: true,
  },
  capacidad: {
    type: Number,
    required: true,
  },
  disponibles: {
    type: Number,
    required: true,
  },
  descripcion: {
    type: String,
    required: true,
  },
  imagen: {
    type: String,
    default:
      "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=500",
  },
  creadoPor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Usuario",
    required: true,
  },
  fechaCreacion: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model("Evento", eventoSchema);
