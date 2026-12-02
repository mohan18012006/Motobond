import { useCallback, useEffect, useMemo, useState } from 'react'
import { EmployeeAuthContext } from './EmployeeAuthContext.js'
import { getApiErrorMessage, getEmployeeProfile, loginEmployee } from '../services/api.js'

const TOKEN_KEY = 'motobondEmployeeToken'

export function EmployeeAuthProvider({ children }) {
  const [employee, setEmployee] = useState(null)
  const [loading, setLoading] = useState(() => Boolean(sessionStorage.getItem(TOKEN_KEY)))
  const [sessionError, setSessionError] = useState('')

  useEffect(() => {
    function handleUnauthorized() {
      sessionStorage.removeItem(TOKEN_KEY)
      setEmployee(null)
      setSessionError('Your employee session expired. Please log in again.')
    }

    window.addEventListener('motobond:employee-unauthorized', handleUnauthorized)
    return () => window.removeEventListener('motobond:employee-unauthorized', handleUnauthorized)
  }, [])

  useEffect(() => {
    const token = sessionStorage.getItem(TOKEN_KEY)
    if (!token) return

    getEmployeeProfile()
      .then(setEmployee)
      .catch((error) => {
        if (error.response?.status === 401) {
          sessionStorage.removeItem(TOKEN_KEY)
        } else {
          setSessionError(`Could not verify the saved employee session: ${getApiErrorMessage(error)}`)
        }
      })
      .finally(() => setLoading(false))
  }, [])

  const login = useCallback(async (credentials) => {
    const result = await loginEmployee(credentials)
    sessionStorage.setItem(TOKEN_KEY, result.token)
    setEmployee(result.employee)
    setSessionError('')
    return result.employee
  }, [])

  const logout = useCallback(() => {
    sessionStorage.removeItem(TOKEN_KEY)
    setEmployee(null)
    setSessionError('')
  }, [])

  const value = useMemo(() => ({
    employee,
    loading,
    sessionError,
    login,
    logout,
  }), [employee, loading, sessionError, login, logout])

  return (
    <EmployeeAuthContext.Provider value={value}>
      {children}
    </EmployeeAuthContext.Provider>
  )
}
