import { useMemo, useState } from 'react';
import { Trash2 } from 'lucide-react';
import { ApplicationRecord, ApplicationStatus } from '../types';
import { formatShortDate } from '../utils/skillMatch';

interface ApplicationsViewProps {
  applications: ApplicationRecord[];
  onUpdateStatus: (jobId: string, status: ApplicationStatus) => void;
  onRemoveApplication: (jobId: string) => void;
  onBrowseJobs: () => void;
}

const STATUS_OPTIONS: ApplicationStatus[] = [
  'Saved',
  'Applied',
  'Technical Screen',
  'Final Round',
  'Offer',
];

function statusTextTone(status: ApplicationStatus): string {
  if (status === 'Offer') return 'text-emerald-700';
  if (status === 'Final Round' || status === 'Technical Screen') return 'text-blue-700';
  if (status === 'Applied') return 'text-slate-900';
  return 'text-slate-500';
}

export function ApplicationsView({
  applications,
  onUpdateStatus,
  onRemoveApplication,
  onBrowseJobs,
}: ApplicationsViewProps) {
  const [statusFilter, setStatusFilter] = useState<'All' | ApplicationStatus>('All');

  const filtered = useMemo(() => {
    if (statusFilter === 'All') return applications;
    return applications.filter((app) => app.status === statusFilter);
  }, [applications, statusFilter]);

  const counts = useMemo(() => {
    const applied = applications.filter((a) => a.status !== 'Saved').length;
    const interviewing = applications.filter(
      (a) => a.status === 'Technical Screen' || a.status === 'Final Round'
    ).length;
    const saved = applications.filter((a) => a.status === 'Saved').length;
    return { total: applications.length, applied, interviewing, saved };
  }, [applications]);

  return (
    <div className="mx-auto max-w-[1280px] space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h2 className="font-display text-2xl font-bold tracking-tight text-slate-900">
            Applications Pipeline
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Track saved opportunities, submitted applications, and interview progress across roles.
          </p>
        </div>
      </div>

      {/* Compact Pipeline Summary Strip */}
      <div className="grid grid-cols-2 gap-4 rounded-lg border border-slate-200 bg-white p-5 sm:grid-cols-4">
        <div>
          <p className="text-xs text-slate-500">Tracked Roles</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {counts.total}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Submitted</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-900 tabular-nums">
            {counts.applied}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Active Interviews</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-blue-700 tabular-nums">
            {counts.interviewing}
          </p>
        </div>
        <div>
          <p className="text-xs text-slate-500">Saved for Later</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-slate-700 tabular-nums">
            {counts.saved}
          </p>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-1 rounded-lg bg-slate-200/70 p-1 w-fit">
        {(['All', ...STATUS_OPTIONS] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setStatusFilter(tab)}
            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
              statusFilter === tab
                ? 'bg-white text-slate-900 shadow-xs'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-lg border border-slate-200 bg-white p-10 text-center">
          <p className="font-display text-base font-semibold text-slate-900">
            {applications.length === 0
              ? 'No roles tracked yet'
              : 'No applications match this status filter'}
          </p>
          <p className="mt-1 text-sm text-slate-600">
            {applications.length === 0
              ? 'Save or apply to roles from the Job Portal to monitor your pipeline here.'
              : 'Select All or another pipeline stage above.'}
          </p>
          {applications.length === 0 && (
            <button
              type="button"
              onClick={onBrowseJobs}
              className="mt-4 rounded-md bg-blue-700 px-4 py-2 text-xs font-medium text-white hover:bg-blue-800"
            >
              Browse Job Portal
            </button>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-xs font-medium text-slate-500">
                <th className="px-5 py-3">Role & Company</th>
                <th className="px-4 py-3">Compensation</th>
                <th className="px-4 py-3 text-right">Match</th>
                <th className="px-4 py-3">Stage</th>
                <th className="px-4 py-3">Updated</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 text-sm">
              {filtered.map((app) => (
                <tr key={app.jobId} className="hover:bg-slate-50/70 transition-colors">
                  <td className="px-5 py-3.5 max-w-md">
                    <p className="font-medium text-slate-900">{app.jobTitle}</p>
                    <p className="text-xs text-slate-500">
                      {app.company} · {app.workMode}
                    </p>
                    {app.pitchNote && (
                      <p className="mt-1 text-xs text-slate-600 line-clamp-1">
                        Note: {app.pitchNote}
                      </p>
                    )}
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-700 tabular-nums whitespace-nowrap">
                    {app.salaryRange}
                  </td>
                  <td className="px-4 py-3.5 text-right font-mono text-xs font-semibold text-slate-900 tabular-nums whitespace-nowrap">
                    {app.matchScore !== null ? `${app.matchScore}%` : '—'}
                  </td>
                  <td className="px-4 py-3.5 whitespace-nowrap">
                    <select
                      aria-label={`Update application stage for ${app.jobTitle}`}
                      value={app.status}
                      onChange={(e) =>
                        onUpdateStatus(app.jobId, e.target.value as ApplicationStatus)
                      }
                      className={`rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium focus:border-blue-700 focus:outline-none ${statusTextTone(app.status)}`}
                    >
                      {STATUS_OPTIONS.map((opt) => (
                        <option key={opt} value={opt} className="text-slate-900">
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 py-3.5 font-mono text-xs text-slate-500 tabular-nums whitespace-nowrap">
                    {formatShortDate(app.updatedAt)}
                  </td>
                  <td className="px-4 py-3.5 text-right whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => onRemoveApplication(app.jobId)}
                      className="rounded-md p-1.5 text-slate-400 hover:bg-slate-100 hover:text-red-700"
                      aria-label={`Remove ${app.jobTitle}`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
