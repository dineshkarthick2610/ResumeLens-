import { Briefcase, FileSearch, FolderGit2, Layers, X } from 'lucide-react';
import { ResumeAnalysis, WorkspaceView } from '../types';

interface SidebarProps {
  activeView: WorkspaceView;
  onSelectView: (view: WorkspaceView) => void;
  analysis: ResumeAnalysis | null;
  applicationCount: number;
  jobCount: number;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

const NAV_ITEMS: Array<{
  id: WorkspaceView;
  label: string;
  icon: typeof FileSearch;
}> = [
  { id: 'analyzer', label: 'Resume Analyzer', icon: FileSearch },
  { id: 'jobs', label: 'Job Portal', icon: Briefcase },
  { id: 'showcase', label: 'Skill Showcase', icon: FolderGit2 },
  { id: 'applications', label: 'Applications', icon: Layers },
];

export function Sidebar({
  activeView,
  onSelectView,
  analysis,
  applicationCount,
  jobCount,
  mobileOpen,
  onCloseMobile,
}: SidebarProps) {
  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white border-r border-slate-200 px-4 py-5">
      <div>
        <div className="flex items-center justify-between px-2 pb-6">
          <a
            href="#top"
            onClick={(e) => {
              e.preventDefault();
              onSelectView('analyzer');
              onCloseMobile();
            }}
            className="font-display text-lg font-bold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            ResumeLens
          </a>
          <button
            type="button"
            onClick={onCloseMobile}
            className="lg:hidden rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close navigation menu"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <nav className="space-y-1" aria-label="Workspace navigation">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activeView === item.id;
            const countLabel =
              item.id === 'jobs'
                ? String(jobCount)
                : item.id === 'applications' && applicationCount > 0
                  ? String(applicationCount)
                  : null;

            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onSelectView(item.id);
                  onCloseMobile();
                }}
                className={`flex w-full items-center justify-between rounded-md px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 ${
                  isActive
                    ? 'bg-slate-900 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="flex items-center gap-3">
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{item.label}</span>
                </span>
                {countLabel !== null && (
                  <span
                    className={`font-mono text-xs tabular-nums ${
                      isActive ? 'text-slate-300' : 'text-slate-400'
                    }`}
                  >
                    {countLabel}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
      </div>

      <div className="border-t border-slate-200 pt-4 px-2">
        <p className="text-xs font-medium text-slate-500">Active Resume Profile</p>
        {analysis ? (
          <div className="mt-2 space-y-1">
            <p className="text-sm font-semibold text-slate-900 truncate">
              {analysis.candidateName}
            </p>
            <p className="text-xs text-slate-500 truncate">{analysis.currentTitle}</p>
            <p className="font-mono text-xs text-slate-700 tabular-nums pt-1">
              Readiness: {analysis.overallScore}/100 · {analysis.extractedSkills.length} skills
            </p>
          </div>
        ) : (
          <p className="mt-1.5 text-xs text-slate-500 leading-relaxed">
            No resume analyzed yet. Upload or load a sample resume to unlock job matching.
          </p>
        )}
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden lg:block w-[248px] shrink-0 h-screen sticky top-0">
        {navContent}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-900/40"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative z-10 w-[264px] max-w-[85vw] h-full">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
