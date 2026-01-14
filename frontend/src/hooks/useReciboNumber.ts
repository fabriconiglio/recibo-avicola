/**
 * Custom hook para manejar el número de recibo
 */

import { useState, useCallback, useEffect } from 'react'
import { getNextReciboNumber } from '../services/api'

interface UseReciboNumberReturn {
  numero: number | null
  isLoading: boolean
  error: string | null
  fetchNextNumber: () => Promise<void>
}

export function useReciboNumber(): UseReciboNumberReturn {
  const [numero, setNumero] = useState<number | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  const fetchNextNumber = useCallback(async () => {
    setIsLoading(true)
    setError(null)

    try {
      const nextNumber = await getNextReciboNumber()
      setNumero(nextNumber)
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Error desconocido'
      setError(message)
      console.error('Error obteniendo número de recibo:', err)
    } finally {
      setIsLoading(false)
    }
  }, [])

  // Obtener el número inicial al montar
  useEffect(() => {
    fetchNextNumber()
  }, [fetchNextNumber])

  return {
    numero,
    isLoading,
    error,
    fetchNextNumber,
  }
}
