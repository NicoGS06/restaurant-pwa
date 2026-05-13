"use client";

import { useState } from "react";
import { supabase } from "../../utils/supabase";
import { MinusCircle, FileText, DollarSign } from "lucide-react";
import { isBoxOpen } from "@/utils/boxUtils";

export default function ExpenseForm() {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !description) {
      alert("Por favor completa todos los campos.");
      return;
    }
    const boxOpen = await isBoxOpen();
    if (!boxOpen) {
      alert("No puedes agregar gastos porque la caja está cerrada.");
      return;
    }

    const { error } = await supabase.from("transactions").insert([
      {
        unit_price: parseFloat(amount),
        quantity: 1,
        order_number: description, // using order_number to store the description since it's an expense
        type: "expense",
        amount: parseFloat(amount),
      },
    ]);

    if (error) {
      console.error("error al insertar gasto", error.message);
      alert("Hubo un error al registrar el gasto");
    } else {
      alert("✅ Gasto registrado exitosamente");
      setAmount("");
      setDescription("");
    }
  };

  return (
    <div className="flex flex-col h-full space-y-4">
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1">
        <div className="flex items-center space-x-3 mb-6">
          <div className="bg-red-100 p-2 rounded-xl text-red-600">
            <MinusCircle size={24} />
          </div>
          <h2 className="text-2xl font-bold text-gray-800 tracking-tight">
            Registrar Gasto
          </h2>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Registra compras de insumos faltantes, pagos a proveedores o cualquier
          salida de dinero de la caja.
        </p>

        <form onSubmit={handleSubmit} className="space-y-5">
          {/* Descripción */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Descripción del Gasto *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <FileText size={18} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Ej. Compra de vasos descartables"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="block w-full pl-11 pr-4 py-3.5 text-base font-medium text-gray-900 border border-gray-200 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all outline-none"
                required
              />
            </div>
          </div>

          {/* Monto */}
          <div>
            <label className="block text-sm font-semibold text-gray-700 mb-2">
              Monto Retirado *
            </label>
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                <DollarSign size={18} className="text-gray-400" />
              </div>
              <input
                type="number"
                placeholder="0.00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="block w-full pl-11 pr-4 py-3.5 text-xl font-bold text-red-600 border border-gray-200 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all outline-none"
                required
              />
            </div>
          </div>

          <div className="pt-4">
            <button
              type="submit"
              className="w-full bg-red-600 hover:bg-red-700 text-white font-bold py-4 px-6 rounded-2xl shadow-[0_4px_14px_0_rgba(220,38,38,0.39)] transition-all active:scale-[0.98] flex justify-center items-center space-x-2"
            >
              <MinusCircle size={20} />
              <span>Registrar Salida de Dinero</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
