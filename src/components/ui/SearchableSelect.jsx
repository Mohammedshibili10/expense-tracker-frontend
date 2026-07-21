import { useEffect, useMemo, useRef, useState } from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import Icon from './Icon.jsx'

export default function SearchableSelect({
  value,
  onChange,
  options,
  placeholder = 'Search…',
  emptyMessage = 'No matches',
  disabled = false,
  clearable = true,
}) {
  const [isOpen, setIsOpen] = useState(false)
  const [query, setQuery] = useState('')
  const [highlightedIndex, setHighlightedIndex] = useState(0)

  const containerRef = useRef(null)
  const inputRef = useRef(null)
  const listRef = useRef(null)

  const selected = options.find((option) => option.value === value) || null

  const matches = useMemo(() => {
    const needle = query.trim().toLowerCase()
    if (!needle) return options
    return options.filter((option) => option.label.toLowerCase().includes(needle))
  }, [options, query])

  useEffect(() => {
    if (!isOpen) return
    const onPointerDown = (event) => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false)
        setQuery('')
      }
    }
    document.addEventListener('mousedown', onPointerDown)
    return () => document.removeEventListener('mousedown', onPointerDown)
  }, [isOpen])

  useEffect(() => {
    if (!isOpen) return
    listRef.current?.children[highlightedIndex]?.scrollIntoView({ block: 'nearest' })
  }, [highlightedIndex, isOpen])

  const open = () => {
    if (disabled) return
    setIsOpen(true)
    setHighlightedIndex(Math.max(0, matches.findIndex((option) => option.value === value)))
  }

  const select = (option) => {
    onChange(option.value)
    setQuery('')
    setIsOpen(false)
    inputRef.current?.blur()
  }

  const clear = () => {
    onChange('')
    setQuery('')
    inputRef.current?.focus()
  }

  const onKeyDown = (event) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!isOpen) return open()
      const step = event.key === 'ArrowDown' ? 1 : -1
      setHighlightedIndex((current) => {
        if (matches.length === 0) return 0
        return (current + step + matches.length) % matches.length
      })
    } else if (event.key === 'Enter') {
      if (!isOpen) return
      event.preventDefault()
      const option = matches[highlightedIndex]
      if (option) select(option)
    } else if (event.key === 'Escape') {
      setIsOpen(false)
      setQuery('')
    }
  }

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <input
          ref={inputRef}
          type="text"
          role="combobox"
          aria-expanded={isOpen}
          aria-autocomplete="list"
          disabled={disabled}
          value={isOpen ? query : selected?.label || ''}
          placeholder={selected ? selected.label : placeholder}
          onFocus={open}
          onClick={open}
          onChange={(event) => {
            setQuery(event.target.value)
            setHighlightedIndex(0)
            if (!isOpen) setIsOpen(true)
          }}
          onKeyDown={onKeyDown}
          className="glass-input w-full rounded-2xl px-4 py-3 pr-16 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-60"
        />

        <div className="absolute right-3 top-1/2 flex -translate-y-1/2 items-center gap-1">
          {clearable && selected && !disabled && (
            <button
              type="button"
              onClick={clear}
              aria-label="Clear selection"
              className="rounded-md p-1 text-muted transition hover:text-[var(--text)]"
            >
              <X size={14} />
            </button>
          )}
          <ChevronDown size={16} className={`text-muted transition ${isOpen ? 'rotate-180' : ''}`} />
        </div>
      </div>

      {isOpen && (
        <ul
          ref={listRef}
          role="listbox"
          className="absolute z-50 mt-1 max-h-56 w-full overflow-y-auto rounded-2xl border border-[var(--border)] bg-[var(--card)] p-1 shadow-lift"
        >
          {matches.map((option, index) => (
            <li key={option.value}>
              <button
                type="button"
                role="option"
                aria-selected={option.value === value}
                onMouseEnter={() => setHighlightedIndex(index)}
                onClick={() => select(option)}
                className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm font-medium transition ${
                  index === highlightedIndex ? 'bg-[var(--inset)] text-[var(--text)]' : 'text-muted'
                }`}
              >
                {option.icon && <Icon name={option.icon} size={16} className="shrink-0" />}
                <span className="flex-1 truncate">{option.label}</span>
                {option.value === value && <Check size={15} className="shrink-0" />}
              </button>
            </li>
          ))}

          {matches.length === 0 && (
            <li className="px-3 py-3 text-center text-sm text-muted">{emptyMessage}</li>
          )}
        </ul>
      )}
    </div>
  )
}
