import { useEffect, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { getApiErrorMessage } from '../../services/api.js'
import { useEmployeeAuth } from '../../context/useEmployeeAuth.js'

export default function EmployeeLoginPage() {
  const { employee, loading, sessionError, login } = useEmployeeAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [credentials, setCredentials] = useState({ identifier: '', password: '', otherIdentifier: '' })
  const [needsOtherIdentifier, setNeedsOtherIdentifier] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  useEffect(() => {
    if (!loading && employee) navigate('/employee/dashboard', { replace: true })
  }, [employee, loading, navigate])

  async function submitLogin(event) {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const isEmail = credentials.identifier.includes('@')
      const loginCredentials = needsOtherIdentifier
        ? {
          employeeId: isEmail ? credentials.otherIdentifier : credentials.identifier,
          email: isEmail ? credentials.identifier : credentials.otherIdentifier,
          password: credentials.password,
        }
        : {
          ...(isEmail
            ? { email: credentials.identifier }
            : { employeeId: credentials.identifier }),
          password: credentials.password,
        }
      await login(loginCredentials)
      navigate('/employee/dashboard', { replace: true })
    } catch (requestError) {
      const apiMessage = getApiErrorMessage(requestError)
      if (requestError.response?.status === 400 && /employee ID, email, and password are required/i.test(apiMessage)) {
        setNeedsOtherIdentifier(true)
        setError('This login API needs both your employee ID and email. Enter the missing detail below to continue.')
      } else {
        setError(apiMessage)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#F4F6F8] px-5 py-10">
      <section className="w-full max-w-md rounded-lg border border-[#DDE6EE] bg-white p-6 shadow-sm sm:p-8">
        <Link to="/" className="text-sm font-bold text-[#1261A0] hover:underline">← Customer website</Link>
        <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Motobond Industries</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#101C2C]">Employee login</h1>
        <p className="mt-2 text-sm leading-6 text-[#5B6878]">Sign in to manage products, stock, and customer orders.</p>

        {location.state?.registrationSuccess && (
          <p role="status" className="mt-5 rounded-md bg-green-50 px-4 py-3 text-sm text-green-800">{location.state.registrationSuccess}</p>
        )}
        {(error || sessionError) && <p role="alert" className="mt-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error || sessionError}</p>}

        <form onSubmit={submitLogin} className="mt-6 grid gap-4">
          <label className="grid gap-1 text-sm font-semibold text-[#263445]">
            Employee ID or Email
            <input
              required
              autoComplete="username"
              value={credentials.identifier}
              onChange={(event) => setCredentials({ ...credentials, identifier: event.target.value })}
              className="min-h-11 rounded-md border border-[#DDE6EE] px-3"
            />
          </label>
          {needsOtherIdentifier && (
            <label className="grid gap-1 text-sm font-semibold text-[#263445]">
              {credentials.identifier.includes('@') ? 'Employee ID' : 'Email'}
              <input
                required
                type={credentials.identifier.includes('@') ? 'text' : 'email'}
                autoComplete={credentials.identifier.includes('@') ? 'username' : 'email'}
                value={credentials.otherIdentifier}
                onChange={(event) => setCredentials({ ...credentials, otherIdentifier: event.target.value })}
                className="min-h-11 rounded-md border border-[#DDE6EE] px-3"
              />
            </label>
          )}
          <label className="grid gap-1 text-sm font-semibold text-[#263445]">
            Password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={credentials.password}
              onChange={(event) => setCredentials({ ...credentials, password: event.target.value })}
              className="min-h-11 rounded-md border border-[#DDE6EE] px-3"
            />
          </label>
          <button
            disabled={submitting || loading}
            className="mt-2 min-h-12 rounded-md bg-[#003B70] px-5 font-bold text-white transition-colors hover:bg-[#1261A0] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in…' : 'Login'}
          </button>
        </form>
        <p className="mt-5 text-center text-sm text-[#5B6878]">
          Need an employee account? <Link to="/employee/register" className="font-bold text-[#1261A0] hover:underline">Register</Link>
        </p>
      </section>
    </main>
  )
}
