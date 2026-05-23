"use client";

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard,
  CreditCard,
  ArrowUpRight,
  ArrowDownLeft,
  Users,
  Settings,
  Bell,
  Menu,
  X
} from 'lucide-react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [isSidebarOpen, setSidebarOpen] = useState(true);

  const sidebarItems = [
    { icon: LayoutDashboard, label: 'Tableau de bord', href: '/' },
    { icon: CreditCard, label: 'Mes Cartes', href: '/cards' },
    { icon: ArrowUpRight, label: 'Transferts', href: '/transfers' },
    { icon: Users, label: 'Parrainage', href: '/referral' },
    { icon: Settings, label: 'Paramètres', href: '/settings' },
  ];

  return (
    <div className="min-h-screen bg-black text-white flex overflow-hidden">
      {/* Sidebar avec animation Framer Motion */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-[#0A0E17] border-r border-white/10 flex flex-col h-screen sticky top-0"
      >
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 bg-gradient-to-br from-[#6200EE] to-[#03DAC6] rounded-xl flex items-center justify-center font-bold text-xl shadow-lg shadow-primary/20">
            K
          </div>
          {isSidebarOpen && (
            <motion.span
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="font-bold text-2xl tracking-tighter"
            >
              KATKOB
            </motion.span>
          )}
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {sidebarItems.map((item) => (
            <a
              key={item.label}
              href={item.href}
              className="flex items-center gap-4 p-3 rounded-xl hover:bg-white/5 transition-all duration-300 group"
            >
              <item.icon className="w-6 h-6 text-[#03DAC6] group-hover:text-[#6200EE] transition-colors" />
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="font-medium"
                >
                  {item.label}
                </motion.span>
              )}
            </a>
          ))}
        </nav>

        <div className="p-4 border-t border-white/10">
          <button
            onClick={() => setSidebarOpen(!isSidebarOpen)}
            className="w-full flex items-center justify-center p-2 rounded-lg bg-white/5 hover:bg-white/10 transition-colors"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-20 border-b border-white/10 flex items-center justify-between px-8 bg-black/50 backdrop-blur-xl sticky top-0 z-50">
          <h1 className="text-xl font-semibold tracking-tight">Bienvenue, Rikenson</h1>
          <div className="flex items-center gap-6">
            <button className="relative p-2 rounded-full hover:bg-white/5 transition-colors">
              <Bell size={20} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-[#03DAC6] rounded-full ring-2 ring-black"></span>
            </button>
            <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10 hover:border-white/20 transition-all">
              <div className="w-8 h-8 rounded-full bg-[#6200EE] flex items-center justify-center text-sm font-bold">
                RJ
              </div>
              <span className="text-sm font-bold font-mono">850.50 USD</span>
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar bg-[radial-gradient(circle_at_top_right,_var(--tw-gradient-stops))] from-primary/5 via-black to-black">
          <AnimatePresence mode="wait">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.5, ease: "circOut" }}
            >
              {children}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
