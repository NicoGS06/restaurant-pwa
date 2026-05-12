"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../utils/supabase";
import { LayoutDashboard, TrendingUp, TrendingDown, DollarSign, Wallet, Lock, List, X } from "lucide-react";

export default function DailySummary() {
  const [loading, setLoading] = useState(true);
  const [session, setSession] = useState<any>(null);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [products, setProducts] = useState<any[]>([]);
  
  // Modales
  const [showSales, setShowSales] = useState(false);
  const [showExpenses, setShowExpenses] = useState(false);

  useEffect(() => {
    fetchDailyData();
  }, []);

  async function fetchDailyData() {
    setLoading(true);
    const today = new Date().toISOString().split("T")[0];

    // Cargar productos para mapear nombres
    const { data: prodData } = await supabase.from("products").select("*");
    if (prodData) setProducts(prodData);

    // Get today's open session
    const { data: sessionData } = await supabase
      .from("daily_sessions")
      .select("*")
      .eq("status", "open")
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (sessionData && new Date(sessionData.created_at).toISOString().split("T")[0] === today) {
      setSession(sessionData);

      // Get transactions since the session opened
      const { data: txData } = await supabase
        .from("transactions")
        .select("*")
        .gte("created_at", sessionData.created_at)
        .order("created_at", { ascending: false });

      if (txData) {
        setTransactions(txData);
      }
    } else {
      setSession(null);
    }
    setLoading(false);
  }

  const handleCloseDay = async () => {
    if (!session) return;
    if (!confirm("¿Estás seguro de cerrar la caja de hoy? Ya no podrás registrar más movimientos para este día.")) return;

    const { error } = await supabase
      .from("daily_sessions")
      .update({ status: "closed", closing_balance: finalBalance })
      .eq("id", session.id);

    if (error) {
      alert("Error al cerrar caja: " + error.message);
    } else {
      alert("✅ Caja cerrada exitosamente. Buen trabajo hoy.");
      setSession(null);
    }
  };

  const sales = transactions.filter(t => t.type === "sale");
  const expenses = transactions.filter(t => t.type === "expense");

  const totalSales = sales.reduce((acc, t) => acc + (t.amount || 0), 0);
  const totalExpenses = expenses.reduce((acc, t) => acc + (t.amount || 0), 0);
  const baseBalance = session?.opening_balance || 0;
  const finalBalance = baseBalance + totalSales - totalExpenses;

  // Helper para buscar nombre del producto
  const getProductName = (id: string) => {
    const prod = products.find(p => p.id === id);
    return prod ? prod.name : "Producto Eliminado";
  };

  if (loading) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!session) {
    return (
      <div className="flex flex-col h-full items-center justify-center space-y-4 p-6 text-center">
        <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center text-gray-400">
          <Lock size={40} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800">Caja Cerrada</h2>
        <p className="text-gray-500">
          No hay ninguna jornada abierta para hoy. Ve a la pestaña de "Caja" para iniciar.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col space-y-4 pb-6">
      <div className="flex items-center space-x-3 mb-2 px-2">
        <div className="bg-blue-100 p-2 rounded-xl text-blue-600">
          <LayoutDashboard size={24} />
        </div>
        <h2 className="text-2xl font-bold text-gray-800 tracking-tight">Resumen del Día</h2>
      </div>

      {/* Tarjeta de Balance Final */}
      <div className="bg-gradient-to-br from-gray-900 to-gray-800 rounded-3xl p-6 text-white shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <DollarSign size={100} className="transform rotate-12 translate-x-4 -translate-y-4" />
        </div>
        <div className="relative z-10">
          <h3 className="text-gray-400 text-sm font-medium mb-1">Efectivo Total en Caja</h3>
          <div className="text-4xl font-bold tracking-tight mb-4">
            ${finalBalance.toLocaleString()}
          </div>
          
          <div className="grid grid-cols-2 gap-4 mt-6">
            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
              <div className="flex items-center space-x-1 text-green-400 mb-1">
                <TrendingUp size={14} />
                <span className="text-xs font-semibold uppercase tracking-wider">Ventas</span>
              </div>
              <span className="text-lg font-bold">+${totalSales.toLocaleString()}</span>
            </div>
            <div className="bg-white/10 rounded-2xl p-3 backdrop-blur-sm">
              <div className="flex items-center space-x-1 text-red-400 mb-1">
                <TrendingDown size={14} />
                <span className="text-xs font-semibold uppercase tracking-wider">Gastos</span>
              </div>
              <span className="text-lg font-bold">-${totalExpenses.toLocaleString()}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Detalles Adicionales */}
      <div className="bg-white rounded-3xl p-6 shadow-sm border border-gray-100">
        <h3 className="text-lg font-bold text-gray-800 mb-4">Desglose</h3>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center py-3 border-b border-gray-50">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center">
                <Wallet size={18} />
              </div>
              <span className="font-semibold text-gray-700">Base Inicial</span>
            </div>
            <span className="font-bold text-gray-900">${baseBalance.toLocaleString()}</span>
          </div>
          
          <div className="flex justify-between items-center py-3 border-b border-gray-50">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-green-50 text-green-600 flex items-center justify-center">
                <span className="font-bold text-sm">{sales.length}</span>
              </div>
              <span className="font-semibold text-gray-700">Platos Vendidos</span>
            </div>
            <button 
              onClick={() => setShowSales(!showSales)}
              className="font-bold text-blue-600 text-sm hover:underline"
            >
              Ver historial
            </button>
          </div>
          
          {/* Lista desplegable de ventas */}
          {showSales && (
            <div className="bg-gray-50 rounded-xl p-4 max-h-60 overflow-y-auto mt-2 border border-gray-100">
              {sales.length === 0 ? <p className="text-gray-500 text-sm">No hay ventas registradas.</p> : null}
              {sales.map((sale) => (
                <div key={sale.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0">
                  <div>
                    <p className="font-semibold text-sm text-gray-800">
                      {sale.quantity}x {getProductName(sale.product_id)}
                    </p>
                    {sale.order_number && <p className="text-xs text-gray-500">Nota: {sale.order_number}</p>}
                    <p className="text-xs text-gray-400">{new Date(sale.created_at).toLocaleTimeString()}</p>
                  </div>
                  <span className="text-green-600 font-bold text-sm">+${sale.amount}</span>
                </div>
              ))}
            </div>
          )}

          <div className="flex justify-between items-center py-3">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full bg-red-50 text-red-600 flex items-center justify-center">
                <span className="font-bold text-sm">{expenses.length}</span>
              </div>
              <span className="font-semibold text-gray-700">Gastos Registrados</span>
            </div>
            <button 
              onClick={() => setShowExpenses(!showExpenses)}
              className="font-bold text-blue-600 text-sm hover:underline"
            >
              Ver historial
            </button>
          </div>

          {/* Lista desplegable de gastos */}
          {showExpenses && (
            <div className="bg-gray-50 rounded-xl p-4 max-h-60 overflow-y-auto mt-2 border border-gray-100">
              {expenses.length === 0 ? <p className="text-gray-500 text-sm">No hay gastos registrados.</p> : null}
              {expenses.map((expense) => (
                <div key={expense.id} className="flex justify-between items-center py-2 border-b border-gray-200 last:border-0">
                  <div>
                    <p className="font-semibold text-sm text-gray-800">{expense.order_number}</p>
                    <p className="text-xs text-gray-400">{new Date(expense.created_at).toLocaleTimeString()}</p>
                  </div>
                  <span className="text-red-600 font-bold text-sm">-${expense.amount}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Botón Cerrar Caja */}
      <button
        onClick={handleCloseDay}
        className="mt-4 w-full bg-gray-900 hover:bg-black text-white font-bold py-4 px-6 rounded-2xl shadow-lg transition-all active:scale-[0.98] flex justify-center items-center space-x-2"
      >
        <Lock size={20} />
        <span>Cerrar Jornada</span>
      </button>

    </div>
  );
}
