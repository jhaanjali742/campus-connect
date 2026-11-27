import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';

export default function ClassSchedule() {
  const { data, currentUser } = useCampus();
  const schedule = data.academics.schedule;
  const [selectedDay, setSelectedDay] = useState(schedule[0]?.day || 'Monday');

  const activeDay = schedule.find((d) => d.day === selectedDay) || schedule[0];

  return (
    <div className="cc-card p-4">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
        <div>
          <h4 className="fw-bold mb-1">
            <i className="bi bi-clock-history text-primary me-2"></i>Weekly Class Timetable
          </h4>
          <p className="text-muted small mb-0">
            {currentUser.semester} · {currentUser.branch}
          </p>
          <span className="text-muted" style={{ fontSize: '0.72rem' }}>
            Sample timetable · confirm against your official section schedule
          </span>
        </div>

        <div className="btn-group flex-wrap">
          {schedule.map((item) => (
            <button
              key={item.day}
              type="button"
              className={`btn btn-sm ${
                selectedDay === item.day ? 'btn-primary' : 'btn-outline-secondary'
              }`}
              onClick={() => setSelectedDay(item.day)}
            >
              {item.day}
            </button>
          ))}
        </div>
      </div>

      <div className="row g-3">
        {activeDay?.slots.map((slot, idx) => (
          <div key={`${slot.code}-${idx}`} className="col-md-6">
            <div className="border rounded-3 p-3 h-100 d-flex justify-content-between align-items-center bg-light bg-opacity-50">
              <div>
                <div className="text-primary fw-bold small mb-1">
                  <i className="bi bi-alarm me-1"></i>
                  {slot.time}
                </div>
                <h6 className="fw-bold mb-1">{slot.subject}</h6>
                <div className="small text-muted">
                  {slot.faculty} · <span className="fw-semibold text-dark">{slot.room}</span>
                </div>
              </div>
              <span className="badge text-bg-dark">{slot.code}</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
