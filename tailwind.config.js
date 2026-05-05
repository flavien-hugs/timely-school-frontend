/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./apps/**/*.{html,ts}", "./libs/**/*.{html,ts}"],
  theme: {
    extend: {
      colors: {
        primary: "#022c22",
        accent: "#34d399",
        surface: "#FFFFFF"
      }
    }
  },
  plugins: [require("@tailwindcss/forms")]
};
