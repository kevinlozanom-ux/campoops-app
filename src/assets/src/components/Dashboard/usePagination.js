import { useState, useCallback } from 'react'

const PAGE_SIZE = 20

export const usePagination = () => {
  const [items, setItems] = useState([])
  const [page, setPage] = useState(0)
  const [hasMore, setHasMore] = useState(true)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchPage = useCallback(async (baseQuery, nextPage = 0) => {
    try {
      setLoading(true)
      const from = nextPage * PAGE_SIZE
      const to = from + PAGE_SIZE - 1

      // Aplicamos el rango sobre el query construido en el componente
      const { data, error } = await baseQuery.range(from, to)

      if (error) throw error

      setItems(prev => {
        if (nextPage === 0) return data || []
        const existingIds = new Set(prev.map(item => item.id))
        const newItems = (data || []).filter(item => !existingIds.has(item.id))
        return [...prev, ...newItems]
      })
      setHasMore(data?.length === PAGE_SIZE)
      setPage(nextPage)
      setError(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  const loadMore = useCallback((baseQuery) => {
    if (loading || !hasMore) return
    fetchPage(baseQuery, page + 1)
  }, [fetchPage, page, loading, hasMore])

  const reset = useCallback(() => {
    setItems([])
    setPage(0)
    setHasMore(true)
    setError(null)
  }, [])

  return { items, setItems, hasMore, loading, error, fetchPage, loadMore, reset }
}