import nextVitals from "eslint-config-next/core-web-vitals";
import nextTypescript from "eslint-config-next/typescript";

const config = [
  // `next-env.d.ts` ist generiert, die ESLint-CLI beanstandet sonst ihre
  // Triple-Slash-Referenz.
  { ignores: [".next/", "node_modules/", "out/", "e2e/", "next-env.d.ts"] },
  ...nextVitals,
  ...nextTypescript,
  {
    rules: {
      // Neu mit Next 16. Die fünf Fundstellen sind Absicht: Do Not Track,
      // `?case=`, Portal und Wortbreiten kennt erst der Browser. Im Effekt
      // gesetzt bleibt das ausgelieferte HTML statisch und die Hydration sauber.
      "react-hooks/set-state-in-effect": "off",
    },
  },
];

export default config;
