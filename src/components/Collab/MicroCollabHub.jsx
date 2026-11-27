import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';

export default function MicroCollabHub() {
  const {
    data,
    addLfgPost,
    toggleJoinLfg,
    addSkillSwap,
    proposeSwap,
    addMarketplaceItem,
    toggleReserveItem,
  } = useCampus();

  const [tab, setTab] = useState('lfg');
  const [lfgFilter, setLfgFilter] = useState('All');
  const [skillQuery, setSkillQuery] = useState('');

  // LFG form
  const [lfgTitle, setLfgTitle] = useState('');
  const [lfgCategory, setLfgCategory] = useState('Hackathon');
  const [lfgSkills, setLfgSkills] = useState('');
  const [lfgCommitment, setLfgCommitment] = useState('Evening / Weekend');
  const [lfgSpots, setLfgSpots] = useState(2);
  const [lfgDesc, setLfgDesc] = useState('');

  // Skill swap form
  const [swapOffer, setSwapOffer] = useState('');
  const [swapSeek, setSwapSeek] = useState('');
  const [swapDuration, setSwapDuration] = useState('2 hours');

  // Marketplace form
  const [mktTitle, setMktTitle] = useState('');
  const [mktType, setMktType] = useState('Sell');
  const [mktPrice, setMktPrice] = useState('');
  const [mktCondition, setMktCondition] = useState('Good Condition');
  const [mktCategory, setMktCategory] = useState('Textbooks');
  const [mktPickup, setMktPickup] = useState('Central Library');

  const filteredLfg = data.collab.lfgPosts.filter((p) => {
    const matchesCat = lfgFilter === 'All' || p.category === lfgFilter;
    const q = skillQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      p.title.toLowerCase().includes(q) ||
      p.skillsNeeded.some((s) => s.toLowerCase().includes(q));
    return matchesCat && matchesQuery;
  });

  const handleLfgSubmit = (e) => {
    e.preventDefault();
    if (!lfgTitle.trim() || !lfgSkills.trim()) return;
    addLfgPost({
      title: lfgTitle.trim(),
      category: lfgCategory,
      skillsNeeded: lfgSkills,
      commitment: lfgCommitment,
      spotsLeft: lfgSpots,
      description: lfgDesc.trim() || 'Looking for motivated teammates on campus.',
    });
    setLfgTitle('');
    setLfgSkills('');
    setLfgDesc('');
  };

  const handleSwapSubmit = (e) => {
    e.preventDefault();
    if (!swapOffer.trim() || !swapSeek.trim()) return;
    addSkillSwap({
      offering: swapOffer.trim(),
      seeking: swapSeek.trim(),
      duration: swapDuration.trim(),
    });
    setSwapOffer('');
    setSwapSeek('');
  };

  const handleMarketSubmit = (e) => {
    e.preventDefault();
    if (!mktTitle.trim() || !mktPrice.trim()) return;
    addMarketplaceItem({
      title: mktTitle.trim(),
      type: mktType,
      price: mktPrice.trim(),
      condition: mktCondition.trim(),
      category: mktCategory,
      pickup: mktPickup.trim(),
    });
    setMktTitle('');
    setMktPrice('');
  };

  return (
    <div className="d-flex flex-column gap-4">
      {/* Header + Subtabs */}
      <div className="cc-card p-4">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
          <div>
            <h4 className="fw-bold mb-1">
              <i className="bi bi-people-fill text-primary me-2"></i>Micro-Collaborations &amp; Skill Bartering
            </h4>
            <p className="text-muted small mb-0">
              Immediate, small-scale student help: hackathon LFG matching, zero-cash skill swaps, and campus-only essentials.
            </p>
          </div>
          <div className="btn-group">
            <button
              type="button"
              className={`btn ${tab === 'lfg' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setTab('lfg')}
            >
              Project LFG ({data.collab.lfgPosts.length})
            </button>
            <button
              type="button"
              className={`btn ${tab === 'swap' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setTab('swap')}
            >
              Skill-Swap ({data.collab.skillSwaps.length})
            </button>
            <button
              type="button"
              className={`btn ${tab === 'market' ? 'btn-primary' : 'btn-outline-primary'}`}
              onClick={() => setTab('market')}
            >
              Peer Market ({data.collab.marketplace.length})
            </button>
          </div>
        </div>
      </div>

      {/* TAB 1: Project LFG */}
      {tab === 'lfg' && (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="cc-card p-4 mb-3">
              <div className="row g-2 align-items-center">
                <div className="col-md-6">
                  <input
                    type="text"
                    className="form-control form-control-sm"
                    placeholder="Filter by tech stack or subject (e.g. React, SQL, Arduino)..."
                    value={skillQuery}
                    onChange={(e) => setSkillQuery(e.target.value)}
                  />
                </div>
                <div className="col-md-6 text-md-end">
                  <div className="btn-group btn-group-sm">
                    {['All', 'Hackathon', 'Study Partner', 'Lab Group'].map((cat) => (
                      <button
                        key={cat}
                        type="button"
                        className={`btn ${lfgFilter === cat ? 'btn-dark' : 'btn-outline-secondary'}`}
                        onClick={() => setLfgFilter(cat)}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <div className="d-flex flex-column gap-3">
              {filteredLfg.map((post) => (
                <div key={post.id} className="cc-card cc-card-hover p-4">
                  <div className="d-flex flex-wrap justify-content-between align-items-start gap-2 mb-2">
                    <div>
                      <span className="badge text-bg-primary bg-opacity-10 text-primary me-2">
                        {post.category}
                      </span>
                      <span className="badge text-bg-light border">{post.commitment}</span>
                      <h5 className="fw-bold mt-2 mb-1">{post.title}</h5>
                      <small className="text-muted">Posted by {post.author}</small>
                    </div>
                    <span className="badge text-bg-warning">
                      {post.spotsLeft} spot{post.spotsLeft === 1 ? '' : 's'} left
                    </span>
                  </div>
                  <p className="small text-secondary mb-3">{post.description}</p>
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2">
                    <div className="d-flex flex-wrap gap-1">
                      {post.skillsNeeded.map((skill) => (
                        <span key={skill} className="badge rounded-pill text-bg-light border">
                          {skill}
                        </span>
                      ))}
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm ${post.joined ? 'btn-success' : 'btn-primary'}`}
                      onClick={() => toggleJoinLfg(post.id)}
                    >
                      {post.joined ? 'Matched / Requested!' : 'Match & Join Squad'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="cc-card p-4">
              <h5 className="fw-bold mb-3">Post an LFG Card</h5>
              <form onSubmit={handleLfgSubmit} className="d-flex flex-column gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Headline (e.g. Need React dev for FinTech Hack)"
                  value={lfgTitle}
                  onChange={(e) => setLfgTitle(e.target.value)}
                />
                <select
                  className="form-select form-select-sm"
                  value={lfgCategory}
                  onChange={(e) => setLfgCategory(e.target.value)}
                >
                  <option>Hackathon</option>
                  <option>Study Partner</option>
                  <option>Lab Group</option>
                </select>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Skills (comma-separated: Python, ML, Figma)"
                  value={lfgSkills}
                  onChange={(e) => setLfgSkills(e.target.value)}
                />
                <div className="row g-2">
                  <div className="col-8">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Schedule / Commitment"
                      value={lfgCommitment}
                      onChange={(e) => setLfgCommitment(e.target.value)}
                    />
                  </div>
                  <div className="col-4">
                    <input
                      type="number"
                      min="1"
                      max="6"
                      className="form-control form-control-sm"
                      value={lfgSpots}
                      onChange={(e) => setLfgSpots(e.target.value)}
                    />
                  </div>
                </div>
                <textarea
                  rows="3"
                  className="form-control form-control-sm"
                  placeholder="Short project pitch..."
                  value={lfgDesc}
                  onChange={(e) => setLfgDesc(e.target.value)}
                ></textarea>
                <button type="submit" className="btn btn-primary btn-sm fw-semibold mt-1">
                  Publish LFG Card
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Skill-Swap Marketplace */}
      {tab === 'swap' && (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="row g-3">
              {data.collab.skillSwaps.map((swap) => (
                <div key={swap.id} className="col-md-6">
                  <div className="cc-card cc-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="fw-bold">{swap.user}</span>
                        <span className="badge text-bg-light border">{swap.branch}</span>
                      </div>
                      <div className="p-2 rounded-3 bg-success bg-opacity-10 mb-2">
                        <small className="text-success fw-bold d-block">OFFERING</small>
                        <span className="small fw-semibold">{swap.offering}</span>
                      </div>
                      <div className="p-2 rounded-3 bg-primary bg-opacity-10 mb-3">
                        <small className="text-primary fw-bold d-block">SEEKING IN RETURN</small>
                        <span className="small fw-semibold">{swap.seeking}</span>
                      </div>
                    </div>
                    <div className="d-flex justify-content-between align-items-center">
                      <small className="text-muted">
                        <i className="bi bi-hourglass-split me-1"></i>
                        {swap.duration}
                      </small>
                      <button
                        type="button"
                        className={`btn btn-sm ${
                          swap.status === 'Open' ? 'btn-outline-primary' : 'btn-success'
                        }`}
                        onClick={() => proposeSwap(swap.id)}
                      >
                        {swap.status === 'Open' ? 'Propose Swap' : 'Swap Requested'}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="cc-card p-4">
              <h5 className="fw-bold mb-2">Offer a Skill Barter</h5>
              <p className="text-muted small mb-3">Zero money — trade your strengths with peers.</p>
              <form onSubmit={handleSwapSubmit} className="d-flex flex-column gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="I can teach / help with..."
                  value={swapOffer}
                  onChange={(e) => setSwapOffer(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="In exchange, I need help with..."
                  value={swapSeek}
                  onChange={(e) => setSwapSeek(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Time commitment (e.g. 2 hours)"
                  value={swapDuration}
                  onChange={(e) => setSwapDuration(e.target.value)}
                />
                <button type="submit" className="btn btn-success btn-sm fw-semibold mt-1">
                  Post Skill Swap
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Hyper-Local Peer Marketplace */}
      {tab === 'market' && (
        <div className="row g-4">
          <div className="col-lg-8">
            <div className="row g-3">
              {data.collab.marketplace.map((item) => (
                <div key={item.id} className="col-md-6">
                  <div className="cc-card cc-card-hover p-4 h-100 d-flex flex-column justify-content-between">
                    <div>
                      <div className="d-flex justify-content-between align-items-center mb-2">
                        <span className="badge text-bg-light border">{item.category}</span>
                        <span className={`badge ${item.type === 'Rent' ? 'text-bg-info' : 'text-bg-dark'}`}>
                          {item.type}
                        </span>
                      </div>
                      <h6 className="fw-bold mb-1">{item.title}</h6>
                      <div className="fs-5 fw-bold text-primary mb-2">{item.price}</div>
                      <div className="small text-muted mb-1">
                        Condition: {item.condition}
                      </div>
                      <div className="small text-muted mb-3">
                        Seller: {item.seller} · Pickup: <strong>{item.pickup}</strong>
                      </div>
                    </div>
                    <button
                      type="button"
                      className={`btn btn-sm w-100 ${
                        item.reserved ? 'btn-success' : 'btn-outline-primary'
                      }`}
                      onClick={() => toggleReserveItem(item.id)}
                    >
                      {item.reserved ? 'Reserved for Campus Pickup' : `Request to ${item.type}`}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="col-lg-4">
            <div className="cc-card p-4">
              <h5 className="fw-bold mb-2">List Campus Essential</h5>
              <p className="text-muted small mb-3">Verified student IDs only — no external spam.</p>
              <form onSubmit={handleMarketSubmit} className="d-flex flex-column gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Item (e.g. Drafter, Lab Coat, Textbook)"
                  value={mktTitle}
                  onChange={(e) => setMktTitle(e.target.value)}
                />
                <div className="row g-2">
                  <div className="col-5">
                    <select
                      className="form-select form-select-sm"
                      value={mktType}
                      onChange={(e) => setMktType(e.target.value)}
                    >
                      <option>Sell</option>
                      <option>Rent</option>
                    </select>
                  </div>
                  <div className="col-7">
                    <input
                      type="text"
                      className="form-control form-control-sm"
                      placeholder="Price (e.g. Rs. 250)"
                      value={mktPrice}
                      onChange={(e) => setMktPrice(e.target.value)}
                    />
                  </div>
                </div>
                <select
                  className="form-select form-select-sm"
                  value={mktCategory}
                  onChange={(e) => setMktCategory(e.target.value)}
                >
                  <option>Textbooks</option>
                  <option>Electronics</option>
                  <option>Lab Gear</option>
                  <option>Dorm Essentials</option>
                </select>
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Condition"
                  value={mktCondition}
                  onChange={(e) => setMktCondition(e.target.value)}
                />
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Campus Pickup Spot"
                  value={mktPickup}
                  onChange={(e) => setMktPickup(e.target.value)}
                />
                <button type="submit" className="btn btn-primary btn-sm fw-semibold mt-1">
                  List Item
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
