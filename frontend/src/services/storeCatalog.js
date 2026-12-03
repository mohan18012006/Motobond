import { demoProducts } from '../data/demoProducts.js'
import { isStoreProduct } from '../data/productCategories.js'
import { getApiErrorMessage, getProduct, getProducts } from './api.js'

const demoOrderNotice = 'Sample prices and stock are for preview only. Live availability and order placement require the backend.'
export const demoCatalogLoadingNotice = 'Checking live inventory. Sample products are shown while the catalogue loads.'

export async function getStoreCatalog() {
  try {
    const response = await getProducts()
    if (!Array.isArray(response)) {
      throw new Error('The live product catalogue returned an invalid response.')
    }

    const products = response.filter(isStoreProduct)
    if (products.length > 0) {
      return { products, isDemo: false, notice: '' }
    }

    return {
      products: demoProducts,
      isDemo: true,
      notice: `No live store products are available yet. Showing sample products. ${demoOrderNotice}`,
    }
  } catch (error) {
    return {
      products: demoProducts,
      isDemo: true,
      notice: `The live catalogue could not be loaded (${getApiErrorMessage(error)}). Showing sample products. ${demoOrderNotice}`,
    }
  }
}

export async function getStoreProduct(id) {
  const demoProduct = demoProducts.find((product) => product._id === id)
  if (demoProduct) {
    return { product: demoProduct, isDemo: true }
  }

  const product = await getProduct(id)
  return { product, isDemo: false }
}
