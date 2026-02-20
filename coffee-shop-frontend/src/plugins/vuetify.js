import '@mdi/font/css/materialdesignicons.css'
import 'vuetify/styles'
import { createVuetify } from 'vuetify'

export default createVuetify({
  theme: {
    defaultTheme: 'coffeeLight',
    themes: {
      coffeeLight: {
        dark: false,
        colors: {
          primary: '#6F4E37',
          secondary: '#C8A27A',
          background: '#FAF7F2',
          surface: '#FFFFFF',
        },
      },
      coffeeDark: {
        dark: true,
        colors: {
          primary: '#C8A27A',
          secondary: '#6F4E37',
          background: '#121212',
          surface: '#1E1E1E',
        },
      },
    },
  },
})
