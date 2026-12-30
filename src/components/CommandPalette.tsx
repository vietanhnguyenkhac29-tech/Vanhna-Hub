import { useEffect, useMemo, useRef, useState } from 'react';
import { getAllSearchableEntries, getAppById, searchEntries, SearchableEntry } from '../config/apps.registry';
import { AppAvatar, Icon } from './Icons';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  onSelect: (entry: SearchableEntry) => void;
  pinnedKeys: string[];
  onTogglePin: (key: string) => void;
}

export function CommandPalette({
  open,
  onClose,
  onSelect,
  pinnedKeys,
  onTogglePin
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const allEntries = useMemo(() => getAllSearchableEntries(), []);
  const results = useMemo(() => searchEntries(query, allEntries), [query, allEntries]);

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

  if (!open) return null;

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length === 0 ? 0 : (prev + 1) % results.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => (results.length === 0 ? 0 : (prev - 1 + results.length) % results.length));
    } else if (e.key === 'Enter' && results[activeIndex]) {
      e.preventDefault();
      onSelect(results[activeIndex]);
      onClose();
    } else if (e.key === 'Escape') {
      e.preventDefault();
      onClose();
    }
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Tìm kiếm toàn cục Vanhna Hub"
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
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm ứng dụng hoặc công cụ (vd: vietqr, cccd, phat am, aac...)"
            aria-label="Nhập từ khóa tìm kiếm"
          />
          <span className="kbd">Esc</span>
        </div>

        <div className="cmd-list" role="list">
          {results.length === 0 ? (
            <div style={{ padding: '32px 16px', textAlign: 'center', color: 'var(--text-muted)' }}>
              Không tìm thấy kết quả phù hợp cho “{query}”.
            </div>
          ) : (
            results.map((entry, idx) => {
              const isPinned = pinnedKeys.includes(entry.key);
              return (
                <div
                  key={entry.key}
                  className={`cmd-item ${idx === activeIndex ? 'selected' : ''}`}
                  role="listitem"
                  data-active={idx === activeIndex ? 'true' : 'false'}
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
                    <span className="badge badge-soft">{entry.category}</span>
                    {!entry.isAppRoot && (
                      <button
                        type="button"
                        className="icon-btn"
                        style={{ width: 32, height: 32, color: isPinned ? 'var(--accent-amber)' : 'var(--text-muted)' }}
                        title={isPinned ? 'Bỏ ghim' : 'Ghim lên Trang chủ'}
                        aria-label={isPinned ? `Bỏ ghim ${entry.title}` : `Ghim ${entry.title}`}
                        onClick={() => onTogglePin(entry.key)}
                      >
                        <Icon name={isPinned ? 'starFilled' : 'star'} size={16} />
                      </button>
                    )}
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
