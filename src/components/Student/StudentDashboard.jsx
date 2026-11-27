import React from 'react';
import { useCampus } from '../../context/CampusContext';
import { getOverallAttendance, getAttendanceMargin, formatShortDate } from '../../utils/helpers';

export default function StudentDashboard({ onNavigate }) {
  const { data, currentUser } = useCampus();
  const subjects = data.academics.attendance[currentUser.id] || [];
  const overall = getOverallAttendance(subjects);
  const pendingAssignments = data.academics.assignments.filter(
    (a) => !a.completedBy.includes(currentUser.id)
  );
  const freebies = data.pulse.freebies.slice(0, 2);
  const library = data.pulse.facilities.find((f) => f.id === 'fac-lib');
  const cafe = data.pulse.facilities.find((f) => f.id === 'fac-cafe');

  return (
    <div className="d-flex flex-column gap-4">
      {/* Hero Banner */}
      <div className="cc-gradient-banner p-4 cc-animate-in">
        <div className="row align-items-center g-3">
          <div className="col-md-8">
            <span className="badge bg-white bg-opacity-25 text-white mb-2">
              {currentUser.semester} · {currentUser.branch}
            </span>
            <h2 className="fw-bold mb-1">Welcome back, {currentUser.name.split(' ')[0]}!</h2>
            <p className="mb-0 opacity-75">
              {currentUser.campus} · {pendingAssignments.length} pending assignment
              {pendingAssignments.length === 1 ? '' : 's'}
            </p>
          </div>
          <div className="col-md-4 text-md-end">
            <button
              type="button"
              className="btn btn-light fw-semibold text-primary me-2 mb-2 mb-md-0"
              onClick={() => onNavigate('pulse')}
            >
              <i className="bi bi-broadcast me-1"></i> Live Campus Pulse
            </button>
          </div>
        </div>
      </div>

      {/* KPI Row */}
      <div className="row g-3 cc-stagger-list">
        <div className="col-sm-6 col-xl-3 cc-animate-in">
          <div className="cc-card cc-card-hover p-3 h-100" onClick={() => onNavigate('attendance')} style={{ cursor: 'pointer' }}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className="text-muted small fw-semibold">Overall Attendance</span>
              <span className="cc-stat-icon bg-primary bg-opacity-10 text-primary">
                <i className="bi bi-calendar2-check-fill"></i>
              </span>
            </div>
            <h3 className="fw-bold mb-1">{overall.percentage}%</h3>
            <small className={overall.percentage >= 75 ? 'text-success fw-semibold' : 'text-danger fw-semibold'}>
              {overall.attended}/{overall.total} classes · {overall.percentage >= 75 ? 'Eligible for Exams' : 'Below 75% Rule'}
            </small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3 cc-animate-in">
          <div className="cc-card cc-card-hover p-3 h-100" onClick={() => onNavigate('assignments')} style={{ cursor: 'pointer' }}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className="text-muted small fw-semibold">Pending Tasks</span>
              <span className="cc-stat-icon bg-warning bg-opacity-10 text-warning">
                <i className="bi bi-list-check"></i>
              </span>
            </div>
            <h3 className="fw-bold mb-1">{pendingAssignments.length}</h3>
            <small className="text-muted">
              Next due:{' '}
              {pendingAssignments[0] ? formatShortDate(pendingAssignments[0].dueDate) : 'All clear!'}
            </small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3 cc-animate-in">
          <div className="cc-card cc-card-hover p-3 h-100" onClick={() => onNavigate('pulse')} style={{ cursor: 'pointer' }}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className="text-muted small fw-semibold">Library Seats Now</span>
              <span className="cc-stat-icon bg-info bg-opacity-10 text-info">
                <i className="bi bi-book-half"></i>
              </span>
            </div>
            <h3 className="fw-bold mb-1">{library?.seatsFree ?? '--'} free</h3>
            <small className="text-muted">
              Status: <strong>{library?.status}</strong> · {library?.lastUpdated}
            </small>
          </div>
        </div>

        <div className="col-sm-6 col-xl-3 cc-animate-in">
          <div className="cc-card cc-card-hover p-3 h-100" onClick={() => onNavigate('insights')} style={{ cursor: 'pointer' }}>
            <div className="d-flex justify-content-between align-items-start mb-2">
              <span className="text-muted small fw-semibold">CampusXP Vault</span>
              <span className="cc-stat-icon bg-success bg-opacity-10 text-success">
                <i className="bi bi-award-fill"></i>
              </span>
            </div>
            <h3 className="fw-bold mb-1">{currentUser.campusPoints || 0} XP</h3>
            <small className="text-muted">Upload PYQs &amp; notes to unlock more</small>
          </div>
        </div>
      </div>

      {/* Live Pulse Preview + Attendance Smart Advisor */}
      <div className="row g-4">
        <div className="col-lg-7 cc-animate-in-delay-2">
          <div className="cc-card p-4 h-100">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">
                <i className="bi bi-graph-up-arrow text-primary me-2"></i>
                Smart Attendance Margin (75% Rule)
              </h5>
              <button className="btn btn-sm btn-outline-primary" onClick={() => onNavigate('attendance')}>
                Full Breakdown
              </button>
            </div>
            <div className="d-flex flex-column gap-3">
              {subjects.map((sub) => {
                const pct = Math.round((sub.attended / sub.total) * 1000) / 10;
                const margin = getAttendanceMargin(sub.attended, sub.total);
                return (
                  <div key={sub.code} className="border rounded-3 p-3">
                    <div className="d-flex justify-content-between align-items-center mb-1">
                      <span className="fw-semibold">
                        <span className="badge text-bg-light border me-2">{sub.code}</span>
                        {sub.subject}
                      </span>
                      <span className={`badge text-bg-${margin.badge}`}>{pct}%</span>
                    </div>
                    <div className="progress mb-2" style={{ height: 7 }}>
                      <div
                        className={`progress-bar bg-${margin.badge}`}
                        style={{ width: `${Math.min(100, pct)}%` }}
                      ></div>
                    </div>
                    <div className="d-flex justify-content-between small text-muted">
                      <span>{margin.text}</span>
                      <span>Updated: {sub.lastUpdated}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="col-lg-5 d-flex flex-column gap-4 cc-animate-in-delay-3">
          {/* Live Food & Facility Snapshot */}
          <div className="cc-card p-4">
            <div className="d-flex justify-content-between align-items-center mb-3">
              <h5 className="fw-bold mb-0">
                <i className="bi bi-fire text-danger me-2"></i>Happening Right Now
              </h5>
              <button className="btn btn-sm btn-outline-secondary" onClick={() => onNavigate('pulse')}>
                Open Pulse
              </button>
            </div>

            {cafe && (
              <div className="alert alert-light border d-flex justify-content-between align-items-center py-2 mb-3">
                <div>
                  <div className="fw-semibold small">{cafe.name}</div>
                  <small className="text-muted">{cafe.waitTime} ({cafe.occupancy}% full)</small>
                </div>
                <span className={`badge ${cafe.status === 'Packed' ? 'text-bg-danger' : 'text-bg-success'}`}>
                  {cafe.status}
                </span>
              </div>
            )}

            <div className="d-flex flex-column gap-2">
              {freebies.map((f) => (
                <div key={f.id} className="p-2 rounded-3 bg-warning bg-opacity-10 border border-warning border-opacity-25">
                  <div className="fw-semibold small text-dark">
                    <i className="bi bi-gift-fill text-warning me-1"></i> {f.title}
                  </div>
                  <div className="text-muted" style={{ fontSize: '0.78rem' }}>
                    {f.location} · {f.quantityLeft} · {f.postedAt}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Official Announcements */}
          <div className="cc-card p-4">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-megaphone-fill text-primary me-2"></i>Official Announcements
            </h5>
            <div className="d-flex flex-column gap-2">
              {data.academics.announcements.slice(0, 3).map((ann) => (
                <div key={ann.id} className="border-start border-3 border-primary ps-3 py-1">
                  <div className="d-flex align-items-center gap-2">
                    <span className="fw-semibold small">{ann.title}</span>
                    {ann.urgent && <span className="badge text-bg-danger">Urgent</span>}
                  </div>
                  <p className="text-muted small mb-1">{ann.body}</p>
                  <span className="text-muted" style={{ fontSize: '0.72rem' }}>
                    {ann.author} · {ann.date}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
