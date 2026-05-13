"use client";

import { useState, useEffect } from "react";
import { supabase } from "../../utils/supabase";
import { Wallet, CheckCircle2, AlertCircle } from "lucide-react";

export default function BoxManager() {
  const [openingBalance, setOpeningBalance] = useState("");
  const [isBoxOpen, setIsBoxOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [currentBalance, setCurrentBalance] = useState<number | null>(null);

  useEffect(() => {
    checkActiveSession();
  }, []);

  async function checkActiveSession() {
    const { data, error } = await supabase
      .from("daily_sessions")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (error) {
      console.error("Error al consultar sesiones:", error.message);
      setLoading(false);
      return;
    }

    if (data) {
      const today = new Date().toISOString().split("T")[0];
      const sessionDate = new Date(data.created_at).toISOString().split("T")[0];

      if (sessionDate === today) {
        setIsBoxOpen(true);
        setCurrentBalance(data.opening_balance); // In a real scenario we'd calculate current balance based on transactions.
      } else {
        setIsBoxOpen(false);
      }
    } else {
      setIsBoxOpen(false);
    }

    setLoading(false);
  }

  async function handleOpenBox() {
    if (!openingBalance || isNaN(Number(openingBalance))) {
      alert("Por favor ingresa un monto válido.");
      return;
    }

    const today = new Date().toISOString().split("T")[0];

    const { data: existingSession } = await supabase
      .from("daily_sessions")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (existingSession) {
      const sessionDate = new Date(existingSession.created_at)
        .toISOString()
        .split("T")[0];
      if (sessionDate === today) {
        alert("Ya existe una caja abierta para hoy.");
        return;
      }
    }

    const { error } = await supabase
      .from("daily_sessions")
      .insert([
        { opening_balance: parseFloat(openingBalance), status: "open" },
      ]);

    if (error) {
      alert("Error al abrir la caja: " + error.message);
      return;
    }

    setIsBoxOpen(true);
    setCurrentBalance(parseFloat(openingBalance));
  }

  if (loading) {
    return (
      <div className="flex justify-center items-center h-full">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full space-y-6">
      {/* Header Cards */}
      <div className="bg-gradient-to-br from-blue-600 to-blue-800 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-20">
          <Wallet
            size={100}
            className="transform rotate-12 translate-x-4 -translate-y-4"
          />
        </div>
        <div className="relative z-10">
          <h2 className="text-blue-100 text-sm font-medium mb-1">
            Base Inicial de Hoy
          </h2>
          <div className="flex items-center space-x-2">
            <span className="text-3xl font-bold tracking-tight">
              {isBoxOpen ? `$${currentBalance?.toLocaleString()}` : "$0"}
            </span>
          </div>
          <div className="mt-4 flex items-center space-x-2 text-sm bg-blue-900/30 w-fit px-3 py-1 rounded-full backdrop-blur-sm">
            {isBoxOpen ? (
              <>
                <CheckCircle2 size={16} className="text-green-300" />
                <span className="text-green-100 font-medium">
                  Caja Abierta (Hoy)
                </span>
              </>
            ) : (
              <>
                <AlertCircle size={16} className="text-orange-300" />
                <span className="text-orange-100 font-medium">
                  Caja Cerrada
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {!isBoxOpen && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 flex-1">
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            Apertura de Jornada
          </h3>
          <p className="text-gray-500 text-sm mb-6">
            Ingresa el dinero base con el que inicias el día para tener un
            registro exacto de las ganancias y descuadres.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">
                Base Inicial ($)
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                  <span className="text-gray-500 font-bold">$</span>
                </div>
                <input
                  type="number"
                  placeholder="0"
                  value={openingBalance}
                  onChange={(e) => setOpeningBalance(e.target.value)}
                  className="block w-full pl-8 pr-4 py-4 text-xl font-medium text-gray-900 border border-gray-200 rounded-2xl bg-gray-50 focus:ring-2 focus:ring-blue-600 focus:border-transparent transition-all outline-none"
                />
              </div>
            </div>

            <button
              onClick={handleOpenBox}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 px-6 rounded-2xl shadow-md transition-all active:scale-[0.98] flex justify-center items-center space-x-2 mt-8"
            >
              <Wallet size={20} />
              <span>Iniciar Jornada</span>
            </button>
          </div>
        </div>
      )}

      {isBoxOpen && (
        <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100 text-center flex-1 flex flex-col justify-center items-center">
          <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <CheckCircle2 size={40} />
          </div>
          <h3 className="text-2xl font-bold text-gray-800 mb-3">
            ¡Caja Lista!
          </h3>
          <p className="text-gray-500 text-base max-w-[250px] mx-auto">
            La caja ha sido abierta exitosamente. Ve a "Ventas" o "Gastos" para
            registrar movimientos.
          </p>
        </div>
      )}
    </div>
  );
}
