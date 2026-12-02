import { useEmployeeAuth } from '../../context/useEmployeeAuth.js'

export default function EmployeeProfilePage() {
  const { employee } = useEmployeeAuth()

  return (
    <section className="max-w-3xl rounded-lg border border-[#DDE6EE] bg-white p-5 shadow-sm md:p-7">
      <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-[#1261A0]">Employee profile</p>
      <h2 className="mt-2 text-2xl font-bold text-[#101C2C]">{employee.name}</h2>
      <dl className="mt-6 grid gap-4 text-sm sm:grid-cols-2">
        <div><dt className="text-[#5B6878]">Employee ID</dt><dd className="mt-1 font-semibold">{employee.employeeId}</dd></div>
        <div><dt className="text-[#5B6878]">Email</dt><dd className="mt-1 font-semibold">{employee.email}</dd></div>
        <div><dt className="text-[#5B6878]">Role</dt><dd className="mt-1 font-semibold capitalize">{employee.role}</dd></div>
        <div><dt className="text-[#5B6878]">Joined</dt><dd className="mt-1 font-semibold">{new Date(employee.createdAt).toLocaleDateString()}</dd></div>
      </dl>
    </section>
  )
}
