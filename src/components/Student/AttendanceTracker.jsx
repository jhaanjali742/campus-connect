import React from 'react';
import { useCampus } from '../../context/CampusContext';
import { calcAttendancePct, getAttendanceMargin, getOverallAttendance } from '../../utils/helpers';

export default function AttendanceTracker() {
  const { data, currentUser } = useCampus();
  const subjects = data.academics.attendance[currentUser.id] || [];
  const overall = getOverallAttendance(subjects);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="cc-card p-4 cc-animate-in">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h4 className="fw-bold mb-1">Attendance Tracker &amp; 75% Margin Predictor</h4>
            <p className="text-muted small mb-0">
              Official attendance is updated exclusively by College Authority and reflected live here and in your Parent&apos;s Digest.
            </p>
          </div>
          <div className="text-end">
            <div className="fs-3 fw-bold text-primary">{overall.percentage}%</div>
            <span className="badge text-bg-light border">
              {overall.attended} / {overall.total} Total Lectures
            </span>
          </div>
        </div>
      </div>

      <div className="row g-3 cc-stagger-list">
        {subjects.map((sub) => {
          const pct = calcAttendancePct(sub.attended, sub.total);
          const margin = getAttendanceMargin(sub.attended, sub.total);

          return (
            <div key={sub.code} className="col-md-6 cc-animate-in">
              <div className="cc-card p-4 h-100">
                <div className="d-flex justify-content-between align-items-start mb-2">
                  <div>
                    <span className="badge text-bg-primary bg-opacity-10 text-primary mb-1">
                      {sub.code}
                    </span>
                    <h5 className="fw-bold mb-0">{sub.subject}</h5>
                    <small className="text-muted">{sub.faculty}</small>
                  </div>
                  <div className="text-end">
                    <div className={`fs-4 fw-bold text-${margin.badge === 'warning' ? 'warning' : margin.badge}`}>
                      {pct}%
                    </div>
                    <small className="text-muted">
                      {sub.attended} / {sub.total}
                    </small>
                  </div>
                </div>

                <div className="progress my-3" style={{ height: 10 }}>
                  <div
                    className={`progress-bar bg-${margin.badge}`}
                    role="progressbar"
                    style={{ width: `${Math.min(100, pct)}%` }}
                  ></div>
                </div>

                <div className="d-flex justify-content-between align-items-center">
                  <span className={`badge text-bg-${margin.badge} px-3 py-2`}>
                    <i className="bi bi-info-circle me-1"></i>
                    {margin.text}
                  </span>
                  <small className="text-muted">{sub.lastUpdated}</small>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
