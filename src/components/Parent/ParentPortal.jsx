import React from 'react';
import { useCampus } from '../../context/CampusContext';
import { calcAttendancePct, formatShortDate, getOverallAttendance } from '../../utils/helpers';

export default function ParentPortal() {
  const { data, currentUser, showToast } = useCampus();

  const ward = data.users.find((u) => u.id === currentUser.wardId) || {
    id: 'stu-101',
    name: currentUser.wardName,
    semester: '2nd Year',
    branch: 'B.Tech CSE (Data Science & AI)',
  };

  const subjects = data.academics.attendance[ward.id] || [];
  const overall = getOverallAttendance(subjects);
  const lowSubjects = subjects.filter((s) => calcAttendancePct(s.attended, s.total) < 75);
  const pendingAssignments = data.academics.assignments.filter(
    (a) => !a.completedBy.includes(ward.id)
  );
  const urgentNotice = data.academics.announcements.find((a) => a.urgent) || data.academics.announcements[0];

  // Crystal-clear direct plain-text summary for parents
  const plainTextDigest = [
    `CAMPUSCONNECT PARENT SUMMARY — ${ward.name} (${ward.semester})`,
    `In Short: ${ward.name}'s overall attendance is ${overall.percentage}% (${overall.attended} out of ${overall.total} classes attended).`,
    overall.percentage >= 75
      ? 'Overall Status: SAFE — Above the required 75% college attendance rule.'
      : 'Overall Status: ATTENTION NEEDED — Currently below the 75% college attendance rule.',
    lowSubjects.length === 0
      ? 'Subject Check: All individual subjects are above 75%.'
      : `Subject Check: Needs attention in ${lowSubjects
          .map((s) => `${s.subject} (${calcAttendancePct(s.attended, s.total)}%)`)
          .join(', ')}.`,
    `Pending Assignments: ${pendingAssignments.length} remaining${
      pendingAssignments[0]
        ? ` (Next deadline: "${pendingAssignments[0].title}" on ${formatShortDate(pendingAssignments[0].dueDate)})`
        : ''
    }.`,
    urgentNotice ? `Latest College Notice: ${urgentNotice.title} — ${urgentNotice.body}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  const handleCopyText = async () => {
    try {
      await navigator.clipboard.writeText(plainTextDigest);
      showToast('Plain-text summary copied! Easy to read or share.', 'success');
    } catch {
      showToast('Summary is ready in the text box above.', 'info');
    }
  };

  const handleDownloadTxt = () => {
    const blob = new Blob([plainTextDigest], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${ward.name.replace(/\s+/g, '_')}_Parent_Report.txt`;
    link.click();
    URL.revokeObjectURL(url);
    showToast('Downloaded plain-text report (.txt).', 'success');
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Calm, Safe Header */}
      <div className="cc-card p-4 border-success border-opacity-25 cc-animate-in">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <span className="badge text-bg-success mb-2">
              <i className="bi bi-shield-check me-1"></i>Parent Safe-View Mode
            </span>
            <h3 className="fw-bold mb-1">
              Hello, {currentUser.name} ({currentUser.relation} of {ward.name})
            </h3>
            <p className="text-muted mb-0">
              Everything below is written in clear, direct plain text — updated automatically whenever College Authority marks attendance.
            </p>
          </div>
          <div className="d-flex gap-2">
            <button type="button" className="btn btn-outline-primary" onClick={handleCopyText}>
              <i className="bi bi-clipboard-check me-1"></i>Copy Short Text
            </button>
            <button type="button" className="btn btn-primary" onClick={handleDownloadTxt}>
              <i className="bi bi-file-earmark-text me-1"></i>Save .TXT Report
            </button>
          </div>
        </div>
      </div>

      {/* Direct Plain-Text Digest Box */}
      <div className="cc-card p-4 cc-animate-in-delay-1">
        <h5 className="fw-bold mb-3">
          <i className="bi bi-chat-square-text-fill text-primary me-2"></i>
          In Short — Direct Plain-Text Update
        </h5>
        <div className="cc-parent-summary-box p-4">
          <p className="mb-2">
            <strong>Overall Status:</strong> {ward.name} has attended{' '}
            <strong>
              {overall.attended} out of {overall.total}
            </strong>{' '}
            classes (<strong>{overall.percentage}%</strong>).{' '}
            {overall.percentage >= 75 ? (
              <span className="text-success fw-semibold">
                This is SAFE and meets the 75% exam rule.
              </span>
            ) : (
              <span className="text-danger fw-semibold">
                This is BELOW 75% and needs regular attendance in upcoming classes.
              </span>
            )}
          </p>
          <p className="mb-2">
            <strong>Subject Warning Check:</strong>{' '}
            {lowSubjects.length === 0
              ? 'No warnings. Every subject is currently at or above 75%.'
              : `Please remind ${ward.name.split(' ')[0]} not to miss ${lowSubjects
                  .map((s) => `${s.subject} (${calcAttendancePct(s.attended, s.total)}%)`)
                  .join(' and ')}.`}
          </p>
          <p className="mb-0">
            <strong>Homework &amp; Deadlines:</strong>{' '}
            {pendingAssignments.length === 0
              ? 'All assigned college tasks are marked complete.'
              : `${pendingAssignments.length} assignment(s) pending. Nearest due date is ${formatShortDate(
                  pendingAssignments[0].dueDate
                )} for ${pendingAssignments[0].subject}.`}
          </p>
        </div>
      </div>

      {/* Simple Subject-by-Subject Table */}
      <div className="row g-4">
        <div className="col-lg-7">
          <div className="cc-card p-4 h-100">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-journal-check text-success me-2"></i>Subject-Wise Attendance
            </h5>
            <div className="table-responsive">
              <table className="table align-middle mb-0">
                <thead className="table-light">
                  <tr>
                    <th>Subject</th>
                    <th>Classes</th>
                    <th>Status in Plain Words</th>
                  </tr>
                </thead>
                <tbody>
                  {subjects.map((sub) => {
                    const pct = calcAttendancePct(sub.attended, sub.total);
                    const safe = pct >= 75;
                    return (
                      <tr key={sub.code}>
                        <td>
                          <div className="fw-semibold">{sub.subject}</div>
                          <small className="text-muted">{sub.faculty}</small>
                        </td>
                        <td>
                          <strong>{pct}%</strong>
                          <div className="small text-muted">
                            {sub.attended}/{sub.total}
                          </div>
                        </td>
                        <td>
                          <span className={`badge ${safe ? 'text-bg-success' : 'text-bg-danger'} px-3 py-2`}>
                            {safe ? 'Safe (On Track)' : 'Needs Attention'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        {/* Official Notices */}
        <div className="col-lg-5">
          <div className="cc-card p-4 h-100">
            <h5 className="fw-bold mb-3">
              <i className="bi bi-megaphone-fill text-primary me-2"></i>Official College Notices
            </h5>
            <div className="d-flex flex-column gap-3">
              {data.academics.announcements.map((ann) => (
                <div key={ann.id} className="p-3 rounded-3 bg-light border">
                  <div className="d-flex justify-content-between align-items-center mb-1">
                    <span className="fw-bold">{ann.title}</span>
                    {ann.urgent && <span className="badge text-bg-danger">Important</span>}
                  </div>
                  <p className="small text-dark mb-1">{ann.body}</p>
                  <small className="text-muted">
                    Posted by {ann.author} · {ann.date}
                  </small>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
