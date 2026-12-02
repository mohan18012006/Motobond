import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { getApiErrorMessage, registerEmployee } from '../../services/api.js'

const initialForm = {
  name: '',
  employeeId: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
}

export default function EmployeeRegisterPage() {
  const [form, setForm] = useState(initialForm)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const navigate = useNavigate()

  async function submitRegistration(event) {
    event.preventDefault()
    setError('')

    if (!form.name.trim() || !form.employeeId.trim() || !form.email.trim()) {
      setError('Complete all required fields.')
      return
    }
    if (!/^[+]?[\d\s()-]{7,20}$/.test(form.phone.trim())) {
      setError('Enter a valid phone number.')
      return
    }
    if (form.password.length < 8 || form.password.length > 72) {
      setError('Password must be between 8 and 72 characters.')
      return
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    setSubmitting(true)
    try {
      await registerEmployee({
        name: form.name.trim(),
        employeeId: form.employeeId.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      })
      navigate('/employee/login', {
        replace: true,
        state: { registrationSuccess: 'Employee account created. You can now sign in.' },
      })
    } catch (requestError) {
      setError(getApiErrorMessage(requestError))
    } finally {
      setSubmitting(false)
    }
  }

  function updateField(event) {
    setForm({ ...form, [event.target.name]: event.target.value })
  }

  return (
    <main className="grid min-h-screen place-items-center bg-[#F4F6F8] px-5 py-10">
      <section className="w-full max-w-xl rounded-lg border border-[#DDE6EE] bg-white p-6 shadow-sm sm:p-8">
        <Link to="/employee/login" className="text-sm font-bold text-[#1261A0] hover:underline">← Employee login</Link>
        <p className="mt-7 text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Motobond Industries</p>
        <h1 className="mt-2 text-3xl font-semibold text-[#101C2C]">Employee registration</h1>
        <p className="mt-2 text-sm leading-6 text-[#5B6878]">Create an employee account to access the management portal.</p>

        {error && <p role="alert" className="mt-5 rounded-md bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}

        <form onSubmit={submitRegistration} className="mt-6 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-semibold text-[#263445] sm:col-span-2">
            Employee Name
            <input required name="name" autoComplete="name" value={form.name} onChange={updateField} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-[#263445]">
            Employee ID
            <input required name="employeeId" value={form.employeeId} onChange={updateField} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-[#263445]">
            Phone Number
            <input required name="phone" type="tel" autoComplete="tel" value={form.phone} onChange={updateField} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
            <span className="text-xs font-normal text-[#5B6878]">The existing registration API does not store phone numbers yet.</span>
          </label>
          <label className="grid gap-1 text-sm font-semibold text-[#263445] sm:col-span-2">
            Email
            <input required name="email" type="email" autoComplete="email" value={form.email} onChange={updateField} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-[#263445]">
            Password
            <input required name="password" type="password" minLength="8" maxLength="72" autoComplete="new-password" value={form.password} onChange={updateField} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
          </label>
          <label className="grid gap-1 text-sm font-semibold text-[#263445]">
            Confirm Password
            <input required name="confirmPassword" type="password" minLength="8" maxLength="72" autoComplete="new-password" value={form.confirmPassword} onChange={updateField} className="min-h-11 rounded-md border border-[#DDE6EE] px-3" />
          </label>
          <button
            disabled={submitting}
            className="mt-2 min-h-12 rounded-md bg-[#003B70] px-5 font-bold text-white transition-colors hover:bg-[#1261A0] disabled:cursor-not-allowed disabled:opacity-60 sm:col-span-2"
          >
            {submitting ? 'Registering…' : 'Register'}
          </button>
        </form>
      </section>
    </main>
  )
}
