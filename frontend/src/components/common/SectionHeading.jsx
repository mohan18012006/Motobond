export default function SectionHeading({ eyebrow, title, description, align = 'left', light = false, level = 'h2' }) {
  const Heading = level

  return (
    <div className={align === 'center' ? 'mx-auto max-w-3xl text-center' : 'max-w-3xl'}>
      {eyebrow && (
        <p className={`mb-3 text-xs font-extrabold uppercase tracking-[0.18em] ${light ? 'text-[#87C3E8]' : 'text-[#1261A0]'}`}>
          {eyebrow}
        </p>
      )}
      <Heading className={`text-3xl font-semibold leading-tight md:text-4xl ${light ? 'text-white' : 'text-[#101C2C]'}`}>
        {title}
      </Heading>
      {description && (
        <p className={`mt-5 leading-7 ${light ? 'text-[#DDE7F0]' : 'text-[#5B6878]'}`}>{description}</p>
      )}
    </div>
  )
}
