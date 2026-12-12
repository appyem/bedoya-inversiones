"use client";

import Image from "next/image";

export function AnimatedLogo() {
  return (
    <div className="relative flex items-center justify-center w-full h-full">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="h-80 w-80 rounded-full bg-bedoya-gold-light/30 blur-3xl animate-pulse-slow" />
      </div>
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="h-64 w-64 rounded-full bg-bedoya-gold/40 blur-2xl animate-pulse-slow" style={{ animationDelay: '1s' }} />
      </div>
      <div className="relative z-10 animate-float-logo">
        <div className="relative flex h-72 w-72 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-bedoya-gold via-bedoya-gold-light to-bedoya-navy shadow-2xl shadow-bedoya-gold/40 ring-4 ring-white/20">
          <div className="absolute inset-0 bg-gradient-to-b from-white/30 via-transparent to-transparent" />
          <div className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/20 to-transparent" />
          <Image
            src="/logo-bedoya.png"
            alt="Inversiones Bedoya Logo"
            width={288}
            height={288}
            className="relative z-10 h-64 w-64 rounded-full object-cover"
            priority
          />
        </div>
      </div>
      <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-64 h-10 bg-black/40 rounded-full blur-xl animate-shadow-pulse" />
    </div>
  );
}
