const express = require("express");
const router = express.Router();
const Evento = require("../models/Evento");
const { verificarToken, verificarAdmin } = require("../middleware/auth");

// Obtener todos los eventos (público)
router.get("/", async (req, res) => {
  try {
    const eventos = await Evento.find().sort({ fecha: 1 });
    res.json(eventos);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener eventos", error: error.message });
  }
});

// Obtener un evento por ID (público)
router.get("/:id", async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);
    if (!evento) {
      return res.status(404).json({ mensaje: "Evento no encontrado" });
    }
    res.json(evento);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener evento", error: error.message });
  }
});

// Crear un nuevo evento (SOLO ADMIN)
router.post("/", verificarToken, verificarAdmin, async (req, res) => {
  try {
    const { nombre, fecha, lugar, precio, capacidad, descripcion, imagen } =
      req.body;

    const nuevoEvento = new Evento({
      nombre,
      fecha,
      lugar,
      precio,
      capacidad,
      disponibles: capacidad,
      descripcion,
      imagen:
        imagen ||
        "https://images.unsplash.com/photo-1501281668745-f7f57925c3b4?w=500",
      creadoPor: req.usuario.id,
    });

    const eventoGuardado = await nuevoEvento.save();
    res.status(201).json(eventoGuardado);
  } catch (error) {
    res
      .status(400)
      .json({ mensaje: "Error al crear evento", error: error.message });
  }
});

// Actualizar un evento (SOLO ADMIN)
router.put("/:id", verificarToken, verificarAdmin, async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);

    if (!evento) {
      return res.status(404).json({ mensaje: "Evento no encontrado" });
    }

    const { nombre, fecha, lugar, precio, capacidad, descripcion, imagen } =
      req.body;

    // Actualizar campos
    evento.nombre = nombre || evento.nombre;
    evento.fecha = fecha || evento.fecha;
    evento.lugar = lugar || evento.lugar;
    evento.precio = precio || evento.precio;
    evento.descripcion = descripcion || evento.descripcion;
    evento.imagen = imagen || evento.imagen;

    // Si se cambia la capacidad, ajustar disponibles
    if (capacidad) {
      const vendidas = evento.capacidad - evento.disponibles;
      if (capacidad >= vendidas) {
        evento.capacidad = capacidad;
        evento.disponibles = capacidad - vendidas;
      } else {
        return res.status(400).json({
          mensaje: `No puedes reducir la capacidad por debajo de ${vendidas} (entradas ya vendidas)`,
        });
      }
    }

    const eventoActualizado = await evento.save();
    res.json(eventoActualizado);
  } catch (error) {
    res
      .status(400)
      .json({ mensaje: "Error al actualizar evento", error: error.message });
  }
});

// Eliminar un evento (SOLO ADMIN)
router.delete("/:id", verificarToken, verificarAdmin, async (req, res) => {
  try {
    const evento = await Evento.findById(req.params.id);

    if (!evento) {
      return res.status(404).json({ mensaje: "Evento no encontrado" });
    }

    // Verificar si hay entradas vendidas
    const entradasVendidas = evento.capacidad - evento.disponibles;
    if (entradasVendidas > 0) {
      return res.status(400).json({
        mensaje: `No puedes eliminar este evento porque ya se vendieron ${entradasVendidas} entradas`,
      });
    }

    await Evento.findByIdAndDelete(req.params.id);
    res.json({ mensaje: "Evento eliminado exitosamente" });
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al eliminar evento", error: error.message });
  }
});

// Obtener todos los eventos para el admin
router.get("/admin/todos", verificarToken, verificarAdmin, async (req, res) => {
  try {
    const eventos = await Evento.find().sort({ fechaCreacion: -1 });
    res.json(eventos);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener eventos", error: error.message });
  }
});

module.exports = router;
