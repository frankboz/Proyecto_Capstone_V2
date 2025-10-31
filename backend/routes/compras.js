const express = require("express");
const router = express.Router();
const Compra = require("../models/Compra");
const Evento = require("../models/Evento");
const { verificarToken } = require("../middleware/auth");

// Obtener todas las compras del usuario logueado
router.get("/mis-compras", verificarToken, async (req, res) => {
  try {
    const compras = await Compra.find({ usuario: req.usuario.id })
      .sort({ fechaCompra: -1 })
      .populate("evento");

    res.json(compras);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener compras", error: error.message });
  }
});

// Crear una nueva compra CON DATOS PERSONALES
router.post("/", verificarToken, async (req, res) => {
  try {
    const {
      eventoId,
      cantidad,
      nombreComprador,
      dniComprador,
      emailComprador,
      telefonoComprador,
      ultimos4Digitos,
    } = req.body;

    // Validar datos del comprador
    if (
      !nombreComprador ||
      !dniComprador ||
      !emailComprador ||
      !telefonoComprador
    ) {
      return res
        .status(400)
        .json({ mensaje: "Todos los datos del comprador son requeridos" });
    }

    // Verificar que el evento existe
    const evento = await Evento.findById(eventoId);
    if (!evento) {
      return res.status(404).json({ mensaje: "Evento no encontrado" });
    }

    // Verificar que hay entradas disponibles
    if (evento.disponibles < cantidad) {
      return res.status(400).json({
        mensaje: `Solo hay ${evento.disponibles} entradas disponibles`,
      });
    }

    // Verificar que la cantidad sea válida
    if (cantidad < 1) {
      return res
        .status(400)
        .json({ mensaje: "La cantidad debe ser al menos 1" });
    }

    // Generar código único de compra
    const codigoCompra =
      "TKT-" +
      Date.now() +
      "-" +
      Math.random().toString(36).substr(2, 9).toUpperCase();

    // Calcular precio total
    const precioTotal = evento.precio * cantidad;

    // Crear la compra
    const nuevaCompra = new Compra({
      usuario: req.usuario.id,
      evento: eventoId,
      nombreEvento: evento.nombre,
      fechaEvento: evento.fecha,
      lugarEvento: evento.lugar,
      cantidad,
      precioUnitario: evento.precio,
      precioTotal,
      nombreComprador,
      dniComprador,
      emailComprador,
      telefonoComprador,
      ultimos4Digitos: ultimos4Digitos || "****",
      codigoCompra,
      codigoQR: codigoCompra, // El código QR será el mismo que el código de compra
    });

    await nuevaCompra.save();

    // Actualizar cantidad disponible del evento
    evento.disponibles -= cantidad;
    await evento.save();

    res.status(201).json({
      mensaje: "Compra realizada exitosamente",
      compra: nuevaCompra,
    });
  } catch (error) {
    console.error("Error al procesar compra:", error);
    res
      .status(500)
      .json({ mensaje: "Error al procesar compra", error: error.message });
  }
});

// Obtener detalle de una compra específica
router.get("/:id", verificarToken, async (req, res) => {
  try {
    const compra = await Compra.findById(req.params.id).populate("evento");

    if (!compra) {
      return res.status(404).json({ mensaje: "Compra no encontrada" });
    }

    // Verificar que la compra pertenece al usuario
    if (compra.usuario.toString() !== req.usuario.id) {
      return res
        .status(403)
        .json({ mensaje: "No tienes permiso para ver esta compra" });
    }

    res.json(compra);
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al obtener compra", error: error.message });
  }
});

// Cancelar una compra (devolver entradas)
router.delete("/:id", verificarToken, async (req, res) => {
  try {
    const compra = await Compra.findById(req.params.id);

    if (!compra) {
      return res.status(404).json({ mensaje: "Compra no encontrada" });
    }

    // Verificar que la compra pertenece al usuario
    if (compra.usuario.toString() !== req.usuario.id) {
      return res
        .status(403)
        .json({ mensaje: "No tienes permiso para cancelar esta compra" });
    }

    // Verificar que la compra no esté ya cancelada
    if (compra.estado === "cancelada") {
      return res.status(400).json({ mensaje: "Esta compra ya está cancelada" });
    }

    // Devolver entradas al evento
    const evento = await Evento.findById(compra.evento);
    if (evento) {
      evento.disponibles += compra.cantidad;
      await evento.save();
    }

    // Marcar compra como cancelada
    compra.estado = "cancelada";
    await compra.save();

    res.json({ mensaje: "Compra cancelada exitosamente" });
  } catch (error) {
    res
      .status(500)
      .json({ mensaje: "Error al cancelar compra", error: error.message });
  }
});

module.exports = router;
