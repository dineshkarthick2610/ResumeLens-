import { Menu } from 'lucide-react';
import { WorkspaceView } from '../types';

interface TopBarProps {
  activeView: WorkspaceView;
  onOpenMobileMenu: () => void;
  primaryActionLabel: string;
  onPrimaryAction: () => void;
  primaryActionDisabled?: boolean;
}

const VIEW_TITLES: Record<WorkspaceView, string> = {
  analyzer: 'Resume Analyzer',
  jobs: 'Job Portal',
  showcase: 'Skill Showcase',
  applications: 'Applications',
};

export function TopBar({
  activeView,
  onOpenMobileMenu,
  primaryActionLabel,
  onPrimaryAction,
  primaryActionDisabled,
}: TopBarProps) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-slate-200 bg-white px-5 py-3.5 lg:px-8">
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          className="lg:hidden rounded-md p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700"
          aria-label="Open navigation menu"
        >
          <Menu className="h-5 w-5" />
        </button>

        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-sm min-w-0">
          <span className="text-slate-500 whitespace-nowrap shrink-0">Workspace</span>
          <span className="text-slate-300" aria-hidden="true">
            /
          </span>
          <h1 className="font-display font-semibold text-slate-900 truncate">
            {VIEW_TITLES[activeView]}
          </h1>
        </nav>
      </div>

      <button
        type="button"
        onClick={onPrimaryAction}
        disabled={primaryActionDisabled}
        className="rounded-md bg-blue-700 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-2"
      >
        {primaryActionLabel}
      </button>
    </header>
  );
}
