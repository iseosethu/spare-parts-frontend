//import "@/styles/globals.css";

import '../styles/globals.css'
import { CartProvider } from '../context/CartContext'
import { Toaster } from 'react-hot-toast'

function App({ Component, pageProps }) {
  return (
    <CartProvider>
      <Toaster position="top-right" />
      <Component {...pageProps} />
    </CartProvider>
  )
}

export default App

