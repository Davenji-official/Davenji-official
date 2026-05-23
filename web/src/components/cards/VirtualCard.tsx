"use client";

import React, { useState } from 'react';
import { motion } from 'framer-motion';

interface CardProps {
  number: string;
  expiry: string;
  holder: string;
  type?: 'premium' | 'standard';
}

export default function VirtualCard({ number, expiry, holder, type = 'premium' }: CardProps) {
  const [isFlipped, setIsFlipped] = useState(false);

  return (
    <div
      className="relative w-[380px] h-[240px] perspective-1000 cursor-pointer group"
      onClick={() => setIsFlipped(!isFlipped)}
    >
      <motion.div
        animate={{ rotateY: isFlipped ? 180 : 0 }}
        transition={{ type: 'spring', stiffness: 200, damping: 20 }}
        className="relative w-full h-full preserve-3d transition-shadow duration-500 group-hover:shadow-[0_20px_50px_rgba(98,0,238,0.2)] rounded-3xl"
      >
        {/* Front Face */}
        <div className={`absolute inset-0 w-full h-full backface-hidden rounded-3xl p-8 overflow-hidden border border-white/20 shadow-2xl ${
          type === 'premium'
            ? 'bg-gradient-to-br from-[#6200EE]/90 via-[#0A0E17] to-[#0A0E17]'
            : 'bg-gradient-to-br from-[#2A2E37] to-black'
        }`}>
          {/* Animated Background Element */}
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1]
            }}
            transition={{ duration: 4, repeat: Infinity }}
            className="absolute -top-20 -right-20 w-64 h-64 bg-[#03DAC6] rounded-full blur-[80px]"
          />

          <div className="relative flex flex-col h-full justify-between z-10">
            <div className="flex justify-between items-start">
              <div className="w-12 h-8 bg-white/20 rounded-md backdrop-blur-md border border-white/10 shadow-inner"></div>
              <span className="font-black italic text-2xl tracking-tighter text-white/90 drop-shadow-md">VISA</span>
            </div>

            <div className="space-y-6">
              <motion.p
                layoutId="card-number"
                className="text-2xl font-bold tracking-[0.25em] font-mono text-white drop-shadow-lg"
              >
                {number}
              </motion.p>
              <div className="flex justify-between items-end">
                <div className="space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-widest text-white/40">Card Holder</p>
                  <p className="text-sm font-bold uppercase tracking-widest text-white/90">{holder}</p>
                </div>
                <div className="text-right space-y-1">
                  <p className="text-[10px] uppercase font-bold tracking-widest text-white/40">Expires</p>
                  <p className="text-sm font-bold font-mono text-white/90">{expiry}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Holographic effect */}
          <div className="absolute inset-0 bg-gradient-to-tr from-transparent via-white/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-700"></div>
        </div>

        {/* Back Face */}
        <div className="absolute inset-0 w-full h-full backface-hidden rounded-3xl bg-[#0A0E17] border border-white/10 rotate-y-180 overflow-hidden shadow-2xl">
          <div className="mt-8 w-full h-14 bg-black/80"></div>
          <div className="p-8 space-y-6">
            <div className="flex items-center gap-4">
              <div className="flex-1 h-12 bg-white/5 rounded-lg flex items-center px-4 italic text-sm text-white/40 border border-white/5">
                Signature non requise
              </div>
              <div className="w-20 h-12 bg-white text-black flex items-center justify-center font-black rounded-lg shadow-xl">
                ***
              </div>
            </div>
            <div className="space-y-2">
              <p className="text-[9px] font-medium text-white/30 leading-relaxed uppercase tracking-tighter">
                Propriété exclusive de KATKOB. Utilisation soumise aux conditions du service financier Fibraxa.
                Visa Virtual Prepaid Debit Card.
              </p>
              <div className="h-px w-full bg-white/5"></div>
              <p className="text-[8px] text-white/20 font-mono">ID: KAT-VISA-2024-V1</p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
