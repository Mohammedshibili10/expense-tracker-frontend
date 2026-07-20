import * as Lucide from 'lucide-react'

export default function Icon({ name, ...props }) {
  const Cmp = (name && Lucide[name]) || Lucide.Circle
  return <Cmp {...props} />
}
