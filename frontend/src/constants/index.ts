/**
 * Constantes de la aplicación
 */

// Información de contacto de la empresa
export const BUSINESS_INFO = {
  name: 'AVÍCOLA RÍO PRIMERO',
  tagline: 'VENTA Y DISTRIBUCIÓN',
  phone: '351-2418900',
  contactName: 'Facundo',
  instagram: '@avicola_rio_primero',
  email: 'avicolariioprimero@gmail.com',
} as const

// Configuración del API
export const API_CONFIG = {
  // Se configurará con la URL real del API Gateway
  baseUrl: import.meta.env.VITE_API_URL || 'http://localhost:3001',
  endpoints: {
    nextNumber: '/recibo/next-number',
    saveRecibo: '/recibo/save',
  },
} as const

// Validaciones
export const VALIDATION = {
  maxItems: 20,
  maxDescriptionLength: 100,
  maxObservacionesLength: 500,
  maxCantidad: 9999,
  maxPrecio: 9999999,
} as const

// Formato de moneda
export const CURRENCY = {
  locale: 'es-AR',
  currency: 'ARS',
  symbol: '$',
} as const
