import React from 'react';
import { useCampus } from '../../context/CampusContext';

export default function Navbar() {
  const { currentUser, logout, resetDemoData } = useCampus();

  const roleBadgeMap = {
    student: { label: 'Student Portal', cls: 'text-bg-primary' },
    parent: { label: 'Parent Digest', cls: 'text-bg-success' },
    authority: { label: 'College Authority', cls: 'text-bg-dark' },
  };
  const badge = roleBadgeMap[currentUser?.role] || roleBadgeMap.student;

  return (
    <header className="cc-topbar">
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-2">
        <div className="d-flex align-items-center gap-2">
          <span className="cc-brand-badge">
            <i className="bi bi-compass-fill"></i>
          </span>
          <div>
            <div className="d-flex align-items-center gap-2">
              <span className="fw-bold brand-font fs-5" style={{ letterSpacing: '-0.02em' }}>
                Campus<span style={{ color: '#06b6d4' }}>Connect</span>
              </span>
              <span className={`badge rounded-pill ${badge.cls}`}>{badge.label}</span>
            </div>
            <div className="cc-live-tag">
              <span className="cc-pulse-dot"></span>
              {currentUser?.campus || 'Campus workspace'}
            </div>
          </div>
        </div>

        <div className="d-flex align-items-center gap-2">
          {currentUser?.role === 'student' && (
            <span className="cc-xp-badge">
              <i className="bi bi-lightning-charge-fill me-1"></i>
              {currentUser.campusPoints || 0} CampusXP
            </span>
          )}

          <div className="d-none d-md-flex flex-column text-end me-1">
            <span className="fw-semibold small">{currentUser?.name}</span>
            <span className="text-muted" style={{ fontSize: '0.72rem' }}>
              {currentUser?.branch
                ? `${currentUser.semester} · ${currentUser.branch}`
                : currentUser?.rollNo ||
                currentUser?.designation ||
                `${currentUser?.relation} of ${currentUser?.wardName}`}
            </span>
          </div>

          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            title="Reset all demo changes back to seed JSON"
            onClick={resetDemoData}
            style={{ borderRadius: 10 }}
          >
            <i className="bi bi-arrow-counterclockwise me-1"></i>
            <span className="d-none d-sm-inline">Reset</span>
          </button>

          <button
            type="button"
            className="btn btn-sm btn-outline-danger"
            onClick={logout}
            style={{ borderRadius: 10 }}
          >
            <i className="bi bi-box-arrow-right me-1"></i>
            Switch / Logout
          </button>
        </div>
      </div>
    </header>
  );
}
