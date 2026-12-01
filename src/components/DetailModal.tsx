import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type MouseEvent,
} from 'react';
import {
  BRANCH_META,
  PJ_CATS,
  TOOL_CATS,
  dojLong,
  getProjectColor,
  getTeamOf,
  getUsersOf,
  initials,
  tenureText,
  toolCat,
  toolColor,
  toolLabel,
  type Person,
  type ProjectInfo,
} from '../data/teamData';
import { LocationPinIcon, ToolMark } from './ToolMark';

export type ModalState =
  | { type: 'person'; personId: string }
  | { type: 'project'; projectKey: string }
  | { type: 'tool'; toolKey: string }
  | null;

interface DetailModalProps {
  modal: ModalState;
  people: Person[];
  projects: Record<string, ProjectInfo>;
  onClose: () => void;
  onSelectPerson: (person: Person) => void;
  onSelectProject: (projectKey: string) => void;
  onSelectTool: (toolKey: string) => void;
}

interface OrbitMetrics {
  token: number;
  gap: number;
  glyph: number;
  pad: number;
  popW: number;
}

interface OrbitItem {
  tool: string;
  x: number;
  y: number;
  len: number;
  deg: number;
  delay: string;
}

function getOrbitMetrics(): OrbitMetrics {
  const vw =
    typeof window !== 'undefined'
      ? document.documentElement.clientWidth || window.innerWidth
      : 1280;
  let token: number;
  let gap: number;
  let glyph: number;

  if (vw < 560) {
    token = 34;
    gap = 20;
    glyph = 19;
  } else if (vw < 820) {
    token = 40;
    gap = 32;
    glyph = 22;
  } else if (vw < 1100) {
    token = 44;
    gap = 46;
    glyph = 25;
  } else {
    token = 46;
    gap = 60;
    glyph = 26;
  }

  const pad = gap + token / 2 + 14;
  const popW = Math.max(230, Math.min(460, vw - 2 * pad - 20));
  return { token, gap, glyph, pad, popW };
}

export function DetailModal({
  modal,
  people,
  projects,
  onClose,
  onSelectPerson,
  onSelectProject,
  onSelectTool,
}: DetailModalProps) {
  const popupRef = useRef<HTMLDivElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const [replayKey, setReplayKey] = useState(0);
  const [metrics, setMetrics] = useState<OrbitMetrics>(getOrbitMetrics);
  const [orbits, setOrbits] = useState<OrbitItem[]>([]);

  const activePerson =
    modal?.type === 'person' ? people.find((p) => p.id === modal.personId) ?? null : null;

  useEffect(() => {
    if (!modal) {
      document.body.classList.remove('locked');
      return;
    }

    document.body.classList.add('locked');

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };

    const handleResize = () => {
      setMetrics(getOrbitMetrics());
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('resize', handleResize);
    return () => {
      document.body.classList.remove('locked');
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('resize', handleResize);
    };
  }, [modal, onClose]);

  useEffect(() => {
    if (modal) {
      const id = requestAnimationFrame(() => {
        closeBtnRef.current?.focus();
      });
      return () => cancelAnimationFrame(id);
    }
  }, [modal, replayKey]);

  const computeOrbits = useCallback(() => {
    if (!activePerson || !popupRef.current) {
      setOrbits([]);
      return;
    }

    const tools = activePerson.tools;
    if (!tools.length) {
      setOrbits([]);
      return;
    }

    const w = popupRef.current.offsetWidth;
    const h = popupRef.current.offsetHeight;
    if (!w || !h) return;

    const rx = w / 2 + metrics.gap;
    const ry = h / 2 + metrics.gap;
    const n = tools.length;

    const items: OrbitItem[] = tools.map((tool, idx) => {
      const deg = -90 + (360 / n) * idx;
      const rad = (deg * Math.PI) / 180;
      const cos = Math.cos(rad);
      const sin = Math.sin(rad);
      const cand: number[] = [];
      if (Math.abs(cos) > 1e-4) cand.push(rx / Math.abs(cos));
      if (Math.abs(sin) > 1e-4) cand.push(ry / Math.abs(sin));
      const t = Math.min(...cand);
      const x = cos * t;
      const y = sin * t;

      return {
        tool,
        x,
        y,
        len: Math.hypot(x, y),
        deg,
        delay: `${260 + idx * 110}ms`,
      };
    });

    setOrbits(items);
  }, [activePerson, metrics.gap]);

  useLayoutEffect(() => {
    computeOrbits();
    const el = popupRef.current;
    if (!el || !activePerson) return;

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(() => computeOrbits());
      observer.observe(el);
      return () => observer.disconnect();
    }
  }, [computeOrbits, activePerson, replayKey]);

  if (!modal || (modal.type === 'person' && !activePerson)) {
    return (
      <div className="overlay" aria-hidden="true">
        <div className="stage" />
      </div>
    );
  }

  let accentColor = 'var(--c-design)';
  let stagePadding = '0px';
  let popupWidth = 'min(500px, 92vw)';
  let modalKey = '';

  if (modal.type === 'person' && activePerson) {
    accentColor = `var(--c-${activePerson.branch})`;
    stagePadding = `${metrics.pad}px`;
    popupWidth = `${metrics.popW}px`;
    modalKey = `person-${activePerson.id}-${replayKey}`;
  } else if (modal.type === 'project') {
    accentColor = getProjectColor(projects, modal.projectKey);
    modalKey = `project-${modal.projectKey}`;
  } else if (modal.type === 'tool') {
    accentColor = toolColor(modal.toolKey);
    modalKey = `tool-${modal.toolKey}`;
  }

  const handleOverlayClick = (e: MouseEvent<HTMLDivElement>) => {
    const target = e.target as HTMLElement;
    if (popupRef.current && popupRef.current.contains(target)) return;
    if (target.closest('.token')) return;
    onClose();
  };

  return (
    <div
      className="overlay open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="popName"
      onClick={handleOverlayClick}
    >
      <div
        key={modalKey}
        className="stage"
        style={
          {
            ['--c' as string]: accentColor,
            padding: stagePadding,
          } as CSSProperties
        }
      >
        {modal.type === 'person' &&
          orbits.map((orbit) => (
            <div key={`orbit-${orbit.tool}`} className="contents">
              <div
                className="spoke"
                style={
                  {
                    ['--len' as string]: `${orbit.len}px`,
                    ['--ang' as string]: `${orbit.deg}deg`,
                    ['--d' as string]: orbit.delay,
                  } as CSSProperties
                }
              />
              <button
                type="button"
                className="token"
                title={toolLabel(orbit.tool)}
                aria-label={`View everyone using ${orbit.tool}`}
                style={
                  {
                    width: `${metrics.token}px`,
                    height: `${metrics.token}px`,
                    ['--gs' as string]: `${metrics.glyph}px`,
                    ['--tx' as string]: `${orbit.x}px`,
                    ['--ty' as string]: `${orbit.y}px`,
                    ['--d' as string]: orbit.delay,
                  } as CSSProperties
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectTool(orbit.tool);
                }}
              >
                <span className="glyph">
                  <span className="bobber">
                    <ToolMark name={orbit.tool} />
                  </span>
                </span>
                <span className="lbl">{toolLabel(orbit.tool)}</span>
              </button>
            </div>
          ))}

        <div
          ref={popupRef}
          className="popup"
          style={
            {
              ['--c' as string]: accentColor,
              width: popupWidth,
            } as CSSProperties
          }
        >
          {modal.type === 'person' && activePerson && (
            <PersonModalBody
              person={activePerson}
              projects={projects}
              closeBtnRef={closeBtnRef}
              onClose={onClose}
              onReplay={() => setReplayKey((k) => k + 1)}
              onSelectProject={onSelectProject}
            />
          )}

          {modal.type === 'project' && (
            <ProjectModalBody
              projectKey={modal.projectKey}
              people={people}
              projects={projects}
              closeBtnRef={closeBtnRef}
              onClose={onClose}
              onSelectPerson={onSelectPerson}
            />
          )}

          {modal.type === 'tool' && (
            <ToolModalBody
              toolKey={modal.toolKey}
              people={people}
              closeBtnRef={closeBtnRef}
              onClose={onClose}
              onSelectPerson={onSelectPerson}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface PersonModalBodyProps {
  person: Person;
  projects: Record<string, ProjectInfo>;
  closeBtnRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onReplay: () => void;
  onSelectProject: (projectKey: string) => void;
}

function PersonModalBody({
  person,
  projects,
  closeBtnRef,
  onClose,
  onReplay,
  onSelectProject,
}: PersonModalBodyProps) {
  return (
    <>
      <button
        className="pop-replay"
        type="button"
        aria-label="Replay animation"
        title="Replay"
        onClick={(e) => {
          e.stopPropagation();
          onReplay();
        }}
      >
        ↻
      </button>
      <button
        ref={closeBtnRef}
        className="pop-close"
        type="button"
        aria-label="Close"
        onClick={onClose}
      >
        ✕
      </button>

      <div className="pop-head rv" style={{ ['--i' as string]: 0 } as CSSProperties}>
        <div className="pop-badge">{initials(person.name)}</div>
        <div>
          <div className="pop-name" id="popName">
            {person.name}
            {person.tag && <span className="tagchip">{person.tag}</span>}
          </div>
          <div className="pop-role">{person.role}</div>
        </div>
      </div>

      <div className="pop-meta rv" style={{ ['--i' as string]: 1 } as CSSProperties}>
        <span>
          <LocationPinIcon />
          {person.location}
        </span>
        <span>{BRANCH_META[person.branch].label}</span>
        {person.reportsTo && <span>Reports to {person.reportsTo}</span>}
        {person.tools.length > 0 && <span>{person.tools.length} tools</span>}
        {person.doj ? (
          <>
            <span>Joined {dojLong(person.doj)}</span>
            <span>{tenureText(person.doj)}</span>
          </>
        ) : (
          <span>Joining soon</span>
        )}
      </div>

      <div className="pop-label rv" style={{ ['--i' as string]: 2 } as CSSProperties}>
        Responsibility
      </div>
      <p className="pop-resp rv" style={{ ['--i' as string]: 3 } as CSSProperties}>
        {person.resp}
      </p>

      {person.projects.length > 0 && (
        <>
          <div className="pop-label rv" style={{ ['--i' as string]: 4 } as CSSProperties}>
            Projects · {person.projects.length}
          </div>
          <div className="pop-projects rv" style={{ ['--i' as string]: 4 } as CSSProperties}>
            {person.projects.map((k, idx) => (
              <button
                key={k}
                type="button"
                className="pchip"
                style={
                  {
                    ['--pc' as string]: getProjectColor(projects, k),
                    ['--n' as string]: idx,
                  } as CSSProperties
                }
                onClick={() => onSelectProject(k)}
              >
                {k}
              </button>
            ))}
          </div>
        </>
      )}

      {person.skills.length > 0 && (
        <>
          <div className="pop-divider rv" style={{ ['--i' as string]: 5 } as CSSProperties} />
          <div className="pop-label rv" style={{ ['--i' as string]: 5 } as CSSProperties}>
            Skills · {person.skills.length}
          </div>
          <div className="skills">
            {person.skills.map((skill, idx) => (
              <span
                key={skill}
                className={`skill${idx < 3 ? ' key' : ''}`}
                style={{ ['--n' as string]: idx } as CSSProperties}
              >
                {skill}
              </span>
            ))}
          </div>
        </>
      )}
    </>
  );
}

interface ProjectModalBodyProps {
  projectKey: string;
  people: Person[];
  projects: Record<string, ProjectInfo>;
  closeBtnRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onSelectPerson: (person: Person) => void;
}

function ProjectModalBody({
  projectKey,
  people,
  projects,
  closeBtnRef,
  onClose,
  onSelectPerson,
}: ProjectModalBodyProps) {
  const pj = projects[projectKey];
  const mates = getTeamOf(people, projectKey);
  if (!pj) return null;

  return (
    <>
      <button
        ref={closeBtnRef}
        className="pop-close"
        type="button"
        aria-label="Close"
        onClick={onClose}
      >
        ✕
      </button>

      <div className="pop-head rv" style={{ ['--i' as string]: 0 } as CSSProperties}>
        <div className="pop-badge">{mates.length}</div>
        <div>
          <div className="pop-name" id="popName">
            {projectKey}
          </div>
          <div className="pop-role">{PJ_CATS[pj.cat].label}</div>
        </div>
      </div>

      <div className="pop-label rv" style={{ ['--i' as string]: 2 } as CSSProperties}>
        What this covers
      </div>
      <p className="pop-resp rv" style={{ ['--i' as string]: 3 } as CSSProperties}>
        {pj.desc}
      </p>

      <div className="pop-divider rv" style={{ ['--i' as string]: 4 } as CSSProperties} />
      <div className="pop-label rv" style={{ ['--i' as string]: 4 } as CSSProperties}>
        On this · {mates.length}
      </div>

      <div className={`roster${mates.length < 6 ? ' short' : ''}`}>
        {mates.map((person, idx) => (
          <button
            key={person.id}
            type="button"
            className="rmate"
            style={{ ['--n' as string]: idx } as CSSProperties}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPerson(person);
            }}
          >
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
              <span className="role" style={{ display: 'block' }}>
                {person.role}
              </span>
            </span>
            <span className="go">›</span>
          </button>
        ))}
      </div>
    </>
  );
}

interface ToolModalBodyProps {
  toolKey: string;
  people: Person[];
  closeBtnRef: React.RefObject<HTMLButtonElement | null>;
  onClose: () => void;
  onSelectPerson: (person: Person) => void;
}

function ToolModalBody({
  toolKey,
  people,
  closeBtnRef,
  onClose,
  onSelectPerson,
}: ToolModalBodyProps) {
  const mates = getUsersOf(people, toolKey);
  const pct = people.length ? Math.round((mates.length / people.length) * 100) : 0;

  return (
    <>
      <button
        ref={closeBtnRef}
        className="pop-close"
        type="button"
        aria-label="Close"
        onClick={onClose}
      >
        ✕
      </button>

      <div className="pop-head rv" style={{ ['--i' as string]: 0 } as CSSProperties}>
        <div className="pop-toolhead">
          <ToolMark name={toolKey} />
        </div>
        <div>
          <div className="pop-name" id="popName">
            {toolKey}
          </div>
          <div className="pop-role">{TOOL_CATS[toolCat(toolKey)].label}</div>
        </div>
      </div>

      <div className="pop-meta rv" style={{ ['--i' as string]: 1 } as CSSProperties}>
        <span>
          {mates.length} of {people.length} people
        </span>
        <span>{pct}% of the team</span>
      </div>

      <div className="pop-divider rv" style={{ ['--i' as string]: 4 } as CSSProperties} />
      <div className="pop-label rv" style={{ ['--i' as string]: 4 } as CSSProperties}>
        Used by · {mates.length}
      </div>

      <div className={`roster${mates.length < 6 ? ' short' : ''}`}>
        {mates.map((person, idx) => (
          <button
            key={person.id}
            type="button"
            className="rmate"
            style={{ ['--n' as string]: idx } as CSSProperties}
            onClick={(e) => {
              e.stopPropagation();
              onSelectPerson(person);
            }}
          >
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
              <span className="role" style={{ display: 'block' }}>
                {person.role}
              </span>
            </span>
            <span className="go">›</span>
          </button>
        ))}
      </div>
    </>
  );
}
