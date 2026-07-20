import { cn } from '@/lib/cn'

interface WeightSliderProps {
  value: number  // 0–1
  onChange: (value: number) => void
  className?: string
}

/**
 * Range slider for briefing weight (0–100%).
 */
export function WeightSlider({ value, onChange, className }: WeightSliderProps) {
  const percent = Math.round(value * 100)

  return (
    <div className={cn('flex items-center gap-3', className)}>
      <span className="text-caption text-foreground-muted w-6">Low</span>
      <input
        type="range"
        min={0}
        max={100}
        value={percent}
        onChange={(e) => onChange(parseInt(e.target.value) / 100)}
        className="flex-1 h-1.5 rounded-full appearance-none bg-surface-sunken cursor-pointer
          [&::-webkit-slider-thumb]:appearance-none
          [&::-webkit-slider-thumb]:w-4
          [&::-webkit-slider-thumb]:h-4
          [&::-webkit-slider-thumb]:rounded-full
          [&::-webkit-slider-thumb]:bg-accent
          [&::-webkit-slider-thumb]:shadow-elevation-1
          [&::-webkit-slider-thumb]:cursor-pointer
          [&::-webkit-slider-thumb]:transition-transform
          [&::-webkit-slider-thumb]:hover:scale-110"
      />
      <span className="text-caption text-foreground-muted w-6">High</span>
      <span className="text-body-sm font-medium text-foreground w-10 text-right">{percent}%</span>
    </div>
  )
}
