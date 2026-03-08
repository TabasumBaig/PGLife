/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                primary: '#000000', // Black
                secondary: '#4B5563', // Gray 600
                dark: '#111827', // Gray 900
                light: '#F9FAFB', // Gray 50
            }
        },
    },
    plugins: [],
}
