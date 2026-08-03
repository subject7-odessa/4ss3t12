import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{js,ts,jsx,tsx,mdx}"],
  theme: {
    extend: {
      colors: {
        // fundo institucional — verde-oliva escuro de terminal (referência: tela de fim de dia)
        concrete: "#14150f",
        concrete2: "#1b1c14",
        concrete3: "#242519",
        steel: "#7f8a6f",   // texto secundário estilo terminal, tom oliva claro
        line: "#3a3d2c",
        // papel / formulários / carimbos — mais claro e com tinta escura de verdade
        paper: "#e6dab8",
        paperDark: "#d8c99a",
        paperLine: "#b7a878",
        ink: "#231d12",     // "tinta" — quase preto, alto contraste em cima do papel
        // acentos de regime — usados só em carimbos/estados, nunca como texto corrido no papel
        rust: "#8f2020",
        rustBright: "#c23b28",
        star: "#b3301f",
        brass: "#8a7b4a",
        warn: "#c78a2e",    // laranja-âmbar — só usado sobre fundo escuro (concrete), nunca sobre paper
        warnPaper: "#5c4413", // mesma família, escurecida — pra texto em cima de paper/paperDark
        approve: "#3f6b3a",
        approveBright: "#5b9152",
      },
      fontFamily: {
        display: ["var(--font-oswald)"],
        body: ["var(--font-courier)"],
        term: ["var(--font-vt323)"],
      },
      boxShadow: {
        stamp: "0 0 0 2px rgba(140,42,30,0.15)",
        deep: "0 20px 45px -15px rgba(0,0,0,0.7)",
      },
      backgroundImage: {
        grain: "radial-gradient(rgba(255,255,255,0.035) 1px, transparent 1px)",
      },
      backgroundSize: {
        grain: "3px 3px",
      },
    },
  },
  plugins: [],
};
export default config;
