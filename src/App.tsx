import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { CardMenu, type CardMenuItem, type CardMenuState } from './components/CardMenu';
import { DatesView } from './components/DatesView';
import { DetailModal, type ModalState } from './components/DetailModal';
import { FormModal, type FormModalState } from './components/FormModal';
import { ProjectsView } from './components/ProjectsView';
import { TeamView } from './components/TeamView';
import { ToolsView } from './components/ToolsView';
import {
  BRANCH_ORDER,
  clearSavedState,
  computeToolStats,
  createInitialPeople,
  createInitialProjects,
  loadSavedState,
  saveState,
  sortProjectKeys,
  type BranchKey,
  type MainColumnKey,
  type Person,
  type ProjectCategoryKey,
  type ProjectInfo,
} from './data/teamData';

type ViewKey = 'team' | 'projects' | 'dates' | 'tools';

export default function App() {
  const [data, setData] = useState<{ people: Person[]; projects: Record<string, ProjectInfo> }>(() =>
    loadSavedState()
  );
  const [activeView, setActiveView] = useState<ViewKey>('team');
  const [modal, setModal] = useState<ModalState>(null);
  const [formModal, setFormModal] = useState<FormModalState>(null);
  const [cardMenu, setCardMenu] = useState<CardMenuState | null>(null);
  const lastFocusRef = useRef<HTMLElement | null>(null);
  const isFirstRender = useRef(true);

  const { people, projects } = data;

  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    saveState(people, projects);
  }, [people, projects]);

  const projectKeys = useMemo(() => sortProjectKeys(projects, people), [projects, people]);
  const { toolKeys, toolMax } = useMemo(() => computeToolStats(people), [people]);
  const skillCount = useMemo(
    () => new Set(people.flatMap((p) => p.skills || [])).size,
    [people]
  );
  const datesCount = useMemo(() => people.filter((p) => Boolean(p.doj)).length, [people]);

  const openPerson = useCallback((person: Person, trigger?: HTMLElement | null) => {
    if (trigger !== undefined) lastFocusRef.current = trigger;
    setCardMenu(null);
    setModal({ type: 'person', personId: person.id });
  }, []);

  const openProject = useCallback((projectKey: string, trigger?: HTMLElement | null) => {
    if (trigger !== undefined) lastFocusRef.current = trigger;
    setCardMenu(null);
    setModal({ type: 'project', projectKey });
  }, []);

  const openTool = useCallback((toolKey: string, trigger?: HTMLElement | null) => {
    if (trigger !== undefined) lastFocusRef.current = trigger;
    setCardMenu(null);
    setModal({ type: 'tool', toolKey });
  }, []);

  const closeModal = useCallback(() => {
    setModal(null);
    const trigger = lastFocusRef.current;
    if (trigger && trigger.isConnected) {
      requestAnimationFrame(() => trigger.focus());
    }
  }, []);

  const closeFormModal = useCallback(() => {
    setFormModal(null);
  }, []);

  /* ---- Org tree mutations ---- */
  const handleStepPerson = useCallback((personId: string, dir: -1 | 1) => {
    setData((prev) => {
      const next = prev.people.map((p) => ({ ...p }));
      const person = next.find((p) => p.id === personId);
      if (!person) return prev;
      const key = person.col || person.branch;
      const list = next.filter((q) => (q.col || q.branch) === key && !q.isLead && !q.isHead);
      const idx = list.indexOf(person);
      const neighbor = list[idx + dir];
      if (idx < 0 || !neighbor) return prev;
      const a = next.indexOf(person);
      const b = next.indexOf(neighbor);
      next[a] = neighbor;
      next[b] = person;
      return { ...prev, people: next };
    });
  }, []);

  const handleReorderPerson = useCallback(
    (movedId: string, targetId: string, where: 'before' | 'after') => {
      if (movedId === targetId) return;
      setData((prev) => {
        const next = prev.people.map((p) => ({ ...p }));
        const mIdx = next.findIndex((p) => p.id === movedId);
        const t = next.find((p) => p.id === targetId);
        if (mIdx < 0 || !t) return prev;
        const [m] = next.splice(mIdx, 1);

        if (t.isLead && where === 'before') {
          m.isLead = true;
          t.isLead = false;
          delete m.reportsTo;
          t.reportsTo = m.name.trim();
        } else {
          m.isLead = false;
          if (t.isLead) m.reportsTo = t.name.trim();
          else if (t.reportsTo) m.reportsTo = t.reportsTo;
          else delete m.reportsTo;
        }

        m.branch = t.branch;
        if (t.col) m.col = t.col;
        else delete m.col;

        const at = next.indexOf(t) + (where === 'after' ? 1 : 0);
        next.splice(at, 0, m);
        return { ...prev, people: next };
      });
    },
    []
  );

  const handleConnectPeople = useCallback((movedId: string, targetId: string) => {
    if (movedId === targetId) return;
    setData((prev) => {
      const next = prev.people.map((p) => ({ ...p }));
      const m = next.find((p) => p.id === movedId);
      const t = next.find((p) => p.id === targetId);
      if (!m || !t) return prev;

      if (!t.isHead) {
        m.branch = t.branch;
        if (t.col) m.col = t.col;
        else delete m.col;
        m.isLead = false;
      }

      m.reportsTo = t.name.trim();
      if (t.reportsTo === m.name.trim()) delete t.reportsTo;
      return { ...prev, people: next };
    });
  }, []);

  const handleMoveToColumn = useCallback((movedId: string, key: MainColumnKey) => {
    setData((prev) => {
      const next = prev.people.map((p) => ({ ...p }));
      const m = next.find((p) => p.id === movedId);
      if (!m) return prev;
      const lead = next.find((q) => q !== m && (q.col || q.branch) === key && q.isLead);
      m.branch = key;
      delete m.col;
      m.isLead = false;
      if (lead) m.reportsTo = lead.name.trim();
      else delete m.reportsTo;
      return { ...prev, people: next };
    });
  }, []);

  const handleDeletePerson = useCallback((personId: string) => {
    setData((prev) => {
      const target = prev.people.find((p) => p.id === personId);
      if (!target || target.isHead) return prev;
      const nm = target.name.trim();
      const next = prev.people
        .filter((p) => p.id !== personId)
        .map((q) => {
          if (q.reportsTo === nm) {
            const copy = { ...q };
            delete copy.reportsTo;
            return copy;
          }
          return q;
        });
      return { ...prev, people: next };
    });
  }, []);

  const handleSavePerson = useCallback(
    (payload: {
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
    }): string | null => {
      const duplicate = people.some(
        (p) =>
          p.id !== payload.existingId &&
          p.name.trim().toLowerCase() === payload.name.toLowerCase()
      );
      if (duplicate) {
        return 'Someone with that name is already on the team.';
      }

      setData((prev) => {
        const next = prev.people.map((p) => ({ ...p }));
        const existing = payload.existingId
          ? next.find((p) => p.id === payload.existingId)
          : undefined;
        const oldName = existing ? existing.name.trim() : null;

        const target: Person = existing ?? {
          id: `${payload.branch || 'design'}-${payload.name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-${Date.now()}`,
          name: payload.name,
          branch: payload.branch || 'design',
          role: payload.role,
          location: payload.location,
          resp: payload.resp,
          tools: payload.tools,
          skills: payload.skills,
          projects: payload.projects,
        };

        target.name = payload.name;
        target.role = payload.role;
        target.location = payload.location;
        target.resp = payload.resp;
        target.tools = payload.tools;
        target.skills = payload.skills;
        target.projects = payload.projects;

        if (!target.isHead && payload.branch) {
          if (!existing || existing.branch !== payload.branch) {
            target.isLead = false;
          }
          target.branch = payload.branch;
          if (payload.branch === 'product') target.col = 'content';
          else delete target.col;
        }

        if (payload.isIntern) target.tag = 'Intern';
        else delete target.tag;

        if (payload.doj) target.doj = payload.doj;
        else delete target.doj;

        if (payload.reportsTo) {
          target.reportsTo = payload.reportsTo;
        } else if (!target.isHead && !target.isLead) {
          const lead = next.find(
            (q) =>
              q !== target &&
              (q.col || q.branch) === (target.col || target.branch) &&
              q.isLead
          );
          if (lead) target.reportsTo = lead.name.trim();
          else delete target.reportsTo;
        } else {
          delete target.reportsTo;
        }

        if (oldName && oldName !== payload.name) {
          next.forEach((q) => {
            if (q.reportsTo === oldName) q.reportsTo = payload.name;
          });
        }

        if (!existing) {
          next.push(target);
        }

        return { ...prev, people: next };
      });

      return null;
    },
    [people]
  );

  /* ---- Project mutations ---- */
  const handleSaveProject = useCallback(
    (payload: {
      existingKey?: string;
      name: string;
      cat: ProjectCategoryKey;
      desc: string;
      memberIds: string[];
    }): string | null => {
      const duplicate = Object.keys(projects).some(
        (k) => k !== payload.existingKey && k.toLowerCase() === payload.name.toLowerCase()
      );
      if (duplicate) {
        return 'That project already exists.';
      }

      setData((prev) => {
        const nextProjects: Record<string, ProjectInfo> = { ...prev.projects };
        if (payload.existingKey) {
          delete nextProjects[payload.existingKey];
        }
        nextProjects[payload.name] = { cat: payload.cat, desc: payload.desc };

        const memberSet = new Set(payload.memberIds);
        const nextPeople = prev.people.map((p) => {
          let pProjects = (p.projects || []).filter(
            (k) => k !== payload.existingKey && k !== payload.name
          );
          if (memberSet.has(p.id)) {
            pProjects = [...pProjects, payload.name];
          }
          return { ...p, projects: pProjects };
        });

        return { people: nextPeople, projects: nextProjects };
      });

      return null;
    },
    [projects]
  );

  const handleDeleteProject = useCallback((projectKey: string) => {
    setData((prev) => {
      const nextProjects = { ...prev.projects };
      delete nextProjects[projectKey];
      const nextPeople = prev.people.map((p) => ({
        ...p,
        projects: (p.projects || []).filter((k) => k !== projectKey),
      }));
      return { people: nextPeople, projects: nextProjects };
    });
  }, []);

  const handleResetTeam = useCallback(() => {
    clearSavedState();
    setModal(null);
    setFormModal(null);
    setCardMenu(null);
    setData({
      people: createInitialPeople(),
      projects: createInitialProjects(),
    });
  }, []);

  /* ---- Floating card menus ---- */
  const openMenuAt = useCallback((anchor: HTMLElement, items: CardMenuItem[]) => {
    const r = anchor.getBoundingClientRect();
    setCardMenu({
      top: r.bottom + window.scrollY + 6,
      left: Math.max(8, r.right + window.scrollX - 170),
      items,
    });
  }, []);

  const handleOpenPersonMenu = useCallback(
    (person: Person, anchor: HTMLElement) => {
      const items: CardMenuItem[] = [
        {
          label: '✎ Edit',
          onSelect: () => setFormModal({ type: 'person', intern: false, existing: person }),
        },
      ];
      if (!person.isHead && !person.isLead) {
        items.push({
          label: '↑ Move up',
          onSelect: () => handleStepPerson(person.id, -1),
        });
        items.push({
          label: '↓ Move down',
          onSelect: () => handleStepPerson(person.id, 1),
        });
      }
      if (!person.isHead) {
        items.push({
          label: '🗑 Delete',
          danger: true,
          confirm: `Click again to delete ${person.name.trim()}`,
          onSelect: () => handleDeletePerson(person.id),
        });
      }
      openMenuAt(anchor, items);
    },
    [handleDeletePerson, handleStepPerson, openMenuAt]
  );

  const handleOpenProjectMenu = useCallback(
    (projectKey: string, anchor: HTMLElement) => {
      openMenuAt(anchor, [
        {
          label: '✎ Edit',
          onSelect: () => setFormModal({ type: 'project', existingKey: projectKey }),
        },
        {
          label: '🗑 Delete',
          danger: true,
          confirm: `Click again to delete ${projectKey}`,
          onSelect: () => handleDeleteProject(projectKey),
        },
      ]);
    },
    [handleDeleteProject, openMenuAt]
  );

  return (
    <>
      <div className="wrap">
        <div className="hero">
          <div className="eyebrow">Xerago · Strategy &amp; Design</div>
          <h1>
            Who does <em>what</em>,
            <br />
            and who they work with.
          </h1>
          <p>
            A map of the Strategy &amp; Design team and the work it runs. Click any card to open a
            person&apos;s responsibility, skills and tools — or switch tabs for joining dates,
            projects and the tool stack.
          </p>
        </div>

        <div className="tabs" role="tablist" aria-label="Switch view">
          <button
            className="tab"
            type="button"
            role="tab"
            id="tab-team"
            aria-controls="view-team"
            aria-selected={activeView === 'team'}
            onClick={() => setActiveView('team')}
          >
            Team <span className="count">{people.length}</span>
          </button>

          <button
            className="tab"
            type="button"
            role="tab"
            id="tab-projects"
            aria-controls="view-projects"
            aria-selected={activeView === 'projects'}
            onClick={() => setActiveView('projects')}
          >
            Projects <span className="count">{projectKeys.length}</span>
          </button>

          <button
            className="tab"
            type="button"
            role="tab"
            id="tab-dates"
            aria-controls="view-dates"
            aria-selected={activeView === 'dates'}
            onClick={() => setActiveView('dates')}
          >
            Date of Joining <span className="count">{datesCount}</span>
          </button>

          <button
            className="tab"
            type="button"
            role="tab"
            id="tab-tools"
            aria-controls="view-tools"
            aria-selected={activeView === 'tools'}
            onClick={() => setActiveView('tools')}
          >
            Tools <span className="count">{toolKeys.length}</span>
          </button>
        </div>

        {activeView === 'team' && (
          <TeamView
            people={people}
            onSelectPerson={openPerson}
            onOpenPersonMenu={handleOpenPersonMenu}
            onAddEmployee={() => setFormModal({ type: 'person', intern: false })}
            onAddIntern={() => setFormModal({ type: 'person', intern: true })}
            onResetTeam={handleResetTeam}
            onReorderPerson={handleReorderPerson}
            onConnectPeople={handleConnectPeople}
            onMoveToColumn={handleMoveToColumn}
          />
        )}

        {activeView === 'projects' && (
          <ProjectsView
            people={people}
            projects={projects}
            projectKeys={projectKeys}
            onSelectProject={openProject}
            onSelectPerson={openPerson}
            onAddProject={() => setFormModal({ type: 'project' })}
            onOpenProjectMenu={handleOpenProjectMenu}
          />
        )}

        {activeView === 'dates' && <DatesView people={people} onSelectPerson={openPerson} />}

        {activeView === 'tools' && (
          <ToolsView
            people={people}
            toolKeys={toolKeys}
            toolMax={toolMax}
            onSelectTool={openTool}
          />
        )}

        <footer>
          {people.length} people · {BRANCH_ORDER.length} functions · {projectKeys.length} projects ·{' '}
          {skillCount} skills · {toolKeys.length} tools
        </footer>
      </div>

      <CardMenu menu={cardMenu} onClose={() => setCardMenu(null)} />

      <DetailModal
        modal={modal}
        people={people}
        projects={projects}
        onClose={closeModal}
        onSelectPerson={(person) => openPerson(person)}
        onSelectProject={(projectKey) => openProject(projectKey)}
        onSelectTool={(toolKey) => openTool(toolKey)}
      />

      <FormModal
        form={formModal}
        people={people}
        projects={projects}
        projectKeys={projectKeys}
        onClose={closeFormModal}
        onSavePerson={handleSavePerson}
        onSaveProject={handleSaveProject}
      />
    </>
  );
}
