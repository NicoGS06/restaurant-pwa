"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../utils/supabase";
import { PlusCircle, Utensils, Hash, DollarSign } from "lucide-react";
import { isBoxOpen } from "../../utils/boxUtils";

export default function TransactionForm() {
  const [products, setProducts] = useState<any[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [amount, setAmount] = useState("");
  const [quantity, setQuantity] = useState("1");
  const [orderNumber, setOrderNumber] = useState("");

  useEffect(() => {
    async function fetchProducts() {
      const { data, error } = await supabase
        .from("products")
        .select("*")
        .eq("is_active", true);
      if (error) console.error("error al cargar los productos", error);
      else setProducts(data || []);
    }
    fetchProducts();
  }, []);

  const handleProductChange = (productId: string) => {
    setSelectedProductId(productId);
    const product = products.find((p) => p.id === productId);
    if (product) {
      setAmount(product.price.toString());
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedProductId || !amount || !quantity) {
      alert("Por favor completa los campos requeridos.");
      return;
    }
    const boxOpen = await isBoxOpen();
    if (!boxOpen) {
      alert("Por favor abre la caja antes de registrar una venta.");
      return;
    }

    const { error } = await supabase.from("transactions").insert([
      {
        product_id: selectedProductId,
        unit_price: parseFloat(amount),
        quantity: parseInt(quantity),
        order_number: orderNumber,
        type: "sale",
        amount: parseFloat(amount) * parseInt(quantity),
      },
    ]);
    if (error) {
      console.error("error al insertar", error.message);
      alert("Hubo un error al guardar la venta");
    } else {
      // Usar alert temporal, ideally se puede usar un toast de tailwind/sonner
      alert("✅ Venta registrada exitosamente");
      setQuantity("1");
      setOrderNumber("");
      setAmount("");
      setSelectedProductId("");
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-green-100 p-2 rounded-xl text-green-600">
            <PlusCircle size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
            Nueva Venta
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Selector de Plato */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Plato / Artículo *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Utensils size={18} className="text-gray-400" />
              </div>
              <select
                className="block w-full pl-11 pr-4 py-3.5 text-base font-medium text-gray-900 border border-gray-200 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none appearance-none"
                value={selectedProductId}
                onChange={(e) => handleProductChange(e.target.value)}
                required
              >
                <option value="" disabled>
                  Selecciona un plato...
                </option>
                {products.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} - ${p.price}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Precio */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Precio *
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <DollarSign size={16} className="text-gray-400" />
                </div>
                <input
                  type="number"
                  placeholder="0.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="block w-full pl-9 pr-3 py-3.5 text-base font-medium text-gray-900 border border-gray-200 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none"
                  required
                />
              </div>
            </div>

            {/* Cantidad */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Cantidad *
              </label>
              <div className="flex items-center">
                <button
                  type="button"
                  onClick={() =>
                    setQuantity(String(Math.max(1, parseInt(quantity) - 1)))
                  }
                  className="w-10 h-11 bg-gray-200 rounded-l-2xl flex items-center justify-center font-bold text-gray-600 active:bg-gray-300"
                >
                  -
                </button>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="block w-full text-center h-11 text-base font-bold text-gray-900 border-y border-gray-200 bg-gray-50 focus:ring-2 focus:ring-green-500 outline-none"
                  required
                />
                <button
                  type="button"
                  onClick={() => setQuantity(String(parseInt(quantity) + 1))}
                  className="w-10 h-11 bg-gray-200 rounded-r-2xl flex items-center justify-center font-bold text-gray-600 active:bg-gray-300"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Mesa / Pedido */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Mesa o Número de Pedido
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <Hash size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Ej. Mesa 4, Llevar"
                value={orderNumber}
                onChange={(e) => setOrderNumber(e.target.value)}
                className="block w-full pl-11 pr-4 py-3.5 text-base font-medium text-gray-900 border border-gray-200 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all outline-none"
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              disabled={!isBoxOpen()}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-2xl shadow-[0_4px_14px_0_rgba(22,163,74,0.39)] transition-all active:scale-[0.98] flex justify-center items-center space-x-2"
            >
              <PlusCircle size={20} />
              <span>
                Confirmar Venta ($
                {parseFloat(amount || "0") * parseInt(quantity || "1")})
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
