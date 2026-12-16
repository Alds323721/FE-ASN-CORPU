import { useState, useRef, useEffect, useId } from 'react';
import { Search, ChevronDown, Check, X, Building2 } from 'lucide-react';

const SearchableCommunitySelect = ({
  komunitasList = [],
  value = '',
  onChange,
  placeholder = 'Pilih Komunitas...',
  required = false,
  disabled = false,
  error = '',
  theme = 'light',
  className = '',
}) => {
  const isDark = theme === 'dark';
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const containerRef = useRef(null);
  const triggerButtonRef = useRef(null);
  const searchInputRef = useRef(null);
  const dropdownId = useId();

  const items = Array.isArray(komunitasList) ? komunitasList : [];

  const selectedItem = items.find(
    (k) => String(k.komunitas_id) === String(value)
  );

  const filteredItems = items.filter((k) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const nama = (k.nama_komunitas || '').toLowerCase();
    const rumpun = (k.rumpun_jabatan || '').toLowerCase();
    return nama.includes(term) || rumpun.includes(term);
  });

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        event.preventDefault();
        event.stopPropagation();
        setIsOpen(false);
        triggerButtonRef.current?.focus();
      }
    };

    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setSearchTerm('');
      setTimeout(() => {
        if (searchInputRef.current) {
          searchInputRef.current.focus();
        }
      }, 50);
    }
  }, [isOpen]);

  const handleSelect = (item) => {
    if (onChange) {
      onChange(item.komunitas_id);
    }
    setIsOpen(false);
    setSearchTerm('');
  };

  const getRumpunLabel = (item) => {
    if (item.rumpun_jabatan === 'UMUM' || item.is_umum) {
      return 'Umum / Semua Rumpun';
    }
    if (item.rumpun_jabatan) {
      return `Rumpun ${item.rumpun_jabatan}`;
    }
    return null;
  };

  return (
    <div
      className={`relative ${className}`}
      ref={containerRef}
      style={{ colorScheme: isDark ? 'dark' : 'light' }}
    >
      <button
        ref={triggerButtonRef}
        type="button"
        id={dropdownId}
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        disabled={disabled}
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        className={`w-full px-3.5 py-2.5 rounded-2xl border text-sm flex items-center justify-between text-left transition-all cursor-pointer ${
          isDark
            ? error
              ? 'bg-rose-500/10 border-rose-400/70 text-white focus:ring-2 focus:ring-rose-400/20'
              : isOpen
              ? 'bg-white/[0.10] border-teal-400/70 ring-2 ring-teal-400/20 text-white'
              : 'bg-white/[0.06] hover:bg-white/[0.09] border-white/[0.12] text-white shadow-[inset_0_1px_2px_rgba(0,0,0,0.2)]'
            : error
            ? 'bg-red-50/40 border-red-400 text-slate-800 focus:ring-2 focus:ring-red-500/20'
            : isOpen
            ? 'bg-white border-teal-600 ring-2 ring-teal-500/20 text-slate-800'
            : 'bg-white/95 hover:bg-white border-slate-300 hover:border-slate-400 text-slate-800 shadow-[inset_0_1px_2px_rgba(15,23,42,0.04)]'
        } ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
      >
        <span className="truncate flex items-center gap-2 pr-2">
          {selectedItem ? (
            <>
              <span
                className={`font-semibold truncate ${
                  isDark ? 'text-white' : 'text-slate-800'
                }`}
              >
                {selectedItem.nama_komunitas}
              </span>
              {getRumpunLabel(selectedItem) && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-md border shrink-0 ${
                    isDark
                      ? 'text-teal-200 bg-teal-500/20 border-teal-400/30'
                      : 'text-teal-800 bg-teal-50 border-teal-200'
                  }`}
                >
                  {getRumpunLabel(selectedItem)}
                </span>
              )}
            </>
          ) : (
            <span className={isDark ? 'text-slate-400' : 'text-slate-500'}>
              {placeholder}
            </span>
          )}
        </span>
        <ChevronDown
          className={`w-4 h-4 shrink-0 transition-transform duration-200 ${
            isOpen
              ? isDark
                ? 'rotate-180 text-teal-300'
                : 'rotate-180 text-teal-700'
              : isDark
              ? 'text-slate-400'
              : 'text-slate-500'
          }`}
          aria-hidden="true"
        />
      </button>

      {isOpen && (
        <div
          className={`absolute left-0 right-0 top-full mt-1.5 rounded-2xl border z-50 overflow-hidden ${
            isDark
              ? 'bg-[#0F172A] border-white/15 shadow-2xl shadow-black/50'
              : 'bg-white border-slate-200 shadow-xl shadow-slate-900/10'
          }`}
        >
          <div
            className={`p-2.5 border-b ${
              isDark
                ? 'border-white/10 bg-[#131E35]'
                : 'border-slate-100 bg-slate-50'
            }`}
          >
            <div className="relative">
              <Search
                className={`w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
                aria-hidden="true"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Cari nama komunitas atau rumpun..."
                className={`w-full pl-8 pr-7 py-2 text-xs rounded-xl border focus:outline-none transition-colors ${
                  isDark
                    ? 'bg-white/[0.07] border-white/15 focus:border-teal-400/70 focus:ring-1 focus:ring-teal-400/30 text-white placeholder-slate-400'
                    : 'bg-white border-slate-300 focus:border-teal-600 focus:ring-1 focus:ring-teal-600 text-slate-800 placeholder-slate-400'
                }`}
              />
              {searchTerm && (
                <button
                  type="button"
                  onClick={() => setSearchTerm('')}
                  className={`absolute right-2 top-1/2 -translate-y-1/2 p-1 rounded ${
                    isDark
                      ? 'text-slate-400 hover:text-white'
                      : 'text-slate-400 hover:text-slate-700'
                  }`}
                  title="Hapus pencarian"
                  aria-label="Hapus pencarian komunitas"
                >
                  <X className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              )}
            </div>
            <div
              className={`flex items-center justify-between mt-1.5 px-1 text-[11px] ${
                isDark ? 'text-slate-400' : 'text-slate-500'
              }`}
            >
              <span>
                Menampilkan {filteredItems.length} dari {items.length} komunitas
              </span>
              {searchTerm && (
                <span
                  className={`font-medium ${
                    isDark ? 'text-teal-300' : 'text-teal-700'
                  }`}
                >
                  Filter aktif
                </span>
              )}
            </div>
          </div>

          <div
            role="listbox"
            aria-labelledby={dropdownId}
            className={`max-h-52 overflow-y-auto p-1.5 space-y-0.5 ${
              isDark ? 'divide-y divide-white/[0.05]' : 'divide-y divide-slate-100'
            }`}
          >
            {filteredItems.length > 0 ? (
              filteredItems.map((k) => {
                const isSelected = String(k.komunitas_id) === String(value);
                const rumpunLabel = getRumpunLabel(k);

                return (
                  <button
                    key={k.komunitas_id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    onClick={() => handleSelect(k)}
                    className={`w-full px-3 py-2 text-left rounded-xl text-xs flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? isDark
                          ? 'bg-teal-500/20 text-teal-200 font-semibold border border-teal-400/25'
                          : 'bg-teal-50 text-teal-900 font-semibold border border-teal-200/70'
                        : isDark
                        ? 'text-slate-200 hover:bg-white/[0.07] hover:text-white border border-transparent'
                        : 'text-slate-700 hover:bg-slate-100/80 hover:text-slate-900 border border-transparent'
                    }`}
                  >
                    <div className="flex flex-col pr-2 min-w-0">
                      <span className="truncate">{k.nama_komunitas}</span>
                      {rumpunLabel && (
                        <span
                          className={`text-[10px] font-normal mt-0.5 ${
                            isSelected
                              ? isDark
                                ? 'text-teal-300/85'
                                : 'text-teal-700'
                              : isDark
                              ? 'text-slate-400'
                              : 'text-slate-500'
                          }`}
                        >
                          {rumpunLabel}
                        </span>
                      )}
                    </div>
                    {isSelected && (
                      <Check
                        className={`w-3.5 h-3.5 shrink-0 ml-1 ${
                          isDark ? 'text-teal-300' : 'text-teal-700'
                        }`}
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })
            ) : (
              <div
                className={`p-4 text-center text-xs ${
                  isDark ? 'text-slate-400' : 'text-slate-500'
                }`}
              >
                <Building2
                  className={`w-5 h-5 mx-auto mb-1.5 ${
                    isDark ? 'text-slate-500' : 'text-slate-300'
                  }`}
                  aria-hidden="true"
                />
                <p
                  className={`font-medium text-xs ${
                    isDark ? 'text-slate-200' : 'text-slate-700'
                  }`}
                >
                  Komunitas tidak ditemukan
                </p>
                <p
                  className={`text-[11px] mt-0.5 ${
                    isDark ? 'text-slate-400' : 'text-slate-500'
                  }`}
                >
                  Tidak ada kecocokan untuk &quot;{searchTerm}&quot;
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default SearchableCommunitySelect;
