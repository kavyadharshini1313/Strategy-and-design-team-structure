import type { CSSProperties } from 'react';
import {
  BRANCH_META,
  dojDate,
  dojDay,
  dojMon,
  dojYear,
  initials,
  tenureText,
  type Person,
} from '../data/teamData';

interface DatesViewProps {
  people: Person[];
  onSelectPerson: (person: Person, trigger: HTMLElement | null) => void;
}

export function DatesView({ people, onSelectPerson }: DatesViewProps) {
  const staff = people
    .filter((p): p is Person & { doj: string } => Boolean(p.doj))
    .sort((a, b) => dojDate(a.doj).getTime() - dojDate(b.doj).getTime());

  const years: number[] = [];
  for (const person of staff) {
    const y = dojYear(person.doj);
    if (!years.includes(y)) years.push(y);
  }

  let animIndex = 0;

  return (
    <section className="view-panel" id="view-dates" role="tabpanel" aria-labelledby="tab-dates">
      <div className="tl">
        {years.map((year) => {
          const rows = staff.filter((p) => dojYear(p.doj) === year);
          return (
            <div key={year}>
              <div className="tl-year">
                {year} <span>{rows.length} joined</span>
              </div>
              <div className="tl-rows">
                {rows.map((person) => {
                  const delayMs = (animIndex++) * 34;
                  return (
                    <button
                      key={person.id}
                      type="button"
                      className="tl-row"
                      style={
                        {
                          ['--c' as string]: `var(--c-${person.branch})`,
                          animationDelay: `${delayMs}ms`,
                        } as CSSProperties
                      }
                      onClick={(e) => onSelectPerson(person, e.currentTarget)}
                    >
                      <span className="tl-date">
                        <b>{dojDay(person.doj)}</b>
                        {dojMon(person.doj)}
                      </span>
                      <span className="tl-dot" />
                      <span className="tl-id">
                        <span
                          className="badge"
                          style={{ ['--c' as string]: `var(--c-${person.branch})` } as CSSProperties}
                        >
                          {initials(person.name)}
                        </span>
                        <span>
                          <span className="name">
                            {person.name}
                            {person.tag && <span className="tagchip">{person.tag}</span>}
                          </span>
                          <span className="role">{person.role}</span>
                        </span>
                      </span>
                      <span className="tl-right">
                        <span className="tl-fn">{BRANCH_META[person.branch].label}</span>
                        <span className="tl-tenure">{tenureText(person.doj)}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
