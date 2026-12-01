import { useEffect, useRef, useState, type CSSProperties, type MouseEvent } from 'react';
import {
  ALL_TOOL_KEYS,
  BRANCH_CHOICES,
  BRANCH_META,
  PJ_CATS,
  cleanInput,
  getProjectColor,
  toolLabel,
  type BranchKey,
  type Person,
  type ProjectCategoryKey,
  type ProjectInfo,
} from '../data/teamData';

export type FormModalState =
  | { type: 'person'; intern: boolean; existing?: Person }
  | { type: 'project'; existingKey?: string }
  | null;

interface FormModalProps {
  form: FormModalState;
  people: Person[];
  projects: Record<string, ProjectInfo>;
  projectKeys: string[];
  onClose: () => void;
  onSavePerson: (payload: {
    existingId?: string;
    name: string;
    role: string;
    branch?: Exclude<BranchKey, 'head'>;
    reportsTo: string;
    location: string;
    doj: string;
    resp: string;
    tools: string[];
    skills: string[];
    projects: string[];
    isIntern: boolean;
  }) => string | null;
  onSaveProject: (payload: {
    existingKey?: string;
    name: string;
    cat: ProjectCategoryKey;
    desc: string;
    memberIds: string[];
  }) => string | null;
}

export function FormModal({
  form,
  people,
  projects,
  projectKeys,
  onClose,
  onSavePerson,
  onSaveProject,
}: FormModalProps) {
  const popupRef = useRef<HTMLDivElement | null>(null);
  const firstInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!form) {
      document.body.classList.remove('locked');
      return;
    }

    document.body.classList.add('locked');
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);

    const timer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 60);

    return () => {
      document.body.classList.remove('locked');
      window.removeEventListener('keydown', handleKey);
      window.clearTimeout(timer);
    };
  }, [form, onClose]);

  if (!form) return null;

  const handleOverlayClick = (e: MouseEvent<HTMLDivElement>) => {
    if (popupRef.current && popupRef.current.contains(e.target as Node)) return;
    onClose();
  };

  let accentColor = 'var(--c-design)';
  let title = '';
  let subtitle = '';

  if (form.type === 'person') {
    const ex = form.existing;
    accentColor = ex
      ? `var(--c-${ex.branch})`
      : form.intern
        ? 'var(--c-coordination)'
        : 'var(--c-design)';
    title = ex
      ? `Edit ${ex.name.trim()}`
      : form.intern
        ? 'Add an intern'
        : 'Add an employee';
    subtitle = ex ? 'Update details' : 'New team member';
  } else {
    const exKey = form.existingKey;
    accentColor = exKey ? getProjectColor(projects, exKey) : 'var(--c-client)';
    title = exKey ? `Edit ${exKey}` : 'Add a project';
    subtitle = exKey ? 'Update project' : 'New project';
  }

  return (
    <div
      className="overlay open"
      role="dialog"
      aria-modal="true"
      aria-labelledby="formPopName"
      onClick={handleOverlayClick}
    >
      <div
        className="stage"
        style={{ ['--c' as string]: accentColor, padding: '0px' } as CSSProperties}
      >
        <div
          ref={popupRef}
          className="popup"
          style={
            {
              ['--c' as string]: accentColor,
              width: 'min(580px, 94vw)',
            } as CSSProperties
          }
        >
          <button
            className="pop-close"
            type="button"
            aria-label="Close"
            onClick={onClose}
          >
            ✕
          </button>

          <div className="pop-head rv" style={{ ['--i' as string]: 0 } as CSSProperties}>
            <div className="pop-badge">+</div>
            <div>
              <div className="pop-name" id="formPopName">
                {title}
              </div>
              <div className="pop-role">{subtitle}</div>
            </div>
          </div>

          {form.type === 'person' ? (
            <PersonFormBody
              key={`pf-${form.existing?.id ?? (form.intern ? 'intern' : 'emp')}`}
              intern={form.intern}
              existing={form.existing}
              people={people}
              projects={projects}
              projectKeys={projectKeys}
              firstInputRef={firstInputRef}
              onClose={onClose}
              onSave={onSavePerson}
            />
          ) : (
            <ProjectFormBody
              key={`pjf-${form.existingKey ?? 'new'}`}
              existingKey={form.existingKey}
              people={people}
              projects={projects}
              firstInputRef={firstInputRef}
              onClose={onClose}
              onSave={onSaveProject}
            />
          )}
        </div>
      </div>
    </div>
  );
}

interface PersonFormBodyProps {
  intern: boolean;
  existing?: Person;
  people: Person[];
  projects: Record<string, ProjectInfo>;
  projectKeys: string[];
  firstInputRef: React.RefObject<HTMLInputElement | null>;
  onClose: () => void;
  onSave: FormModalProps['onSavePerson'];
}

function PersonFormBody({
  intern,
  existing,
  people,
  projects,
  projectKeys,
  firstInputRef,
  onClose,
  onSave,
}: PersonFormBodyProps) {
  const initialIntern = existing ? existing.tag === 'Intern' : intern;
  const [name, setName] = useState(existing ? existing.name.trim() : '');
  const [role, setRole] = useState(
    existing ? existing.role : intern ? 'UI/UX Design Intern' : ''
  );
  const [branch, setBranch] = useState<Exclude<BranchKey, 'head'>>(
    existing && existing.branch !== 'head' ? existing.branch : 'design'
  );
  const [reportsTo, setReportsTo] = useState(existing?.reportsTo ?? '');
  const [location, setLocation] = useState(existing ? existing.location : 'Chennai');
  const [doj, setDoj] = useState(existing?.doj ?? '');
  const [resp, setResp] = useState(existing?.resp ?? '');
  const [selectedTools, setSelectedTools] = useState<string[]>(existing?.tools ?? []);
  const [skillsText, setSkillsText] = useState(
    existing ? (existing.skills || []).join(', ') : ''
  );
  const [selectedProjects, setSelectedProjects] = useState<string[]>(
    existing?.projects ?? []
  );
  const [isIntern, setIsIntern] = useState(initialIntern);
  const [error, setError] = useState('');

  const others = people.filter((p) => p.id !== existing?.id);

  const toggleItem = (list: string[], value: string, setter: (next: string[]) => void) => {
    if (list.includes(value)) setter(list.filter((item) => item !== value));
    else setter([...list, value]);
  };

  const handleSave = () => {
    const cleanedName = cleanInput(name);
    if (!cleanedName) {
      setError('Please enter a name.');
      return;
    }

    const err = onSave({
      existingId: existing?.id,
      name: cleanedName,
      role: cleanInput(role) || (isIntern ? 'Intern' : 'Team member'),
      branch: existing?.isHead ? undefined : branch,
      reportsTo,
      location: cleanInput(location) || '—',
      doj,
      resp: cleanInput(resp) || 'Responsibilities to be added.',
      tools: selectedTools,
      skills: cleanInput(skillsText)
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      projects: selectedProjects,
      isIntern,
    });

    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  return (
    <form
      className="fm rv"
      style={{ ['--i' as string]: 1 } as CSSProperties}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
    >
      <div className="row2">
        <label>
          Name
          <input
            ref={firstInputRef}
            name="name"
            placeholder="Full name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Role
          <input
            name="role"
            placeholder="e.g. UI Designer"
            value={role}
            onChange={(e) => setRole(e.target.value)}
          />
        </label>
      </div>

      <div className="row2">
        {!existing?.isHead && (
          <label>
            Function
            <select
              name="branch"
              value={branch}
              onChange={(e) => setBranch(e.target.value as Exclude<BranchKey, 'head'>)}
            >
              {BRANCH_CHOICES.map((b) => (
                <option key={b} value={b}>
                  {BRANCH_META[b].label}
                </option>
              ))}
            </select>
          </label>
        )}
        <label>
          Reports to
          <select
            name="reportsTo"
            value={reportsTo}
            onChange={(e) => setReportsTo(e.target.value)}
          >
            <option value="">Function lead (auto)</option>
            {others.map((p) => (
              <option key={p.id} value={p.name.trim()}>
                {p.name.trim()}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="row2">
        <label>
          Location
          <input
            name="location"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
        </label>
        <label>
          Date of joining
          <input
            type="date"
            name="doj"
            value={doj}
            onChange={(e) => setDoj(e.target.value)}
          />
        </label>
      </div>

      <label>
        Responsibility
        <textarea
          name="resp"
          rows={2}
          placeholder="What they own"
          value={resp}
          onChange={(e) => setResp(e.target.value)}
        />
      </label>

      <div className="fl">
        Tools
        <div className="picks">
          {ALL_TOOL_KEYS.map((tool) => (
            <label key={tool} className="pick">
              <input
                type="checkbox"
                checked={selectedTools.includes(tool)}
                onChange={() => toggleItem(selectedTools, tool, setSelectedTools)}
              />
              {toolLabel(tool)}
            </label>
          ))}
        </div>
      </div>

      <label>
        Skills
        <input
          name="skills"
          placeholder="Comma separated — UI Design, Prototyping…"
          value={skillsText}
          onChange={(e) => setSkillsText(e.target.value)}
        />
      </label>

      <div className="fl">
        Projects
        <div className="picks">
          {projectKeys.map((key) => (
            <label
              key={key}
              className="pick"
              style={{ ['--c' as string]: getProjectColor(projects, key) } as CSSProperties}
            >
              <input
                type="checkbox"
                checked={selectedProjects.includes(key)}
                onChange={() => toggleItem(selectedProjects, key, setSelectedProjects)}
              />
              {key}
            </label>
          ))}
        </div>
      </div>

      <label className="pick" style={{ alignSelf: 'flex-start' }}>
        <input
          type="checkbox"
          checked={isIntern}
          onChange={(e) => setIsIntern(e.target.checked)}
        />
        Intern
      </label>

      <div className="fm-err">{error}</div>

      <div className="fm-actions">
        <button type="button" className="btn ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn primary">
          Save
        </button>
      </div>
    </form>
  );
}

interface ProjectFormBodyProps {
  existingKey?: string;
  people: Person[];
  projects: Record<string, ProjectInfo>;
  firstInputRef: React.RefObject<HTMLInputElement | null>;
  onClose: () => void;
  onSave: FormModalProps['onSaveProject'];
}

function ProjectFormBody({
  existingKey,
  people,
  projects,
  firstInputRef,
  onClose,
  onSave,
}: ProjectFormBodyProps) {
  const existing = existingKey ? projects[existingKey] : undefined;
  const [name, setName] = useState(existingKey ?? '');
  const [cat, setCat] = useState<ProjectCategoryKey>(existing?.cat ?? 'citi');
  const [desc, setDesc] = useState(existing?.desc ?? '');
  const [memberIds, setMemberIds] = useState<string[]>(() =>
    existingKey
      ? people.filter((p) => (p.projects || []).includes(existingKey)).map((p) => p.id)
      : []
  );
  const [error, setError] = useState('');

  const toggleMember = (id: string) => {
    setMemberIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSave = () => {
    const cleanedName = cleanInput(name);
    if (!cleanedName) {
      setError('Please enter a project name.');
      return;
    }

    const err = onSave({
      existingKey,
      name: cleanedName,
      cat,
      desc: cleanInput(desc) || 'Description to be added.',
      memberIds,
    });

    if (err) {
      setError(err);
      return;
    }
    onClose();
  };

  const catKeys = Object.keys(PJ_CATS) as ProjectCategoryKey[];

  return (
    <form
      className="fm rv"
      style={{ ['--i' as string]: 1 } as CSSProperties}
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        handleSave();
      }}
    >
      <div className="row2">
        <label>
          Project name
          <input
            ref={firstInputRef}
            name="name"
            placeholder="e.g. Citi India"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </label>
        <label>
          Category
          <select
            name="cat"
            value={cat}
            onChange={(e) => setCat(e.target.value as ProjectCategoryKey)}
          >
            {catKeys.map((c) => (
              <option key={c} value={c}>
                {PJ_CATS[c].label}
              </option>
            ))}
          </select>
        </label>
      </div>

      <label>
        Description
        <textarea
          name="desc"
          rows={2}
          placeholder="What this project covers"
          value={desc}
          onChange={(e) => setDesc(e.target.value)}
        />
      </label>

      <div className="fl">
        Team
        <div className="picks">
          {people.map((person) => (
            <label
              key={person.id}
              className="pick"
              style={{ ['--c' as string]: `var(--c-${person.branch})` } as CSSProperties}
            >
              <input
                type="checkbox"
                checked={memberIds.includes(person.id)}
                onChange={() => toggleMember(person.id)}
              />
              {person.name.trim()}
            </label>
          ))}
        </div>
      </div>

      <div className="fm-err">{error}</div>

      <div className="fm-actions">
        <button type="button" className="btn ghost" onClick={onClose}>
          Cancel
        </button>
        <button type="submit" className="btn primary">
          Save
        </button>
      </div>
    </form>
  );
}
