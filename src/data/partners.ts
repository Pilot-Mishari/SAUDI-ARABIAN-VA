import egyptAirLogo from '@/assets/VA-Pictures/EgyptAir.webp'
import vfdbLogo from '@/assets/VA-Pictures/FDB_COLOR.webp'
import oryxLogo from '@/assets/VA-Pictures/Oryx.webp'
import type { Partner } from '@/types/partners'

export const partners: Partner[] = [
  { name: 'vFDB', logo: vfdbLogo, width: 1800, height: 365, url: 'https://v-fdb.com/' },
  {
    name: 'EgyptAir Virtual',
    logo: egyptAirLogo,
    width: 200,
    height: 34,
    url: 'https://egyptair-va.com/',
  },
  {
    name: 'Oryx Virtual',
    logo: oryxLogo,
    width: 800,
    height: 376,
    url: 'https://oryxvirtual.com/#home',
  },
]
