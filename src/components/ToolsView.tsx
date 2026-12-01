import { useMemo, useState, type CSSProperties } from 'react';
import {
  TOOL_CATS,
  getUsersOf,
  initials,
  toolCat,
  toolColor,
  toolLabel,
  type Person,
  type ToolCategoryKey,
} from '../data/teamData';
import { SearchIcon, ToolMark } from './ToolMark';

interface ToolsViewProps {
  people: Person[];
  toolKeys: string[];
  toolMax: number;
  onSelectTool: (toolKey: string, trigger: HTMLElement | null) => void;
}

export function ToolsView({ people, toolKeys, toolMax, onSelectTool }: ToolsViewProps) {
  const [sort, setSort] = useState<'use' | 'az'>('use');
  const [category, setCategory] = useState<'all' | ToolCategoryKey>('all');
  const [query, setQuery] = useState('');

  const categoryChips = useMemo(() => {
    const counts: Partial<Record<ToolCategoryKey, number>> = {};
    for (const tool of toolKeys) {
      const cat = toolCat(tool);
      counts[cat] = (counts[cat] ?? 0) + 1;
    }

    const catKeys = Object.keys(TOOL_CATS) as ToolCategoryKey[];
    return [
      { key: 'all' as const, label: 'All tools', count: toolKeys.length, colorVar: undefined },
      ...catKeys.map((cat) => ({
        key: cat,
        label: TOOL_CATS[cat].label,
        count: counts[cat] ?? 0,
        colorVar: `var(--c-${TOOL_CATS[cat].c})`,
      })),
    ];
  }, [toolKeys]);

  const filteredTools = useMemo(() => {
    const q = query.trim().toLowerCase();
    const hit = (text: string) => !q || text.toLowerCase().includes(q);

    const list = toolKeys.filter((t) => {
      if (category !== 'all' && toolCat(t) !== category) return false;
      return hit(t) || hit(toolLabel(t)) || hit(TOOL_CATS[toolCat(t)].label);
    });

    return list.sort((a, b) =>
      sort === 'use'
        ? getUsersOf(people, b).length - getUsersOf(people, a).length || a.localeCompare(b)
        : a.localeCompare(b)
    );
  }, [category, people, query, sort, toolKeys]);

  return (
    <section className="view-panel" id="view-tools" role="tabpanel" aria-labelledby="tab-tools">
      <div className="pj-bar">
        <div className="seg" role="group" aria-label="Sort tools">
          <button
            type="button"
            aria-pressed={sort === 'use'}
            onClick={() => setSort('use')}
          >
            Most used
          </button>
          <button
            type="button"
            aria-pressed={sort === 'az'}
            onClick={() => setSort('az')}
          >
            A – Z
          </button>
        </div>

        <label className="search">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a tool"
            aria-label="Search tools"
          />
        </label>
      </div>

      <div className="filters">
        {categoryChips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            className="fchip"
            aria-pressed={chip.key === category}
            style={
              chip.colorVar ? ({ ['--c' as string]: chip.colorVar } as CSSProperties) : undefined
            }
            onClick={() => setCategory(chip.key)}
          >
            {chip.key !== 'all' && <span className="dot" />}
            {chip.label} <span className="n">{chip.count}</span>
          </button>
        ))}
      </div>

      {filteredTools.length === 0 ? (
        <div className="pj-empty">
          <b>No tool matches that</b>
          Try another name — or clear the filters to see every tool.
        </div>
      ) : (
        <div className="tool-grid">
          {filteredTools.map((tool, idx) => {
            const mates = getUsersOf(people, tool);
            const shown = mates.slice(0, 4);
            const rest = mates.length - shown.length;
            const pct = Math.round((mates.length / toolMax) * 100);

            return (
              <button
                key={tool}
                type="button"
                className="tool-card"
                style={
                  {
                    ['--c' as string]: toolColor(tool),
                    animationDelay: `${idx * 34}ms`,
                  } as CSSProperties
                }
                onClick={(e) => onSelectTool(tool, e.currentTarget)}
              >
                <div className="tool-top">
                  <span className="tool-glyph">
                    <ToolMark name={tool} />
                  </span>
                  <span>
                    <span className="tool-name">{tool}</span>
                    <span className="tool-cat">{TOOL_CATS[toolCat(tool)].label}</span>
                  </span>
                </div>

                <div className="tool-bar">
                  <i style={{ ['--w' as string]: `${pct}%` } as CSSProperties} />
                </div>

                <div className="tool-foot">
                  <div className="avatars">
                    {shown.map((p) => (
                      <span className="av" key={p.id} title={p.name}>
                        {initials(p.name)}
                      </span>
                    ))}
                    {rest > 0 && <span className="av rest">+{rest}</span>}
                  </div>
                  <span className="tool-count">
                    {mates.length} {mates.length === 1 ? 'user' : 'users'}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
