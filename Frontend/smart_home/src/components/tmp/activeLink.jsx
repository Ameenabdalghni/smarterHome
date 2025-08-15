import Link from 'next/link';
import { useRouter } from 'next/router'

function ActiveLink({ children, href }) {
  const router = useRouter()

  return (
    <Link href={href} className={`nav-link ${router.asPath === href ? 'activeNav' : ''}`} >
      {children}
    </Link>
  )
}

export default ActiveLink