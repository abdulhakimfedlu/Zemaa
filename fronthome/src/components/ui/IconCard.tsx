import { Icon, type IconName } from './Icon'

export function IconCard({ icon, title, text }: { icon: IconName; title: string; text: string }) {
  return (
    <li className="glass-card p-6">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-white/10">
        <Icon name={icon} className="h-5 w-5" />
      </span>
      <h3 className="mt-5 text-lg font-medium tracking-tight">{title}</h3>
      <p className="mt-2 leading-6 text-white/65">{text}</p>
    </li>
  )
}
