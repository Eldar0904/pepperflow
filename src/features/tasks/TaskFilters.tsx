import { Search, SlidersHorizontal } from 'lucide-react'
import { Input, Button } from '@/components/ui'
import { useTaskStore, type TaskFilter, type TaskSort } from './use-tasks'

const filterOptions: { value: TaskFilter; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'active', label: 'Active' },
  { value: 'completed', label: 'Done' },
  { value: 'archived', label: 'Archived' },
  { value: 'high-priority', label: 'High Priority' },
  { value: 'due-this-week', label: 'Due This Week' },
  { value: 'recurring', label: 'Recurring' },
]

const sortOptions: { value: TaskSort; label: string }[] = [
  { value: 'due-date', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'created', label: 'Newest' },
  { value: 'title', label: 'A–Z' },
]

export function TaskFilters() {
  const { filter, sort, searchQuery, setFilter, setSort, setSearch } = useTaskStore()

  return (
    <div className="flex flex-col gap-3 px-5 py-3 border-b border-border">
      {/* Search */}
      <div className="relative">
        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-foreground-muted" />
        <Input
          placeholder="Search tasks..."
          value={searchQuery}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-8 h-8"
        />
      </div>

      {/* Filter pills */}
      <div className="flex items-center gap-1.5 flex-wrap">
        {filterOptions.map((opt) => (
          <button
            key={opt.value}
            onClick={() => setFilter(opt.value)}
            className={`px-2.5 py-1 rounded-full text-caption transition-colors ${
              filter === opt.value
                ? 'bg-accent text-accent-foreground'
                : 'bg-surface-sunken text-foreground-muted hover:text-foreground'
            }`}
          >
            {opt.label}
          </button>
        ))}

        {/* Sort dropdown */}
        <div className="ml-auto">
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value as TaskSort)}
            className="text-caption bg-surface-sunken border border-border rounded px-2 py-1 text-foreground-muted"
          >
            {sortOptions.map((opt) => (
              <option key={opt.value} value={opt.value}>
                Sort: {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  )
}
