import { Badge, type BadgeProps } from '@/components/ui/Badge'

const STATUS_VARIANT: Record<string, BadgeProps['variant']> = {
  passed: 'success',
  completed: 'success',
  published: 'success',
  active: 'success',
  pending: 'warning',
  in_progress: 'warning',
  draft: 'outline',
  archived: 'outline',
  submitted: 'info',
  graded: 'success',
  error: 'error',
  default: 'outline',
}

export interface StatusBadgeProps {
  status: string
  className?: string
}

export function StatusBadge({ status, className }: StatusBadgeProps) {
  const variant = STATUS_VARIANT[status] ?? STATUS_VARIANT.default
  const label =
    status.charAt(0).toUpperCase() + status.slice(1).replace(/_/g, ' ')

  return (
    <Badge variant={variant} className={className}>
      {label}
    </Badge>
  )
}
