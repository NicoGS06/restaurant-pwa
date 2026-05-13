"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../utils/supabase";
import { Utensils, Plus, Tag, Pencil, Trash2 } from "lucide-react";

export default function MenuManager() {
  const [products, setProducts] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  async function fetchProducts() {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("name");
    if (error) console.error("error al cargar los productos", error);
    else setProducts(data || []);
    setLoading(false);
  }

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!name || !price) {
      alert("Por favor ingresa nombre y precio del plato.");
      return;
    }

    const { error } = await supabase.from("products").insert([
      {
        name,
        price: parseFloat(price),
        is_active: true,
      },
    ]);

    if (error) {
      console.error("error al insertar", error);
      alert("Hubo un error al guardar el plato: " + error.message);
    } else {
      setName("");
      setPrice("");
      fetchProducts(); // Refresh list
    }
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("¿Seguro que deseas eliminar este plato?")) return;

    const { error } = await supabase
      .from("products")
      .update({ is_active: false })
      .eq("id", id);
    if (error) {
      alert("Error al eliminar: " + error.message);
    } else {
      fetchProducts();
    }
  };
  const handleReactivateProduct = async (id: string) => {
    const { error } = await supabase
      .from("products")
      .update({ is_active: true })
      .eq("id", id);
    if (error) {
      alert("Error al reactivar: " + error.message);
    } else {
      fetchProducts();
    }
  };
  const activeProducts = products.filter((p) => p.is_active);
  const inactiveProducts = products.filter((p) => !p.is_active);

  return (
    <div className="flex flex-col min-h-screen space-y-6 pb-6">
      {/* Formulario de Nuevo Plato */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 shrink-0">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-purple-100 p-2 rounded-xl text-purple-600">
            <Utensils size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
            Agregar al Menú
          </h2>
        </div>

        <form onSubmit={handleAddProduct} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Nombre del Plato *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Tag size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Ej. Hamburguesa Clásica"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="block w-full pl-11 pr-4 py-3 text-base font-medium text-gray-900 border border-gray-200 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Precio *
            </label>
            <div className="flex space-x-3">
              <div className="relative flex-1">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-gray-500 font-bold">$</span>
                </div>
                <input
                  type="number"
                  placeholder="0.00"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="block w-full pl-11 pr-4 py-3 text-base font-bold text-gray-900 border border-gray-200 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all outline-none"
                  required
                />
              </div>
              <button
                type="submit"
                className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-3 px-6 rounded-2xl shadow-[0_4px_14px_0_rgba(147,51,234,0.39)] transition-all active:scale-[0.98] flex justify-center items-center shrink-0"
              >
                <Plus size={24} />
              </button>
            </div>
          </div>
        </form>
      </div>

      {/* Lista de Platos activos*/}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Platos Activos</h3>
        {activeProducts.length === 0 ? (
          <p className="text-gray-400">No hay platos activos.</p>
        ) : (
          activeProducts.map((p) => (
            <div
              key={p.id}
              className="flex justify-between text-gray-600 mb-4 shadow-sm border border-gray-100 rounded-2xl p-4"
            >
              <span>
                {p.name} - ${p.price}
              </span>
              <button
                className="text-red-600 font-bold bg-red-100 rounded-2xl p-2 transition-all active:scale-[0.96]"
                onClick={() => handleDeleteProduct(p.id)}
              >
                Desactivar
              </button>
            </div>
          ))
        )}
      </div>

      {/* Lista de Platos Inactivos */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1">
        <h3 className="text-lg font-bold text-gray-800 mb-4">
          Platos Inactivos
        </h3>
        {inactiveProducts.length === 0 ? (
          <p className="text-gray-400">No hay platos inactivos.</p>
        ) : (
          inactiveProducts.map((p) => (
            <div
              key={p.id}
              className="flex justify-between text-gray-600 mb-4 shadow-sm border border-gray-100 rounded-2xl p-4"
            >
              <span>
                {p.name} - ${p.price}
              </span>
              <button
                className="text-green-600 font-bold bg-green-100 rounded-2xl p-2 transition-all active:scale-[0.96]"
                onClick={() => handleReactivateProduct(p.id)}
              >
                Reactivar
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
