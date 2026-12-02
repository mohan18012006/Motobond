import { Link } from 'react-router-dom'

const variants = {
  primary: 'bg-[#003B70] text-white hover:bg-[#1261A0]',
  secondary: 'border border-white text-white hover:bg-white hover:text-[#003B70]',
  outline: 'border border-[#003B70] text-[#003B70] hover:bg-[#003B70] hover:text-white',
  ghost: 'text-[#003B70] hover:bg-[#EAF3FA]',
}

export default function Button({ children, to, href, variant = 'primary', className = '', ...props }) {
  const classes = `inline-flex min-h-11 items-center justify-center gap-2 rounded-sm px-5 text-sm font-bold transition-colors ${variants[variant]} ${className}`

  if (to) return <Link to={to} className={classes} {...props}>{children}</Link>
  if (href) return <a href={href} className={classes} {...props}>{children}</a>
  return <button className={classes} {...props}>{children}</button>
}
