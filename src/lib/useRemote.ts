import { useCallback, useEffect, useRef, useState } from 'react'
import { ApiError } from './api'

type RemoteState<T> =
  | { status: 'loading'; data: null; error: null }
  | { status: 'ready'; data: T; error: null }
  | { status: 'error'; data: null; error: ApiError }

/**
 * Small loader with three states and a retry. `key` identifies the request:
 * when it changes the data loads again.
 */
export function useRemote<T>(key: string, loader: () => Promise<T>) {
  const [state, setState] = useState<RemoteState<T>>({ status: 'loading', data: null, error: null })
  const [nonce, setNonce] = useState(0)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    let alive = true
    setState({ status: 'loading', data: null, error: null })

    loaderRef.current().then(
      (data) => {
        if (alive) setState({ status: 'ready', data, error: null })
      },
      (error: unknown) => {
        if (!alive) return
        setState({
          status: 'error',
          data: null,
          error: error instanceof ApiError ? error : new ApiError(0, 'network'),
        })
      },
    )

    return () => {
      alive = false
    }
  }, [key, nonce])

  const reload = useCallback(() => setNonce((value) => value + 1), [])

  return { ...state, reload }
}
