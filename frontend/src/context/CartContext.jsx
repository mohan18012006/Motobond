import { useCallback, useMemo, useState } from 'react'
import { CartContext } from './CartContext.js'

export function CartProvider({ children }) {
  const [items, setItems] = useState([])

  const addToCart = useCallback((product, quantity = 1) => {
    const requested = Number(quantity)
    if (!Number.isInteger(requested) || requested < 1) {
      throw new Error('Choose a quantity of at least one.')
    }
    if (requested > product.stock) {
      throw new Error('The requested quantity is not available.')
    }

    const currentItem = items.find((item) => item.product._id === product._id)
    if (currentItem && currentItem.quantity + requested > product.stock) {
      throw new Error(`Only ${product.stock} unit${product.stock === 1 ? '' : 's'} are currently available.`)
    }

    setItems((currentItems) => {
      const existing = currentItems.find((item) => item.product._id === product._id)
      if (!existing) return [...currentItems, { product, quantity: requested }]
      return currentItems.map((item) => (
        item.product._id === product._id
          ? { product, quantity: item.quantity + requested }
          : item
      ))
    })
  }, [items])

  const updateQuantity = useCallback((productId, quantity) => {
    const requested = Number(quantity)
    const item = items.find((entry) => entry.product._id === productId)
    if (!item || !Number.isInteger(requested) || requested < 1 || requested > item.product.stock) {
      throw new Error('Enter a whole-number quantity within the available stock.')
    }
    setItems((currentItems) => currentItems.map((entry) => (
      entry.product._id === productId ? { ...entry, quantity: requested } : entry
    )))
  }, [items])

  const removeFromCart = useCallback((productId) => {
    setItems((currentItems) => currentItems.filter((item) => item.product._id !== productId))
  }, [])

  const refreshProducts = useCallback((products) => {
    const productsById = new Map(products.map((product) => [product._id, product]))
    setItems((currentItems) => currentItems.map((item) => ({
      ...item,
      product: productsById.get(item.product._id) || item.product,
    })))
  }, [])

  const clearCart = useCallback(() => {
    setItems([])
  }, [])

  const itemCount = items.reduce((total, item) => total + item.quantity, 0)
  const value = useMemo(() => ({
    items,
    itemCount,
    addToCart,
    updateQuantity,
    removeFromCart,
    refreshProducts,
    clearCart,
  }), [items, itemCount, addToCart, updateQuantity, removeFromCart, refreshProducts, clearCart])

  return (
    <CartContext.Provider value={value}>
      {children}
    </CartContext.Provider>
  )
}
