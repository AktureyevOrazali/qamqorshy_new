import Image from 'next/image'

type BrandProps = {
  compact?: boolean
}

export default function Brand({ compact = false }: BrandProps) {
  const logoClassName = compact
    ? 'h-9 w-9 rounded-xl shadow-md shadow-[#8d6241]/15'
    : 'h-10 w-10 rounded-2xl shadow-lg shadow-[#8d6241]/15 md:h-12 md:w-12'

  const textClassName = compact
    ? 'font-serif text-lg font-semibold text-[#2d3147]'
    : 'font-serif text-xl font-semibold tracking-tight text-[#2d3147] transition-colors duration-300 group-hover:text-[#d0a144] md:text-2xl'

  return (
    <>
      <div className={`overflow-hidden bg-[#f6efe5] p-0.5 transition-transform duration-300 group-hover:scale-110 ${logoClassName}`}>
        <Image
          src="/qamqorhy-logo.png"
          alt="Qamqorshy logo"
          width={48}
          height={48}
          priority={!compact}
          className="h-full w-full object-contain"
        />
      </div>
      <span className={textClassName}>Qamqorshy</span>
    </>
  )
}
