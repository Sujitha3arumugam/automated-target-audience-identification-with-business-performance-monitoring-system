/**
 * useApi.js – Generic data-fetching hook
 * Handles loading, error, and data states consistently.
 */
import { useState, useEffect, useCallback } from 'react'

export function useApi(apiFn, params, deps = []) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetch = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const result = await apiFn(params)
      setData(result)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(params)])   // re-fetch when params change

  useEffect(() => {
    fetch()
  }, [fetch, ...deps])

  return { data, loading, error, refetch: fetch }
}
