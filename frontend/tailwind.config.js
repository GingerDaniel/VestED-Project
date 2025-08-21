/** @type {import('tailwindcss').Config} */
export default {
  darkMode: 'class',
  content: [
    './index.html',
    './src/**/*.{js,jsx,ts,tsx}',
  ],
  theme: {
    screens: {
      xs: "320px",
      sm: "375px",
      sms: "386px",
      smm: "410px",
      sml: "500px",
      md: "667px",
      mdl: "768px",
      lg: "960px",
      lgl: "1024px",
      xl: "1280px",
    },
    extend: {
      colors: {
        bg: "#ffffff",
        cardBg: "#f9f9f9",
        border: "#ddd",
        success: "#228b22",
        danger: "#dc3545",
        accentColor: "#32cd32",
        darkAccentColor: "#008552",
        footer: "#111111",
        footerTextLink: "#adadad",
        textcol: "#1a1a1a",
        black: "#27272B",
        darkgray: "#CCD4DD",
        lightgray: "#F7F7F7",
        // dark theme
        DarkThemBg: "#121212",
        DarkThemTextColor: "#f5f5f5",
        DarkThemCardBg: "#1e1e1e",
        DarkThemBorder: "#333",
      },
      backgroundImage: {
        "accent-gradient": "linear-gradient(90deg, accentColor, darkAccentColor)",
      },
      fontFamily: {
        title: ["League Spartan", "sans-serif"],
        body: ["Montserrat", "sans-serif"],
      },
      fontSize: {
        xs: '.75rem',
        sm: '.875rem',
        tiny: '.875rem',
        base: '1rem',
        lg: '1.125rem',
        xl: '1.25rem',
        '2xl': '1.5rem',
        '3xl': '1.875rem',
        '4xl': '2.25rem',
        '5xl': '3rem',
        '6xl': '4rem',
        '7xl': '5rem',
      },
    },
  },
  plugins: [
    require('@tailwindcss/forms'),
    require('@tailwindcss/typography'),
  ],
}
