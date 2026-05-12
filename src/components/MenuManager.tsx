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
    const { data, error } = await supabase.from("products").select("*").order("name");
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

  const handleDelete = async (id: string) => {
    if (!confirm("¿Seguro que deseas eliminar este plato?")) return;

    const { error } = await supabase.from("products").delete().eq("id", id);
    if (error) {
      alert("Error al eliminar: " + error.message);
    } else {
      fetchProducts();
    }
  };

  return (
    <div className="flex flex-col h-full space-y-6 pb-6">
      {/* Formulario de Nuevo Plato */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 shrink-0">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-purple-100 p-2 rounded-xl text-purple-600">
            <Utensils size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Agregar al Menú</h2>
        </div>

        <form onSubmit={handleAddProduct} className="space-y-4">
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">Nombre del Plato *</label>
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
            <label className="block text-sm font-semibold text-gray-700 mb-2">Precio *</label>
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

      {/* Lista de Platos */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Platos Actuales</h3>
        
        {loading ? (
          <div className="flex justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-purple-600"></div>
          </div>
        ) : products.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Utensils size={48} className="mx-auto mb-3 opacity-20" />
            <p>No hay platos en el menú.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {products.map((p) => (
              <div key={p.id} className="flex items-center justify-between p-4 rounded-2xl border border-gray-100 bg-gray-50 hover:bg-purple-50 transition-colors group">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center text-purple-600">
                    <Utensils size={18} />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-800">{p.name}</h4>
                    <p className="text-purple-600 font-semibold text-sm">${p.price?.toLocaleString()}</p>
                  </div>
                </div>
                <div className="flex space-x-2">
                  <button 
                    onClick={() => handleDelete(p.id)}
                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
