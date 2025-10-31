import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function DetalleEvento() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { estaAutenticado, esAdmin } = useAuth();

  const [evento, setEvento] = useState(null);
  const [cantidad, setCantidad] = useState(1);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const cargarEvento = async () => {
      console.log("🔍 Cargando evento con ID:", id);
      try {
        const response = await fetch(`http://localhost:5000/api/eventos/${id}`);
        const data = await response.json();
        console.log("📦 Datos del evento recibidos:", data);
        setEvento(data);
      } catch (error) {
        console.error("❌ Error al cargar evento:", error);
        setError("Error al cargar el evento");
      } finally {
        setCargando(false);
      }
    };

    cargarEvento();
  }, [id]);

  const handleComprar = () => {
    console.log("🛒 Intentando comprar");
    console.log("Usuario autenticado:", estaAutenticado);

    if (!estaAutenticado) {
      alert("Debes iniciar sesión para comprar entradas");
      navigate("/login");
      return;
    }

    if (esAdmin) {
      alert("Los administradores no pueden comprar entradas");
      return;
    }

    // Guardar cantidad en localStorage para usarla en checkout
    localStorage.setItem("cantidadCompra", cantidad);

    // Redirigir a página de checkout
    navigate(`/checkout/${id}`);
  };

  const formatearFecha = (fecha) => {
    const date = new Date(fecha);
    return date.toLocaleDateString("es-ES", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  if (cargando) {
    return (
      <div className="container mx-auto p-8 text-center">
        <p className="text-xl text-gray-600">Cargando evento...</p>
      </div>
    );
  }

  if (!evento) {
    return (
      <div className="container mx-auto p-8 text-center">
        <p className="text-xl text-red-600">Evento no encontrado</p>
        <button
          onClick={() => navigate("/")}
          className="mt-4 bg-red-600 text-white px-6 py-2 rounded-lg"
        >
          Volver a Eventos
        </button>
      </div>
    );
  }

  const total = evento.precio * cantidad;

  return (
    <div className="container mx-auto p-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-lg overflow-hidden">
        {/* Imagen grande */}
        <img
          src={evento.imagen}
          alt={evento.nombre}
          className="w-full h-96 object-cover"
        />

        <div className="p-8">
          {/* Título */}
          <h1 className="text-4xl font-bold text-gray-800 mb-6">
            {evento.nombre}
          </h1>

          {/* Información del evento */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">
                📅 Fecha y Hora
              </h3>
              <p className="text-gray-600">{formatearFecha(evento.fecha)}</p>
            </div>
            <div>
              <h3 className="font-semibold text-gray-700 mb-2">📍 Lugar</h3>
              <p className="text-gray-600">{evento.lugar}</p>
            </div>
          </div>

          {/* Descripción */}
          <div className="mb-8">
            <h3 className="font-semibold text-gray-700 mb-2">📝 Descripción</h3>
            <p className="text-gray-600 whitespace-pre-line">
              {evento.descripcion}
            </p>
          </div>

          {/* Disponibilidad */}
          <div className="mb-8 p-4 bg-gray-50 rounded-lg">
            <p className="text-gray-600 text-lg">
              <span className="font-semibold">Entradas disponibles:</span>
              <span className="text-2xl font-bold text-red-600 ml-2">
                {evento.disponibles}
              </span>
              <span className="text-gray-500"> de {evento.capacidad}</span>
            </p>

            {evento.disponibles < 10 && evento.disponibles > 0 && (
              <p className="text-orange-600 font-semibold mt-2">
                ⚠️ ¡Últimas entradas disponibles!
              </p>
            )}
            {evento.disponibles === 0 && (
              <p className="text-red-600 font-semibold mt-2">
                ❌ Evento agotado
              </p>
            )}
          </div>

          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}

          {/* SECCIÓN DE COMPRA */}
          {evento.disponibles > 0 ? (
            <div className="border-t pt-6">
              <h3 className="text-2xl font-bold text-gray-800 mb-4">
                Comprar Entradas
              </h3>

              <div className="bg-red-50 p-6 rounded-lg mb-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-gray-700 font-semibold mb-3 text-lg">
                      Cantidad de entradas:
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={evento.disponibles}
                      value={cantidad}
                      onChange={(e) => {
                        const val = parseInt(e.target.value) || 1;
                        setCantidad(
                          Math.min(Math.max(val, 1), evento.disponibles)
                        );
                      }}
                      className="w-full px-4 py-3 border-2 border-red-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 text-lg font-semibold"
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <p className="text-gray-600 mb-2">Precio por entrada</p>
                    <p className="text-3xl font-bold text-gray-800">
                      S/ {evento.precio.toFixed(2)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-between bg-gradient-to-r from-red-500 to-purple-600 text-white p-6 rounded-lg mb-6">
                <span className="text-2xl font-semibold">Total a pagar:</span>
                <span className="text-4xl font-bold">
                  S/ {total.toFixed(2)}
                </span>
              </div>

              {!estaAutenticado && (
                <div className="bg-yellow-50 border border-yellow-300 text-yellow-800 px-4 py-3 rounded mb-4">
                  ℹ️ Debes iniciar sesión para comprar entradas
                </div>
              )}

              {esAdmin && (
                <div className="bg-blue-50 border border-blue-300 text-blue-800 px-4 py-3 rounded mb-4">
                  ℹ️ Los administradores no pueden comprar entradas
                </div>
              )}

              <button
                onClick={handleComprar}
                disabled={esAdmin}
                className="w-full bg-red-600 text-white py-4 rounded-lg text-xl font-semibold hover:bg-red-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {esAdmin
                  ? "🚫 Admins no pueden comprar"
                  : "🎫 Continuar con la Compra"}
              </button>
            </div>
          ) : (
            <div className="border-t pt-6 text-center">
              <div className="bg-red-50 border border-red-300 text-red-800 px-6 py-8 rounded-lg">
                <p className="text-2xl font-bold mb-2">😔 Evento Agotado</p>
                <p className="text-lg">
                  Ya no hay entradas disponibles para este evento
                </p>
              </div>
              <button
                onClick={() => navigate("/")}
                className="mt-6 bg-red-600 text-white px-8 py-3 rounded-lg hover:bg-red-700"
              >
                Ver Otros Eventos
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DetalleEvento;
