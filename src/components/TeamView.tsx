import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent as ReactKeyboardEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
} from 'react';
import {
  BRANCH_META,
  BRANCH_ORDER,
  COLLAB,
  initials,
  type BranchKey,
  type MainColumnKey,
  type Person,
} from '../data/teamData';
import { LocationPinIcon } from './ToolMark';

interface TeamViewProps {
  people: Person[];
  onSelectPerson: (person: Person, trigger: HTMLElement | null) => void;
  onOpenPersonMenu: (person: Person, anchor: HTMLElement) => void;
  onAddEmployee: () => void;
  onAddIntern: () => void;
  onResetTeam: () => void;
  onReorderPerson: (movedId: string, targetId: string, where: 'before' | 'after') => void;
  onConnectPeople: (movedId: string, targetId: string) => void;
  onMoveToColumn: (movedId: string, columnKey: MainColumnKey) => void;
}

type DropTarget =
  | { type: 'card'; targetId: string; zone: 'before' | 'after' | 'connect' }
  | { type: 'col'; key: MainColumnKey };

interface DragState {
  person: Person;
  cardEl: HTMLElement;
  startX: number;
  startY: number;
  dx: number;
  dy: number;
  on: boolean;
  ghost: HTMLElement | null;
  target: DropTarget | null;
}

export function TeamView({
  people,
  onSelectPerson,
  onOpenPersonMenu,
  onAddEmployee,
  onAddIntern,
  onResetTeam,
  onReorderPerson,
  onConnectPeople,
  onMoveToColumn,
}: TeamViewProps) {
  const [resetArmed, setResetArmed] = useState(false);
  const resetTimerRef = useRef<number | null>(null);
  const dragRef = useRef<DragState | null>(null);
  const suppressClickRef = useRef(false);

  const peopleRef = useRef(people);
  peopleRef.current = people;

  const callbacksRef = useRef({ onReorderPerson, onConnectPeople, onMoveToColumn });
  callbacksRef.current = { onReorderPerson, onConnectPeople, onMoveToColumn };

  useEffect(() => {
    return () => {
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const clearDropHighlights = () => {
      document
        .querySelectorAll('.drop-target, .drop-before, .drop-after')
        .forEach((n) => n.classList.remove('drop-target', 'drop-before', 'drop-after'));
      document.querySelectorAll('.drop-col').forEach((n) => n.classList.remove('drop-col'));
    };

    const startDrag = (d: DragState, x: number, y: number) => {
      const r = d.cardEl.getBoundingClientRect();
      const ghost = d.cardEl.cloneNode(true) as HTMLElement;
      ghost.classList.add('drag-ghost');
      ghost.classList.remove('movable');
      ghost.style.width = `${r.width}px`;
      d.dx = x - r.left;
      d.dy = y - r.top;
      ghost.style.left = `${x - d.dx}px`;
      ghost.style.top = `${y - d.dy}px`;
      document.body.appendChild(ghost);
      d.ghost = ghost;
      d.on = true;
      d.cardEl.classList.add('dragging');
      document.body.classList.add('is-dragging');
    };

    const findTarget = (d: DragState, x: number, y: number) => {
      clearDropHighlights();
      d.target = null;
      const el = document.elementFromPoint(x, y);
      if (!el) return;

      const cardEl = el.closest('.card') as HTMLElement | null;
      if (cardEl && cardEl !== d.cardEl && cardEl.dataset.personId) {
        const targetId = cardEl.dataset.personId;
        const targetPerson = peopleRef.current.find((p) => p.id === targetId);
        if (targetPerson) {
          let zone: 'before' | 'after' | 'connect' = 'connect';
          if (!targetPerson.isHead) {
            const rect = cardEl.getBoundingClientRect();
            const frac = (y - rect.top) / rect.height;
            zone = frac < 0.33 ? 'before' : frac > 0.67 ? 'after' : 'connect';
          }
          cardEl.classList.add(zone === 'connect' ? 'drop-target' : `drop-${zone}`);
          d.target = { type: 'card', targetId, zone };
          return;
        }
      }

      const colEl = el.closest('.branch-col') as HTMLElement | null;
      if (colEl && colEl.dataset.key) {
        colEl.classList.add('drop-col');
        d.target = { type: 'col', key: colEl.dataset.key as MainColumnKey };
      }
    };

    const endDrag = (apply: boolean) => {
      const d = dragRef.current;
      if (!d) return;
      dragRef.current = null;
      if (!d.on) return;

      suppressClickRef.current = true;
      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 80);

      d.ghost?.remove();
      d.cardEl.classList.remove('dragging');
      document.body.classList.remove('is-dragging');
      clearDropHighlights();

      if (!apply || !d.target) return;
      if (d.target.type === 'col') {
        callbacksRef.current.onMoveToColumn(d.person.id, d.target.key);
      } else if (d.target.zone === 'connect') {
        callbacksRef.current.onConnectPeople(d.person.id, d.target.targetId);
      } else {
        callbacksRef.current.onReorderPerson(d.person.id, d.target.targetId, d.target.zone);
      }
    };

    const handlePointerMove = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      if (!d.on) {
        if (Math.hypot(e.clientX - d.startX, e.clientY - d.startY) < 6) return;
        startDrag(d, e.clientX, e.clientY);
      }
      e.preventDefault();
      if (d.ghost) {
        d.ghost.style.left = `${e.clientX - d.dx}px`;
        d.ghost.style.top = `${e.clientY - d.dy}px`;
      }
      if (e.clientY < 70) window.scrollBy(0, -14);
      else if (e.clientY > window.innerHeight - 70) window.scrollBy(0, 14);
      findTarget(d, e.clientX, e.clientY);
    };

    const handlePointerUp = () => endDrag(true);
    const handlePointerCancel = () => endDrag(false);
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') endDrag(false);
    };

    document.addEventListener('pointermove', handlePointerMove, { passive: false });
    document.addEventListener('pointerup', handlePointerUp);
    document.addEventListener('pointercancel', handlePointerCancel);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      endDrag(false);
      document.removeEventListener('pointermove', handlePointerMove);
      document.removeEventListener('pointerup', handlePointerUp);
      document.removeEventListener('pointercancel', handlePointerCancel);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const handleResetClick = () => {
    if (!resetArmed) {
      setResetArmed(true);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
      resetTimerRef.current = window.setTimeout(() => {
        setResetArmed(false);
      }, 3000);
      return;
    }
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    setResetArmed(false);
    onResetTeam();
  };

  const head = people.find((p) => p.isHead);
  let animIndex = 0;
  const headDelay = (animIndex++) * 40;

  const columns = BRANCH_ORDER.map((key) => {
    const inCol = (p: Person) => (p.col ?? p.branch) === key;
    const lead = people.find((p) => inCol(p) && p.isLead);
    const leadDelay = lead ? (animIndex++) * 40 : 0;

    const rawMembers = people.filter((p) => inCol(p) && !p.isLead);
    let shownSub: BranchKey | null = null;
    const members = rawMembers.map((member) => {
      let showSubTag = false;
      if (member.branch !== key && member.branch !== shownSub) {
        shownSub = member.branch;
        showSubTag = true;
      }
      return {
        member,
        showSubTag,
        delayMs: (animIndex++) * 40,
      };
    });

    return {
      key,
      lead,
      leadDelay,
      members,
    };
  });

  const edgePercent = `${100 / (2 * BRANCH_ORDER.length)}%`;

  const renderCard = (person: Person, delayMs: number) => {
    const style: CSSProperties = {
      ['--c' as string]: `var(--c-${person.branch})`,
      animationDelay: `${delayMs}ms`,
      ...(person.isHead ? { width: '380px' } : {}),
    };

    const handlePointerDown = (e: ReactPointerEvent<HTMLButtonElement>) => {
      if (person.isHead) return;
      if (e.button !== 0 || e.pointerType === 'touch') return;
      if ((e.target as HTMLElement).closest('.dots')) return;
      dragRef.current = {
        person,
        cardEl: e.currentTarget,
        startX: e.clientX,
        startY: e.clientY,
        dx: 0,
        dy: 0,
        on: false,
        ghost: null,
        target: null,
      };
    };

    const handleClick = (e: ReactMouseEvent<HTMLButtonElement>) => {
      const dots = (e.target as HTMLElement).closest('.dots') as HTMLElement | null;
      if (suppressClickRef.current) {
        e.preventDefault();
        return;
      }
      if (dots) {
        e.stopPropagation();
        onOpenPersonMenu(person, dots);
        return;
      }
      onSelectPerson(person, e.currentTarget);
    };

    const handleKeyDown = (e: ReactKeyboardEvent<HTMLButtonElement>) => {
      const target = e.target as HTMLElement;
      if (target.classList.contains('dots') && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        e.stopPropagation();
        onOpenPersonMenu(person, target);
      }
    };

    return (
      <button
        key={person.id}
        type="button"
        data-person-id={person.id}
        className={`card${person.isHead ? ' head' : ' movable'}`}
        style={style}
        onPointerDown={handlePointerDown}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
      >
        <span
          className="dots"
          role="button"
          tabIndex={0}
          aria-label={`Edit or delete ${person.name}`}
          title="Edit or delete"
        >
          ⋮
        </span>
        <div className="id-row">
          <div className="badge">{initials(person.name)}</div>
          <div>
            <div className="name">
              {person.name}
              {person.tag && <span className="tagchip">{person.tag}</span>}
            </div>
            <div className="role">{person.role}</div>
            {person.reportsTo && <div className="rep">↳ {person.reportsTo}</div>}
          </div>
        </div>
        <div className="meta-row">
          <span className="loc">
            <LocationPinIcon />
            {person.location}
          </span>
          <span className="more">
            {person.skills.length ? `${person.skills.length} skills` : 'Details'}{' '}
            <span className="ring">+</span>
          </span>
        </div>
      </button>
    );
  };

  return (
    <section className="view-panel" id="view-team" role="tabpanel" aria-labelledby="tab-team">
      <div className="team-bar">
        <button type="button" className="btn primary" onClick={onAddEmployee}>
          + Add employee
        </button>
        <button type="button" className="btn" onClick={onAddIntern}>
          + Add intern
        </button>
        <button type="button" className="btn" onClick={handleResetClick}>
          {resetArmed ? 'Click again to reset' : '↺ Reset changes'}
        </button>
        <div className="hint">
          Drag a card onto the top or bottom edge of another card to move it up or down. Drop it in
          the middle of a card to make them report to that person, or onto a column to move them
          into that function.
        </div>
      </div>

      <div className="legend">
        {COLLAB.map((item) => (
          <div className="legend-item" key={item.branch}>
            <span className="legend-dot" style={{ background: `var(--c-${item.branch})` }} />
            <span>
              <b>{item.lead}</b> — {item.desc}
            </span>
          </div>
        ))}
      </div>

      <div className="tree">
        <div className="head-row">{head && renderCard(head, headDelay)}</div>

        <div className="connector" />

        <div
          className="branch-rail"
          style={{ ['--edge' as string]: edgePercent } as CSSProperties}
        >
          {columns.map(({ key, lead, leadDelay, members }) => (
            <div
              className="branch-col"
              key={key}
              data-key={key}
              style={{ ['--c' as string]: `var(--c-${key})` } as CSSProperties}
            >
              <div className="branch-tag">{BRANCH_META[key].label}</div>

              {lead && renderCard(lead, leadDelay)}

              {members.length > 0 && (
                <div className="members">
                  {members.map(({ member, showSubTag, delayMs }) => (
                    <div key={member.id} className="contents">
                      {showSubTag && (
                        <div
                          className="sub-tag"
                          style={
                            { ['--c' as string]: `var(--c-${member.branch})` } as CSSProperties
                          }
                        >
                          {BRANCH_META[member.branch].label}
                        </div>
                      )}
                      {renderCard(member, delayMs)}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
