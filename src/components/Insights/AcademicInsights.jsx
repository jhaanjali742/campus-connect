import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';

export default function AcademicInsights() {
  const {
    data,
    currentUser,
    addCourseReview,
    markReviewHelpful,
    uploadPyqNote,
    unlockPyq,
  } = useCampus();

  const [tab, setTab] = useState('pyq');
  const [vaultQuery, setVaultQuery] = useState('');

  // Review form
  const [revCode, setRevCode] = useState('CS504');
  const [revName, setRevName] = useState('Software Engineering');
  const [revProf, setRevProf] = useState('Dr. Neha Kulkarni');
  const [revScore, setRevScore] = useState(4.5);
  const [revWorkload, setRevWorkload] = useState('Moderate');
  const [revGrading, setRevGrading] = useState('Fair & Rubric-based');
  const [revAttendance, setRevAttendance] = useState('Standard 75%');
  const [revText, setRevText] = useState('');

  // Upload PYQ form
  const [pyqTitle, setPyqTitle] = useState('');
  const [pyqSubject, setPyqSubject] = useState('CS501 - DBMS');
  const [pyqType, setPyqType] = useState('PYQ Pack');
  const [pyqSummary, setPyqSummary] = useState('');

  const filteredVault = data.insights.pyqVault.filter((item) => {
    const q = vaultQuery.trim().toLowerCase();
    return (
      !q ||
      item.title.toLowerCase().includes(q) ||
      item.subject.toLowerCase().includes(q) ||
      item.type.toLowerCase().includes(q)
    );
  });

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!revText.trim()) return;
    addCourseReview({
      courseCode: revCode.trim(),
      courseName: revName.trim(),
      professor: revProf.trim(),
      overallRating: revScore,
      workload: revWorkload,
      grading: revGrading,
      attendancePolicy: revAttendance,
      reviewText: revText.trim(),
    });
    setRevText('');
  };

  const handlePyqSubmit = (e) => {
    e.preventDefault();
    if (!pyqTitle.trim() || !pyqSummary.trim()) return;
    uploadPyqNote({
      title: pyqTitle.trim(),
      subject: pyqSubject,
      semester: currentUser.semester || '5th Sem',
      type: pyqType,
      previewSummary: pyqSummary.trim(),
    });
    setPyqTitle('');
    setPyqSummary('');
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header */}
      <div className="cc-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h4 className="fw-bold mb-1">
              <i className="bi bi-mortarboard text-primary me-2"></i>Unfiltered Academic Insights &amp; PYQ Vault
            </h4>
            <p className="text-muted small mb-0">
              Verified .edu course reviews (workload, grading &amp; attendance strictness) plus a gamified Past Exam Paper vault.
            </p>
          </div>
          <div className="btn-group">
            <button
              type="button"
              className={`btn ${tab === 'pyq' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setTab('pyq')}
            >
              Notes &amp; PYQ Vault ({data.insights.pyqVault.length})
            </button>
            <button
              type="button"
              className={`btn ${tab === 'reviews' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setTab('reviews')}
            >
              Course Reviews ({data.insights.reviews.length})
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: Gamified PYQ & Notes Vault */}
      {tab === 'pyq' && (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="cc-card p-3 mb-3 d-flex flex-wrap justify-content-between align-items-center gap-2">
              <input
                type="text"
                className="form-control form-control-sm w-auto flex-grow-1"
                placeholder="Search past papers, lab manuals, or cheat sheets..."
                value={vaultQuery}
                onChange={(e) => setVaultQuery(e.target.value)}
              />
              <span className="badge text-bg-warning px-3 py-2">
                <i className="bi bi-lightning-charge-fill me-1"></i>
                Your Balance: {currentUser.campusPoints || 0} CampusXP
              </span>
            </div>

            <div className="d-flex flex-column gap-3">
              {filteredVault.map((item) => (
                <div key={item.id} className="cc-card cc-card-hover p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <span className="badge text-bg-primary bg-opacity-10 text-primary me-2">
                        {item.subject}
                      </span>
                      <span className="badge text-bg-light border me-2">{item.type}</span>
                      <h5 className="fw-bold mt-2 mb-1">{item.title}</h5>
                      <small className="text-muted">
                        Uploaded by <strong>{item.uploader}</strong> · {item.downloads} downloads
                      </small>
                    </div>
                    <span
                      className={`badge ${
                        item.unlockCost === 0 ? 'text-bg-success' : 'text-bg-warning'
                      } px-3 py-2`}
                    >
                      {item.unlockCost === 0 ? 'Free / Unlocked' : `Unlock: ${item.unlockCost} XP`}
                    </span>
                  </div>
                  <p className="small text-secondary mb-3">{item.previewSummary}</p>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      item.unlockCost === 0 ? 'btn-outline-success' : 'btn-warning fw-semibold'
                    }`}
                    onClick={() => unlockPyq(item.id)}
                  >
                    <i className="bi bi-download me-1"></i>
                    {item.unlockCost === 0
                      ? 'Download Study Pack'
                      : `Unlock & Download (${item.unlockCost} XP)`}
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="cc-card p-4">
              <div className="d-flex justify-content-between align-items-center mb-2">
                <h5 className="fw-bold mb-0">Upload to Vault</h5>
                <span className="badge text-bg-success">+35 CampusXP</span>
              </div>
              <p className="text-muted small mb-3">
                Share clean lecture notes or solved PYQs to earn XP and unlock premium packs.
              </p>
              <form onSubmit={handlePyqSubmit} className="d-flex flex-column gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Title (e.g. CN End-Sem 2025 Solved)"
                  value={pyqTitle}
                  onChange={(e) => setPyqTitle(e.target.value)}
                />
                <select
                  className="form-select form-select-sm"
                  value={pyqSubject}
                  onChange={(e) => setPyqSubject(e.target.value)}
                >
                  <option>CS501 - DBMS</option>
                  <option>CS502 - OS</option>
                  <option>CS503 - CN</option>
                  <option>CS504 - SE</option>
                  <option>CS505 - ML Lab</option>
                </select>
                <select
                  className="form-select form-select-sm"
                  value={pyqType}
                  onChange={(e) => setPyqType(e.target.value)}
                >
                  <option>PYQ Pack</option>
                  <option>Lecture Notes</option>
                  <option>Lab Manual</option>
                </select>
                <textarea
                  rows="3"
                  className="form-control form-control-sm"
                  placeholder="What topics or exam papers are included?"
                  value={pyqSummary}
                  onChange={(e) => setPyqSummary(e.target.value)}
                ></textarea>
                <button type="submit" className="btn btn-primary btn-sm fw-semibold mt-1">
                  <i className="bi bi-cloud-arrow-up-fill me-1"></i>Upload &amp; Earn +35 XP
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Verified Course & Professor Reviews */}
      {tab === 'reviews' && (
        <div className="row g-4">
          <div className="col-lg-8 d-flex flex-column gap-3">
            {data.insights.reviews.map((rev) => (
              <div key={rev.id} className="cc-card p-4">
                <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                  <div>
                    <span className="badge text-bg-success bg-opacity-10 text-success border border-success border-opacity-25 me-2">
                      <i className="bi bi-patch-check-fill me-1"></i>
                      {rev.verifiedBatch}
                    </span>
                    <h5 className="fw-bold mt-2 mb-0">
                      {rev.courseCode} · {rev.courseName}
                    </h5>
                    <small className="text-muted">Instructor: {rev.professor}</small>
                  </div>
                  <span className="badge text-bg-primary fs-6 px-3 py-2">
                    <i className="bi bi-star-fill text-warning me-1"></i>
                    {rev.overallRating} / 5
                  </span>
                </div>

                <div className="row g-2 my-2">
                  <div className="col-sm-4">
                    <div className="p-2 rounded-3 bg-light small">
                      <span className="text-muted d-block">Workload</span>
                      <strong>{rev.workload}</strong>
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="p-2 rounded-3 bg-light small">
                      <span className="text-muted d-block">Grading</span>
                      <strong>{rev.grading}</strong>
                    </div>
                  </div>
                  <div className="col-sm-4">
                    <div className="p-2 rounded-3 bg-light small">
                      <span className="text-muted d-block">Attendance</span>
                      <strong>{rev.attendancePolicy}</strong>
                    </div>
                  </div>
                </div>

                <p className="small text-secondary mb-3">{rev.reviewText}</p>
                <button
                  type="button"
                  className="btn btn-sm btn-outline-secondary"
                  onClick={() => markReviewHelpful(rev.id)}
                >
                  <i className="bi bi-hand-thumbs-up me-1"></i>Helpful ({rev.helpfulCount})
                </button>
              </div>
            ))}
          </div>

          <div className="col-lg-4">
            <div className="cc-card p-4">
              <h5 className="fw-bold mb-2">Submit Verified Review</h5>
              <p className="text-muted small mb-3">
                Locked to verified <code>.edu</code> logins for authentic, constructive feedback.
              </p>
              <form onSubmit={handleReviewSubmit} className="d-flex flex-column gap-2">
                <div className="row g-2">
                  <div className="col-4">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={revCode}
                      onChange={(e) => setRevCode(e.target.value)}
                    />
                  </div>
                  <div className="col-8">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                    />
                  </div>
                </div>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Professor name"
                  value={revProf}
                  onChange={(e) => setRevProf(e.target.value)}
                />
                <div className="row g-2">
                  <div className="col-6">
                    <label className="small text-muted">Rating (1-5)</label>
                    <input
                      type="number"
                      step="0.1"
                      min="1"
                      max="5"
                      className="form-control form-control-sm"
                      value={revScore}
                      onChange={(e) => setRevScore(e.target.value)}
                    />
                  </div>
                  <div className="col-6">
                    <label className="small text-muted">Workload</label>
                    <select
                      className="form-select form-select-sm"
                      value={revWorkload}
                      onChange={(e) => setRevWorkload(e.target.value)}
                    >
                      <option>Light</option>
                      <option>Moderate</option>
                      <option>Heavy</option>
                    </select>
                  </div>
                </div>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Grading style"
                  value={revGrading}
                  onChange={(e) => setRevGrading(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Attendance policy"
                  value={revAttendance}
                  onChange={(e) => setRevAttendance(e.target.value)}
                />
                <textarea
                  rows="3"
                  className="form-control form-control-sm"
                  placeholder="Tips to survive or excel in this course..."
                  value={revText}
                  onChange={(e) => setRevText(e.target.value)}
                ></textarea>
                <button type="submit" className="btn btn-primary btn-sm fw-semibold mt-1">
                  Post .edu Verified Review
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
