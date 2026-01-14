/**
 * Utilidades de formateo
 */

import { CURRENCY } from '../constants'

/**
 * Formatea un número como moneda argentina
 */
export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat(CURRENCY.locale, {
    style: 'currency',
    currency: CURRENCY.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)
}

/**
 * Formatea una fecha en formato legible
 */
export function formatDate(dateString: string): string {
  const date = new Date(dateString + 'T00:00:00')
  return new Intl.DateTimeFormat('es-AR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(date)
}

/**
 * Genera un ID único
 */
export function generateId(): string {
  return crypto.randomUUID()
}

/**
 * Formatea número de recibo con ceros a la izquierda
 */
export function formatReciboNumber(num: number, digits: number = 6): string {
  return String(num).padStart(digits, '0')
}
