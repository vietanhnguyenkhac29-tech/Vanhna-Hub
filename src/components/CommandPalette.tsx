import { useEffect, useMemo, useRef, useState } from 'react';
import {
  getAllSearchableEntries,
  getAppById,
  normalizeVietnamese,
  SearchableEntry,
  searchEntries
} from '../config/apps.registry';
import { AppAvatar, Icon } from './Icons';

export interface PaletteAction {
  id: string;
  label: string;
  description: string;
  keywords: string[];
  icon: string;
  shortcut?: string;
  run: () => void;
}

type PaletteItem =
  | { kind: 'entry'; id: string; entry: SearchableEntry }
  | { kind: 'action'; id: string; action: PaletteAction };

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelect: (entry: SearchableEntry) => void;
  actions: PaletteAction[];
  pinnedKeys: string[];
  onTogglePin: (key: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelect,
  actions,
  pinnedKeys,
  onTogglePin
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const itemRefs = useRef<Array<HTMLDivElement | null>>([]);

  const allEntries = useMemo(() => getAllSearchableEntries(), []);

  const items = useMemo<PaletteItem[]>(() => {
    const matchedEntries = searchEntries(query, allEntries);
    const q = normalizeVietnamese(query);
    const matchedActions = !q
      ? actions.slice(0, 6)
      : actions.filter((a) => {
          const hay = normalizeVietnamese([a.label, a.description, ...a.keywords].join(' '));
          return q.split(' ').every((t) => hay.includes(t));
        });

    const list: PaletteItem[] = [];
    for (const action of matchedActions) {
      list.push({ kind: 'action', id: `act:${action.id}`, action });
    }
    for (const entry of matchedEntries) {
      list.push({ kind: 'entry', id: entry.key, entry });
    }
    return list;
  }, [query, allEntries, actions]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActiveIndex(0);
      window.setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  useEffect(() => {
    setActiveIndex(0);
  }, [query]);

  useEffect(() => {
    if (!open) return;
    const node = itemRefs.current[activeIndex];
    if (node) node.scrollIntoView({ block: 'nearest' });
  }, [activeIndex, open]);

  if (!open) return null;

  const activeItem = items[activeIndex];

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length === 0 ? 0 : (prev + 1) % items.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (items.length === 0 ? 0 : (prev - 1 + items.length) % items.length));
    } else if (e.key === 'Enter' && activeItem) {
      e.preventDefault();
      if (activeItem.kind === 'action') {
        activeItem.action.run();
      } else {
        onSelect(activeItem.entry);
      }
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  let shownActionHeader = false;
  let shownEntryHeader = false;

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm và lệnh nhanh Vanhna Hub"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cmd-modal" onKeyDown={handleKeyDown}>
        <div className="cmd-input-row">
          <Icon name="search" size={20} className="muted" />
          <input
            ref={inputRef}
            type="text"
            className="cmd-input"
            role="combobox"
            aria-expanded="true"
            aria-controls="vanhna-cmd-listbox"
            aria-activedescendant={activeItem ? `cmd-opt-${activeItem.id}` : undefined}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm ứng dụng, công cụ hoặc lệnh nhanh (vd: vietqr, hoi tho, toi, chia doi...)"
            aria-label="Nhập từ khóa tìm kiếm hoặc lệnh"
          />
          <span className="kbd">Esc</span>
        </div>

        <div id="vanhna-cmd-listbox" className="cmd-list" role="listbox" aria-label="Kết quả tìm kiếm">
          {items.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Không tìm thấy kết quả phù hợp cho “{query}”.
            </div>
          ) : (
            items.map((item, idx) => {
              const showActionGroup = item.kind === 'action' && !shownActionHeader;
              if (showActionGroup) shownActionHeader = true;
              const showEntryGroup = item.kind === 'entry' && !shownEntryHeader;
              if (showEntryGroup) shownEntryHeader = true;

              if (item.kind === 'action') {
                return (
                  <div key={item.id}>
                    {showActionGroup && <div className="cmd-group-label">Lệnh nhanh</div>}
                    <div
                      ref={(el) => {
                        itemRefs.current[idx] = el;
                      }}
                      id={`cmd-opt-${item.id}`}
                      role="option"
                      aria-selected={idx === activeIndex}
                      className={`cmd-item ${idx === activeIndex ? 'selected' : ''}`}
                      onMouseEnter={() => setActiveIndex(idx)}
                    >
                      <button
                        type="button"
                        className="cmd-item-left"
                        style={{ flex: 1, textAlign: 'left' }}
                        onClick={() => {
                          item.action.run();
                          onClose();
                        }}
                      >
                        <span
                          className="nav-icon-pill"
                          style={{
                            width: 36,
                            height: 36,
                            background: 'var(--accent-primary-soft)',
                            color: 'var(--accent-primary)'
                          }}
                        >
                          <Icon name={item.action.icon} size={18} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <div className="cmd-item-title">{item.action.label}</div>
                          <div className="cmd-item-desc">{item.action.description}</div>
                        </div>
                      </button>
                      {item.action.shortcut && <span className="kbd">{item.action.shortcut}</span>}
                    </div>
                  </div>
                );
              }

              const { entry } = item;
              const isPinned = pinnedKeys.includes(entry.key);
              return (
                <div key={item.id}>
                  {showEntryGroup && <div className="cmd-group-label">Ứng dụng & Công cụ</div>}
                  <div
                    ref={(el) => {
                      itemRefs.current[idx] = el;
                    }}
                    id={`cmd-opt-${item.id}`}
                    role="option"
                    aria-selected={idx === activeIndex}
                    className={`cmd-item ${idx === activeIndex ? 'selected' : ''}`}
                    onMouseEnter={() => setActiveIndex(idx)}
                  >
                    <button
                      type="button"
                      className="cmd-item-left"
                      style={{ flex: 1, textAlign: 'left' }}
                      onClick={() => {
                        onSelect(entry);
                        onClose();
                      }}
                    >
                      <span
                        className="nav-icon-pill"
                        style={{
                          width: 36,
                          height: 36,
                          background: entry.softBgVar,
                          color: entry.accentVar,
                          overflow: 'hidden',
                          padding: 0
                        }}
                      >
                        {entry.isAppRoot ? (
                          <AppAvatar
                            src={getAppById(entry.appId)?.avatarUrl}
                            alt=""
                            fallbackIcon={entry.icon}
                            size={36}
                            iconSize={18}
                          />
                        ) : (
                          <Icon name={entry.icon} size={18} />
                        )}
                      </span>
                      <div style={{ minWidth: 0 }}>
                        <div className="cmd-item-title">{entry.title}</div>
                        <div className="cmd-item-desc">{entry.description}</div>
                      </div>
                    </button>

                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                      <span className="badge badge-soft hide-xs">{entry.category}</span>
                      {!entry.isAppRoot && (
                        <button
                          type="button"
                          className="icon-btn"
                          style={{
                            width: 32,
                            height: 32,
                            color: isPinned ? 'var(--accent-amber)' : 'var(--text-muted)'
                          }}
                          title={isPinned ? 'Bỏ ghim khỏi Trang chủ' : 'Ghim lên Trang chủ'}
                          aria-label={isPinned ? `Bỏ ghim ${entry.title}` : `Ghim ${entry.title}`}
                          onClick={() => onTogglePin(entry.key)}
                        >
                          <Icon name={isPinned ? 'starFilled' : 'star'} size={16} />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}
