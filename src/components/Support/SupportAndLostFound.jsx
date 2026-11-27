import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';

export default function SupportAndLostFound() {
  const {
    data,
    addConfession,
    toggleRelatableConfession,
    addConfessionReply,
    addLostFoundItem,
    toggleClaimLostFound,
  } = useCampus();

  const [tab, setTab] = useState('support');

  // Confession state
  const [tag, setTag] = useState('Academic Q&A');
  const [postText, setPostText] = useState('');
  const [replyDrafts, setReplyDrafts] = useState({});

  // Lost & Found state
  const [lfStatus, setLfStatus] = useState('Found');
  const [lfItem, setLfItem] = useState('');
  const [lfBuilding, setLfBuilding] = useState('Main Auditorium');
  const [lfSpot, setLfSpot] = useState('');
  const [lfContact, setLfContact] = useState('Handed to Security Desk');
  const [selectedPinId, setSelectedPinId] = useState(data.support.lostFound[0]?.id || null);

  const handleConfessionSubmit = (e) => {
    e.preventDefault();
    if (!postText.trim()) return;
    const res = addConfession({ tag, text: postText.trim() });
    if (res.ok) {
      setPostText('');
    }
  };

  const handleReplySubmit = (confId) => {
    const text = replyDrafts[confId] || '';
    if (!text.trim()) return;
    addConfessionReply(confId, text);
    setReplyDrafts((prev) => ({ ...prev, [confId]: '' }));
  };

  const handleLfSubmit = (e) => {
    e.preventDefault();
    if (!lfItem.trim() || !lfSpot.trim()) return;
    addLostFoundItem({
      status: lfStatus,
      item: lfItem.trim(),
      building: lfBuilding,
      spot: lfSpot.trim(),
      contact: lfContact.trim(),
    });
    setLfItem('');
    setLfSpot('');
  };

  const selectedPin = data.support.lostFound.find((i) => i.id === selectedPinId);

  return (
    <div className="d-flex flex-column gap-4">
      <div className="cc-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h4 className="fw-bold mb-1">
              <i className="bi bi-heart-pulse-fill text-danger me-2"></i>Anonymous Support &amp; Map-Pinned Lost &amp; Found
            </h4>
            <p className="text-muted small mb-0">
              Judgment-free academic Q&amp;A and stress venting with automated safety guardrails, plus a live building-pinned Lost &amp; Found board.
            </p>
          </div>
          <div className="btn-group">
            <button
              type="button"
              className={`btn ${tab === 'support' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setTab('support')}
            >
              Safe Venting &amp; Q&amp;A ({data.support.confessions.length})
            </button>
            <button
              type="button"
              className={`btn ${tab === 'lostfound' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setTab('lostfound')}
            >
              Map Lost &amp; Found ({data.support.lostFound.length})
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: Anonymous Support with Guardrails */}
      {tab === 'support' && (
        <div className="row g-4">
          <div className="col-lg-8 d-flex flex-column gap-3">
            {data.support.confessions.map((post) => (
              <div key={post.id} className="cc-card p-4">
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="badge text-bg-light border">{post.tag}</span>
                  <small className="text-muted">{post.timestamp}</small>
                </div>
                <p className="mb-3">{post.text}</p>

                {post.needsCounselingBanner && (
                  <div className="alert alert-info py-2 px-3 small mb-3">
                    <i className="bi bi-telephone-heart-fill me-2"></i>
                    <strong>Campus Wellness Guardrail:</strong> Feeling overwhelmed? Free confidential Student Counseling is open Mon–Sat in Wellness Block (Ext. 404) or 24x7 Helpline: <strong>1800-599-0019</strong>.
                  </div>
                )}

                <div className="d-flex align-items-center gap-2 mb-3">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-primary"
                    onClick={() => toggleRelatableConfession(post.id)}
                  >
                    <i className="bi bi-heart me-1"></i>Relatable / Support ({post.relatableCount})
                  </button>
                  <span className="small text-muted">{post.replies.length} helpful replies</span>
                </div>

                {post.replies.length > 0 && (
                  <div className="bg-light rounded-3 p-3 mb-2 d-flex flex-column gap-2">
                    {post.replies.map((r, idx) => (
                      <div key={idx} className="small border-start border-2 border-primary ps-2">
                        {r}
                      </div>
                    ))}
                  </div>
                )}

                <div className="input-group input-group-sm mt-2">
                  <input
                    type="text"
                    className="form-control"
                    placeholder="Write an encouraging or helpful anonymous reply..."
                    value={replyDrafts[post.id] || ''}
                    onChange={(e) =>
                      setReplyDrafts((prev) => ({ ...prev, [post.id]: e.target.value }))
                    }
                  />
                  <button
                    type="button"
                    className="btn btn-outline-secondary"
                    onClick={() => handleReplySubmit(post.id)}
                  >
                    Reply
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="col-lg-4 d-flex flex-column gap-3">
            <div className="cc-card p-4">
              <h5 className="fw-bold mb-2">Ask or Vent Anonymously</h5>
              <p className="text-muted small mb-3">
                No name is attached. Automated moderation blocks personal attacks and surfaces counseling help when needed.
              </p>
              <form onSubmit={handleConfessionSubmit} className="d-flex flex-column gap-2">
                <select
                  className="form-select form-select-sm"
                  value={tag}
                  onChange={(e) => setTag(e.target.value)}
                >
                  <option>Academic Q&amp;A</option>
                  <option>Peer Venting</option>
                  <option>Campus Tip</option>
                </select>
                <textarea
                  rows="4"
                  className="form-control form-control-sm"
                  placeholder='Ask any "dumb" question or share what is on your mind...'
                  value={postText}
                  onChange={(e) => setPostText(e.target.value)}
                ></textarea>
                <button type="submit" className="btn btn-primary btn-sm fw-semibold">
                  Post Safely &amp; Anonymously
                </button>
              </form>
            </div>

            <div className="cc-card p-4 border-info border-opacity-25 bg-info bg-opacity-10">
              <h6 className="fw-bold mb-1">
                <i className="bi bi-life-preserver me-2"></i>Quick Counseling Resources
              </h6>
              <ul className="small mb-0 ps-3">
                <li>Campus Counselor Room 108 (9 AM – 6 PM)</li>
                <li>Peer Mentor Office Hours: Wed &amp; Fri 4 PM</li>
                <li>24x7 Student Care Helpline: 1800-599-0019</li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Map-Pinned Digital Lost & Found */}
      {tab === 'lostfound' && (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="cc-card p-4 mb-4">
              <div className="d-flex justify-content-between align-items-center mb-3">
                <h5 className="fw-bold mb-0">
                  <i className="bi bi-map-fill text-primary me-2"></i>Interactive Campus Pin Map
                </h5>
                <small className="text-muted">Click any pin to inspect exact spot</small>
              </div>

              <div className="cc-campus-map mb-3">
                {/* Campus building zones */}
                <div className="cc-map-building" style={{ left: '12%', top: '18%' }}>
                  Main Auditorium
                </div>
                <div className="cc-map-building" style={{ left: '50%', top: '12%' }}>
                  Central Library
                </div>
                <div className="cc-map-building" style={{ left: '66%', top: '50%' }}>
                  Tech Block B
                </div>
                <div className="cc-map-building" style={{ left: '30%', top: '58%' }}>
                  Cafeteria
                </div>
                <div className="cc-map-building" style={{ left: '8%', top: '68%' }}>
                  Hostel Gate
                </div>

                {/* Live item pins */}
                {data.support.lostFound.map((lf) => (
                  <button
                    key={lf.id}
                    type="button"
                    className={`cc-map-pin ${
                      lf.claimed
                        ? 'bg-secondary text-white'
                        : lf.status === 'Found'
                        ? 'bg-success text-white'
                        : 'bg-danger text-white'
                    }`}
                    style={{ left: `${lf.pin.x}%`, top: `${lf.pin.y}%` }}
                    onClick={() => setSelectedPinId(lf.id)}
                  >
                    <i className="bi bi-geo-alt-fill me-1"></i>
                    {lf.status}: {lf.building}
                  </button>
                ))}
              </div>

              {selectedPin && (
                <div className="alert alert-light border d-flex flex-wrap justify-content-between align-items-center mb-0">
                  <div>
                    <span
                      className={`badge me-2 ${
                        selectedPin.status === 'Found' ? 'text-bg-success' : 'text-bg-danger'
                      }`}
                    >
                      {selectedPin.status}
                    </span>
                    <strong>{selectedPin.item}</strong>
                    <div className="small text-muted mt-1">
                      {selectedPin.building} ({selectedPin.spot}) · {selectedPin.contact}
                    </div>
                  </div>
                  <button
                    type="button"
                    className={`btn btn-sm ${
                      selectedPin.claimed ? 'btn-secondary' : 'btn-outline-success'
                    }`}
                    onClick={() => toggleClaimLostFound(selectedPin.id)}
                  >
                    {selectedPin.claimed ? 'Resolved / Returned' : 'Mark Claimed'}
                  </button>
                </div>
              )}
            </div>

            <div className="row g-3">
              {data.support.lostFound.map((lf) => (
                <div key={lf.id} className="col-md-6">
                  <div className="cc-card p-3 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-1">
                        <span
                          className={`badge ${
                            lf.claimed
                              ? 'text-bg-secondary'
                              : lf.status === 'Found'
                              ? 'text-bg-success'
                              : 'text-bg-danger'
                          }`}
                        >
                          {lf.claimed ? 'Returned' : lf.status}
                        </span>
                        <small className="text-muted">{lf.postedAt}</small>
                      </div>
                      <h6 className="fw-bold mb-1">{lf.item}</h6>
                      <div className="small text-secondary mb-1">
                        <i className="bi bi-building me-1"></i>
                        {lf.building} — {lf.spot}
                      </div>
                      <small className="text-muted">{lf.contact}</small>
                    </div>
                    <div className="mt-2 d-flex justify-content-between">
                      <button
                        type="button"
                        className="btn btn-sm btn-link p-0"
                        onClick={() => setSelectedPinId(lf.id)}
                      >
                        Locate Pin
                      </button>
                      <button
                        type="button"
                        className="btn btn-sm btn-outline-success"
                        onClick={() => toggleClaimLostFound(lf.id)}
                      >
                        {lf.claimed ? 'Reopen' : 'Mark Resolved'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="cc-card p-4">
              <h5 className="fw-bold mb-2">Pin a Lost / Found Item</h5>
              <p className="text-muted small mb-3">
                Tag the exact campus building so the owner finds it fast.
              </p>
              <form onSubmit={handleLfSubmit} className="d-flex flex-column gap-2">
                <select
                  className="form-select form-select-sm"
                  value={lfStatus}
                  onChange={(e) => setLfStatus(e.target.value)}
                >
                  <option>Found</option>
                  <option>Lost</option>
                </select>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Item (e.g. Blue ID Card, Water Bottle)"
                  value={lfItem}
                  onChange={(e) => setLfItem(e.target.value)}
                />
                <select
                  className="form-select form-select-sm"
                  value={lfBuilding}
                  onChange={(e) => setLfBuilding(e.target.value)}
                >
                  <option>Main Auditorium</option>
                  <option>Central Library</option>
                  <option>Tech Block B</option>
                  <option>Cafeteria</option>
                  <option>Hostel Gate</option>
                </select>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Exact spot (e.g. Reading Hall 1 Desk 5)"
                  value={lfSpot}
                  onChange={(e) => setLfSpot(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Pickup / Contact info"
                  value={lfContact}
                  onChange={(e) => setLfContact(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm fw-semibold mt-1">
                  <i className="bi bi-pin-map-fill me-1"></i>Pin to Campus Map
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
