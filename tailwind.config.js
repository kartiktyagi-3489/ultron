/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        background: "#050508",
        foreground: "#ededed",
        ultron: {
          red: "#ff3046",
          darkred: "#8b0012",
          glow: "#ff1744",
          cyan: "#00f0ff",
          darkcyan: "#005a60",
          card: "#0c0d12",
          cardHover: "#13141c",
          border: "rgba(255, 48, 70, 0.25)",
          borderCyan: "rgba(0, 240, 255, 0.25)",
        },
      },
      boxShadow: {
        'glow-red': '0 0 25px -5px rgba(255, 48, 70, 0.6), 0 0 10px -2px rgba(255, 48, 70, 0.4)',
        'glow-red-lg': '0 0 50px -5px rgba(255, 48, 70, 0.8), 0 0 20px -2px rgba(255, 48, 70, 0.6)',
        'glow-cyan': '0 0 25px -5px rgba(0, 240, 255, 0.6), 0 0 10px -2px rgba(0, 240, 255, 0.4)',
        'glow-cyan-lg': '0 0 50px -5px rgba(0, 240, 255, 0.8), 0 0 20px -2px rgba(0, 240, 255, 0.6)',
      },
      animation: {
        'pulse-slow': 'pulse 4s cubic-bezier(0.4, 0, 0.6, 1) infinite',
        'core-pulse': 'corePulse 2s ease-in-out infinite',
        'core-active': 'coreActive 0.8s ease-in-out infinite alternate',
        'spin-slow': 'spin 12s linear infinite',
        'spin-reverse': 'spinReverse 16s linear infinite',
        'scanline': 'scanline 8s linear infinite',
      },
      keyframes: {
        corePulse: {
          '0%, 100%': { transform: 'scale(1)', opacity: '0.85' },
          '50%': { transform: 'scale(1.08)', opacity: '1' },
        },
        coreActive: {
          '0%': { transform: 'scale(0.96)', filter: 'brightness(1.1)' },
          '100%': { transform: 'scale(1.14)', filter: 'brightness(1.4)' },
        },
        spinReverse: {
          '0%': { transform: 'rotate(360deg)' },
          '100%': { transform: 'rotate(0deg)' },
        },
        scanline: {
          '0%': { transform: 'translateY(-100%)' },
          '100%': { transform: 'translateY(100%)' },
        }
      },
    },
  },
  plugins: [],
};
