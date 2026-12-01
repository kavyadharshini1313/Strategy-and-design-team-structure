import { useMemo, useState, type CSSProperties } from 'react';
import {
  PJ_CATS,
  getProjectColor,
  getTeamOf,
  initials,
  type Person,
  type ProjectCategoryKey,
  type ProjectInfo,
} from '../data/teamData';
import { SearchIcon } from './ToolMark';

interface ProjectsViewProps {
  people: Person[];
  projects: Record<string, ProjectInfo>;
  projectKeys: string[];
  onSelectProject: (projectKey: string, trigger: HTMLElement | null) => void;
  onSelectPerson: (person: Person, trigger: HTMLElement | null) => void;
  onAddProject: () => void;
  onOpenProjectMenu: (projectKey: string, anchor: HTMLElement) => void;
}

export function ProjectsView({
  people,
  projects,
  projectKeys,
  onSelectProject,
  onSelectPerson,
  onAddProject,
  onOpenProjectMenu,
}: ProjectsViewProps) {
  const [mode, setMode] = useState<'project' | 'person'>('project');
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'all' | ProjectCategoryKey>('all');

  const categoryChips = useMemo(() => {
    const counts: Partial<Record<ProjectCategoryKey, number>> = {};
    for (const key of projectKeys) {
      const cat = projects[key]?.cat;
      if (cat) counts[cat] = (counts[cat] ?? 0) + 1;
    }

    const catKeys = Object.keys(PJ_CATS) as ProjectCategoryKey[];
    return [
      { key: 'all' as const, label: 'All projects', count: projectKeys.length },
      ...catKeys.map((cat) => ({
        key: cat,
        label: PJ_CATS[cat].label,
        count: counts[cat] ?? 0,
      })),
    ];
  }, [projectKeys, projects]);

  const q = query.trim().toLowerCase();
  const hit = (text: string) => !q || text.toLowerCase().includes(q);

  const filteredProjects = useMemo(() => {
    return projectKeys.filter((k) => {
      const pj = projects[k];
      if (!pj) return false;
      if (category !== 'all' && pj.cat !== category) return false;
      return hit(k) || hit(pj.desc) || getTeamOf(people, k).some((p) => hit(p.name));
    });
  }, [category, people, projectKeys, projects, q]);

  const filteredPeople = useMemo(() => {
    return people
      .filter((p) => (p.projects || []).length > 0)
      .filter((p) => {
        const mine = p.projects.filter(
          (k) => projects[k] && (category === 'all' || projects[k].cat === category)
        );
        if (!mine.length) return false;
        return hit(p.name) || hit(p.role) || mine.some(hit);
      });
  }, [category, people, projects, q]);

  return (
    <section
      className="view-panel"
      id="view-projects"
      role="tabpanel"
      aria-labelledby="tab-projects"
    >
      <div className="pj-bar">
        <div className="seg" role="group" aria-label="Group projects by">
          <button
            type="button"
            aria-pressed={mode === 'project'}
            onClick={() => setMode('project')}
          >
            By project
          </button>
          <button
            type="button"
            aria-pressed={mode === 'person'}
            onClick={() => setMode('person')}
          >
            By person
          </button>
        </div>

        <label className="search">
          <SearchIcon />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search a project, person or client"
            aria-label="Search projects and people"
          />
        </label>

        <button type="button" className="btn primary" onClick={onAddProject}>
          + Add project
        </button>
      </div>

      <div className="filters">
        {categoryChips.map((chip) => (
          <button
            key={chip.key}
            type="button"
            className="fchip"
            aria-pressed={chip.key === category}
            style={
              chip.key === 'all'
                ? undefined
                : ({ ['--c' as string]: `var(--c-${chip.key})` } as CSSProperties)
            }
            onClick={() => setCategory(chip.key)}
          >
            {chip.key !== 'all' && <span className="dot" />}
            {chip.label} <span className="n">{chip.count}</span>
          </button>
        ))}
      </div>

      {mode === 'project' ? (
        filteredProjects.length === 0 ? (
          <div className="pj-empty">
            <b>Nothing matches that</b>
            Try a different name, client or project — or clear the filters to see everything.
          </div>
        ) : (
          <div className="pj-grid">
            {filteredProjects.map((k, idx) => {
              const pj = projects[k];
              const mates = getTeamOf(people, k);
              const shown = mates.slice(0, 5);
              const rest = mates.length - shown.length;
              return (
                <button
                  key={k}
                  type="button"
                  className="pj-card"
                  style={
                    {
                      ['--c' as string]: getProjectColor(projects, k),
                      animationDelay: `${idx * 38}ms`,
                    } as CSSProperties
                  }
                  onClick={(e) => {
                    const dots = (e.target as HTMLElement).closest('.dots') as HTMLElement | null;
                    if (dots) {
                      e.stopPropagation();
                      onOpenProjectMenu(k, dots);
                      return;
                    }
                    onSelectProject(k, e.currentTarget);
                  }}
                  onKeyDown={(e) => {
                    const target = e.target as HTMLElement;
                    if (target.classList.contains('dots') && (e.key === 'Enter' || e.key === ' ')) {
                      e.preventDefault();
                      e.stopPropagation();
                      onOpenProjectMenu(k, target);
                    }
                  }}
                >
                  <span
                    className="dots"
                    role="button"
                    tabIndex={0}
                    aria-label={`Edit or delete ${k}`}
                    title="Edit or delete"
                  >
                    ⋮
                  </span>
                  <div className="pj-cat">{PJ_CATS[pj.cat].label}</div>
                  <div className="pj-name">{k}</div>
                  <div className="pj-desc">{pj.desc}</div>
                  <div className="pj-foot">
                    <div className="avatars">
                      {shown.map((p) => (
                        <span className="av" key={p.id} title={p.name}>
                          {initials(p.name)}
                        </span>
                      ))}
                      {rest > 0 && <span className="av rest">+{rest}</span>}
                    </div>
                    <span className="pj-count">
                      {mates.length} {mates.length === 1 ? 'person' : 'people'}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )
      ) : filteredPeople.length === 0 ? (
        <div className="pj-empty">
          <b>Nothing matches that</b>
          Try a different name, client or project — or clear the filters to see everything.
        </div>
      ) : (
        <div className="pp-list">
          {filteredPeople.map((person, idx) => (
            <button
              key={person.id}
              type="button"
              className="pp-row"
              style={
                {
                  ['--c' as string]: `var(--c-${person.branch})`,
                  animationDelay: `${idx * 34}ms`,
                } as CSSProperties
              }
              onClick={(e) => onSelectPerson(person, e.currentTarget)}
            >
              <span className="pp-id">
                <span
                  className="badge"
                  style={{ ['--c' as string]: `var(--c-${person.branch})` } as CSSProperties}
                >
                  {initials(person.name)}
                </span>
                <span>
                  <span className="name" style={{ display: 'block' }}>
                    {person.name}
                    {person.tag && <span className="tagchip">{person.tag}</span>}
                  </span>
                  <span
                    className="role"
                    style={{ display: 'block', color: `var(--c-${person.branch})` }}
                  >
                    {person.role}
                  </span>
                </span>
              </span>
              <span className="pp-chips">
                {person.projects.map((k) => (
                  <span
                    key={k}
                    className="pchip"
                    style={{ ['--pc' as string]: getProjectColor(projects, k) } as CSSProperties}
                  >
                    {k}
                  </span>
                ))}
              </span>
            </button>
          ))}
        </div>
      )}
    </section>
  );
}
