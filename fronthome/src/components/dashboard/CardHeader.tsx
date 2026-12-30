import { Icon } from '../ui/Icon'

export function CardHeader({ title }: { title: string }) {
  return (
    <div className="flex items-center justify-between text-[13px] font-medium">
      {title}
      <Icon name="more" />
    </div>
  )
}
