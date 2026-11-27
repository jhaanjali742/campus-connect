import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';
import { formatShortDate } from '../../utils/helpers';

export default function AssignmentsAndNotes() {
  const {
    data,
    currentUser,
    toggleAssignmentComplete,
    addPersonalNote,
    deletePersonalNote,
  } = useCampus();

  const [subject, setSubject] = useState('CS501 - DBMS');
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const notes = data.academics.personalNotes.filter((n) => n.ownerId === currentUser.id);

  const handleNoteSubmit = (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    addPersonalNote({
      ownerId: currentUser.id,
      subject,
      title: title.trim(),
      content: content.trim(),
    });
    setTitle('');
    setContent('');
  };

  return (
    <div className="row g-4">
      {/* Assignment Reminders */}
      <div className="col-lg-6">
        <div className="cc-card p-4 h-100">
          <h4 className="fw-bold mb-1">
            <i className="bi bi-check2-square text-primary me-2"></i>Assignment Reminders
          </h4>
          <p className="text-muted small mb-3">
            Track deadlines posted by faculty and check off completed submissions.
          </p>

          <div className="d-flex flex-column gap-3">
            {data.academics.assignments.map((asg) => {
              const isDone = asg.completedBy.includes(currentUser.id);
              const priorityBadge =
                asg.priority === 'High'
                  ? 'text-bg-danger'
                  : asg.priority === 'Medium'
                  ? 'text-bg-warning'
                  : 'text-bg-info';

              return (
                <div
                  key={asg.id}
                  className={`border rounded-3 p-3 d-flex align-items-start gap-3 ${
                    isDone ? 'bg-light opacity-75' : ''
                  }`}
                >
                  <input
                    type="checkbox"
                    className="form-check-input mt-1"
                    style={{ width: 20, height: 20, cursor: 'pointer' }}
                    checked={isDone}
                    onChange={() => toggleAssignmentComplete(asg.id, currentUser.id)}
                  />
                  <div className="flex-grow-1">
                    <div className="d-flex flex-wrap justify-content-between gap-2">
                      <span className={`fw-semibold ${isDone ? 'text-decoration-line-through' : ''}`}>
                        {asg.title}
                      </span>
                      <span className={`badge ${priorityBadge}`}>{asg.priority}</span>
                    </div>
                    <div className="small text-muted mt-1">
                      <span className="fw-medium">{asg.code}</span> · {asg.subject} · Due{' '}
                      <strong>{formatShortDate(asg.dueDate)}</strong>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Personal Notes Manager */}
      <div className="col-lg-6">
        <div className="cc-card p-4 h-100">
          <h4 className="fw-bold mb-1">
            <i className="bi bi-journal-text text-success me-2"></i>Quick Study Notes
          </h4>
          <p className="text-muted small mb-3">
            Save crisp revision formulas and exam reminders in your personal workspace.
          </p>

          <form onSubmit={handleNoteSubmit} className="bg-light rounded-3 p-3 mb-4">
            <div className="row g-2 mb-2">
              <div className="col-sm-5">
                <select
                  className="form-select form-select-sm"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                >
                  <option>CS501 - DBMS</option>
                  <option>CS502 - OS</option>
                  <option>CS503 - CN</option>
                  <option>CS504 - SE</option>
                  <option>CS505 - ML Lab</option>
                </select>
              </div>
              <div className="col-sm-7">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Note title (e.g. SQL Joins cheat rule)"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                />
              </div>
            </div>
            <textarea
              rows="2"
              className="form-control form-control-sm mb-2"
              placeholder="Write your revision note..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
            ></textarea>
            <button type="submit" className="btn btn-sm btn-success fw-semibold">
              <i className="bi bi-plus-lg me-1"></i>Save Quick Note
            </button>
          </form>

          <div className="d-flex flex-column gap-3">
            {notes.length === 0 ? (
              <p className="text-muted small">No personal notes yet. Add one above!</p>
            ) : (
              notes.map((note) => (
                <div key={note.id} className="border rounded-3 p-3">
                  <div className="d-flex justify-content-between align-items-start">
                    <div>
                      <span className="badge text-bg-light border me-2">{note.subject}</span>
                      <span className="fw-semibold">{note.title}</span>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-link text-danger p-0"
                      onClick={() => deletePersonalNote(note.id)}
                      title="Delete note"
                    >
                      <i className="bi bi-trash"></i>
                    </button>
                  </div>
                  <p className="small text-secondary mt-2 mb-1">{note.content}</p>
                  <small className="text-muted">{note.updatedAt}</small>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
