"use client";

import { useState } from "react";
import BoxManager from "@/src/components/BoxManager";
import TransactionForm from "@/src/components/TransactionsForm";
import ExpenseForm from "@/src/components/ExpenseForm";
import MenuManager from "@/src/components/MenuManager";
import DailySummary from "@/src/components/DailySummary";
import {
  Wallet,
  Receipt,
  Utensils,
  TrendingDown,
  LayoutDashboard,
} from "lucide-react";

export default function Home() {
  const [activeTab, setActiveTab] = useState("caja");

  const renderContent = () => {
    switch (activeTab) {
      case "caja":
        return <BoxManager />;
      case "ventas":
        return <TransactionForm />;
      case "gastos":
        return <ExpenseForm />;
      case "menu":
        return <MenuManager />;
      case "resumen":
        return <DailySummary />;
      default:
        return <BoxManager />;
    }
  };

  return (
    <main className="flex flex-col h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-blue-600 text-white p-4 shadow-md sticky top-0 z-10 flex justify-center items-center">
        <h1 className="text-xl font-bold tracking-wide">Sistema Contable</h1>
      </header>

      {/* Main Content Area */}
      <div className="flex-1 overflow-y-auto p-4 pb-24">{renderContent()}</div>

      {/* Bottom Navigation Bar */}
      <nav className="fixed bottom-0 w-full bg-white border-t border-gray-200 flex justify-around p-2 pb-6 shadow-[0_-10px_15px_-3px_rgba(0,0,0,0.05)] z-20">
        <NavItem
          icon={<Wallet size={24} />}
          label="Caja"
          isActive={activeTab === "caja"}
          onClick={() => setActiveTab("caja")}
        />
        <NavItem
          icon={<Receipt size={24} />}
          label="Ventas"
          isActive={activeTab === "ventas"}
          onClick={() => setActiveTab("ventas")}
        />
        <NavItem
          icon={<TrendingDown size={24} />}
          label="Gastos"
          isActive={activeTab === "gastos"}
          onClick={() => setActiveTab("gastos")}
        />
        <NavItem
          icon={<Utensils size={24} />}
          label="Menú"
          isActive={activeTab === "menu"}
          onClick={() => setActiveTab("menu")}
        />
        <NavItem
          icon={<LayoutDashboard size={24} />}
          label="Resumen"
          isActive={activeTab === "resumen"}
          onClick={() => setActiveTab("resumen")}
        />
      </nav>
    </main>
  );
}

function NavItem({
  icon,
  label,
  isActive,
  onClick,
}: {
  icon: React.ReactNode;
  label: string;
  isActive: boolean;
  onClick: () => void;
}) {
  return (
    <button
      onClick={onClick}
      className={`flex flex-col items-center justify-center p-2 rounded-xl transition-all duration-300 w-16 ${
        isActive
          ? "text-blue-600 transform -translate-y-1"
          : "text-gray-400 hover:text-gray-600"
      }`}
    >
      <div
        className={`mb-1 transition-all duration-300 ${isActive ? "drop-shadow-[0_2px_4px_rgba(37,99,235,0.4)]" : ""}`}
      >
        {icon}
      </div>
      <span
        className={`text-[10px] font-semibold transition-all duration-300 ${isActive ? "opacity-100" : "opacity-70"}`}
      >
        {label}
      </span>
      {/* Active Dot indicator */}
      {isActive && (
        <div className="w-1 h-1 bg-blue-600 rounded-full mt-1 animate-pulse"></div>
      )}
    </button>
  );
}
