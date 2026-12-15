import nextConfig from "eslint-config-next";

export default [
  ...nextConfig,
  {
    rules: {
      // Apostrophes/quotes in JSX prose text are extremely common on a
      // content-heavy marketing site; escaping every one hurts source
      // readability for no runtime benefit.
      "react/no-unescaped-entities": "off",
    },
  },
  {
    ignores: [".next/**", "node_modules/**"],
  },
];
