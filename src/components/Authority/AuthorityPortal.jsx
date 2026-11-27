import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';
import { calcAttendancePct, getOverallAttendance } from '../../utils/helpers';

export default function AuthorityPortal() {
  const {
    data,
    currentUser,
    markAttendance,
    setSubjectAttendance,
    addAnnouncement,
    addAssignment,
    removeConfession,
  } = useCampus();

  const students = data.users.filter((u) => u.role === 'student');
  const [selectedStudentId, setSelectedStudentId] = useState(students[0]?.id || 'stu-101');

  // Announcement form state
  const [annTitle, setAnnTitle] = useState('');
  const [annBody, setAnnBody] = useState('');
  const [annCategory, setAnnCategory] = useState('Exam');
  const [annUrgent, setAnnUrgent] = useState(true);

  // Assignment form state
  const [asgSubject, setAsgSubject] = useState('Database Management Systems');
  const [asgCode, setAsgCode] = useState('CS501');
  const [asgTitle, setAsgTitle] = useState('');
  const [asgDue, setAsgDue] = useState('2026-12-12');
  const [asgPriority, setAsgPriority] = useState('High');

  const selectedStudent = students.find((s) => s.id === selectedStudentId) || students[0];
  const studentSubjects = data.academics.attendance[selectedStudentId] || [];
  const overall = getOverallAttendance(studentSubjects);

  const handlePublishAnnouncement = (e) => {
    e.preventDefault();
    if (!annTitle.trim() || !annBody.trim()) return;
    addAnnouncement({
      title: annTitle.trim(),
      body: annBody.trim(),
      category: annCategory,
      urgent: annUrgent,
    });
    setAnnTitle('');
    setAnnBody('');
  };

  const handleCreateAssignment = (e) => {
    e.preventDefault();
    if (!asgTitle.trim()) return;
    addAssignment({
      subject: asgSubject,
      code: asgCode,
      title: asgTitle.trim(),
      dueDate: asgDue,
      priority: asgPriority,
    });
    setAsgTitle('');
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Authority Header */}
      <div className="cc-gradient-banner p-4 cc-animate-in">
        <span className="badge bg-white bg-opacity-25 text-white mb-2">
          {currentUser.employeeId} · {currentUser.department}
        </span>
        <h3 className="fw-bold mb-1">{currentUser.name} — College Authority Console</h3>
        <p className="mb-0 opacity-75">
          Update official student attendance, broadcast college notices, post assignments, and oversee anonymous support guardrails.
        </p>
      </div>

      {/* Live Attendance Updater */}
      <div className="cc-card p-4 cc-animate-in-delay-1">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3 mb-4">
          <div>
            <h4 className="fw-bold mb-1">
              <i className="bi bi-person-check-fill text-primary me-2"></i>Live Attendance Register
            </h4>
            <p className="text-muted small mb-0">
              Every click updates the student&apos;s tracker and their parent&apos;s plain-text digest immediately.
            </p>
          </div>

          <div className="d-flex align-items-center gap-2">
            <label className="small fw-semibold text-muted">Select Student:</label>
            <select
              className="form-select w-auto"
              value={selectedStudentId}
              onChange={(e) => setSelectedStudentId(e.target.value)}
            >
              {students.map((stu) => (
                <option key={stu.id} value={stu.id}>
                  {stu.name} ({stu.rollNo})
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="alert alert-light border d-flex flex-wrap justify-content-between align-items-center mb-3">
          <div>
            <strong>{selectedStudent?.name}</strong> · {selectedStudent?.rollNo} · {selectedStudent?.branch}
          </div>
          <div>
            Overall Attendance:{' '}
            <span className={`badge ${overall.percentage >= 75 ? 'text-bg-success' : 'text-bg-danger'} fs-6`}>
              {overall.percentage}% ({overall.attended}/{overall.total})
            </span>
          </div>
        </div>

        <div className="table-responsive">
          <table className="table align-middle">
            <thead className="table-light">
              <tr>
                <th>Code &amp; Subject</th>
                <th>Attended / Total</th>
                <th>Current %</th>
                <th>Quick Mark Lecture</th>
                <th>Direct Correction</th>
              </tr>
            </thead>
            <tbody>
              {studentSubjects.map((sub) => {
                const pct = calcAttendancePct(sub.attended, sub.total);
                return (
                  <tr key={sub.code}>
                    <td>
                      <div className="fw-semibold">
                        <span className="badge text-bg-light border me-2">{sub.code}</span>
                        {sub.subject}
                      </div>
                      <small className="text-muted">Updated: {sub.lastUpdated}</small>
                    </td>
                    <td className="fw-semibold">
                      {sub.attended} / {sub.total}
                    </td>
                    <td>
                      <span className={`badge ${pct >= 75 ? 'text-bg-success' : 'text-bg-danger'}`}>
                        {pct}%
                      </span>
                    </td>
                    <td>
                      <div className="d-flex gap-2">
                        <button
                          type="button"
                          className="btn btn-sm btn-success"
                          onClick={() => markAttendance(selectedStudentId, sub.code, true)}
                        >
                          <i className="bi bi-check-lg me-1"></i>Present
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-danger"
                          onClick={() => markAttendance(selectedStudentId, sub.code, false)}
                        >
                          <i className="bi bi-x-lg me-1"></i>Absent
                        </button>
                      </div>
                    </td>
                    <td>
                      <div className="d-flex align-items-center gap-1" style={{ maxWidth: 160 }}>
                        <input
                          type="number"
                          min="0"
                          max={sub.total}
                          className="form-control form-control-sm"
                          value={sub.attended}
                          onChange={(e) =>
                            setSubjectAttendance(selectedStudentId, sub.code, e.target.value, sub.total)
                          }
                          aria-label="Attended classes"
                        />
                        <span>/</span>
                        <input
                          type="number"
                          min="1"
                          className="form-control form-control-sm"
                          value={sub.total}
                          onChange={(e) =>
                            setSubjectAttendance(selectedStudentId, sub.code, sub.attended, e.target.value)
                          }
                          aria-label="Total classes"
                        />
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Announcements + Assignments Row */}
      <div className="row g-4">
        <div className="col-lg-6">
          <div className="cc-card p-4 h-100">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-megaphone-fill text-primary me-2"></i>Broadcast Official Notice
            </h5>
            <form onSubmit={handlePublishAnnouncement}>
              <div className="mb-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Notice headline (e.g. Lab Evaluation Schedule)"
                  value={annTitle}
                  onChange={(e) => setAnnTitle(e.target.value)}
                />
              </div>
              <div className="mb-2">
                <textarea
                  rows="3"
                  className="form-control"
                  placeholder="Write clear instructions for students and parents..."
                  value={annBody}
                  onChange={(e) => setAnnBody(e.target.value)}
                ></textarea>
              </div>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="d-flex align-items-center gap-3">
                  <select
                    className="form-select form-select-sm w-auto"
                    value={annCategory}
                    onChange={(e) => setAnnCategory(e.target.value)}
                  >
                    <option>Exam</option>
                    <option>Event</option>
                    <option>Facility</option>
                    <option>General</option>
                  </select>
                  <div className="form-check">
                    <input
                      type="checkbox"
                      id="urgentNoticeCheck"
                      className="form-check-input"
                      checked={annUrgent}
                      onChange={(e) => setAnnUrgent(e.target.checked)}
                    />
                    <label htmlFor="urgentNoticeCheck" className="form-check-label small">
                      Mark Urgent
                    </label>
                  </div>
                </div>
                <button type="submit" className="btn btn-primary btn-sm fw-semibold">
                  Publish Notice
                </button>
              </div>
            </form>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="cc-card p-4 h-100">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-file-earmark-plus-fill text-success me-2"></i>Assign New Task / Deadline
            </h5>
            <form onSubmit={handleCreateAssignment}>
              <div className="row g-2 mb-2">
                <div className="col-4">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Code"
                    value={asgCode}
                    onChange={(e) => setAsgCode(e.target.value)}
                  />
                </div>
                <div className="col-8">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Subject Name"
                    value={asgSubject}
                    onChange={(e) => setAsgSubject(e.target.value)}
                  />
                </div>
              </div>
              <div className="mb-2">
                <input
                  type="text"
                  className="form-control"
                  placeholder="Assignment title..."
                  value={asgTitle}
                  onChange={(e) => setAsgTitle(e.target.value)}
                />
              </div>
              <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div className="d-flex gap-2">
                  <input
                    type="date"
                    className="form-control form-control-sm"
                    value={asgDue}
                    onChange={(e) => setAsgDue(e.target.value)}
                  />
                  <select
                    className="form-select form-select-sm"
                    value={asgPriority}
                    onChange={(e) => setAsgPriority(e.target.value)}
                  >
                    <option>High</option>
                    <option>Medium</option>
                    <option>Low</option>
                  </select>
                </div>
                <button type="submit" className="btn btn-success btn-sm fw-semibold">
                  Add Assignment
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>

      {/* Anonymous Board Safety Moderation */}
      <div className="cc-card p-4">
        <h5 className="fw-bold mb-3">
          <i className="bi bi-shield-exclamation text-warning me-2"></i>Anonymous Support Moderation Queue
        </h5>
        <div className="row g-3">
          {data.support.confessions.map((post) => (
            <div key={post.id} className="col-md-6">
              <div className="border rounded-3 p-3 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex justify-content-between align-items-center mb-2">
                    <span className="badge text-bg-light border">{post.tag}</span>
                    {post.needsCounselingBanner && (
                      <span className="badge text-bg-warning">Counseling Banner Shown</span>
                    )}
                  </div>
                  <p className="small mb-2">{post.text}</p>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <small className="text-muted">{post.timestamp}</small>
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => removeConfession(post.id)}
                  >
                    <i className="bi bi-trash me-1"></i>Remove Post
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
