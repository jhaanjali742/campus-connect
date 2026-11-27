import React, { useState } from 'react';
import { useCampus } from '../../context/CampusContext';

const ROLE_OPTIONS = [
  {
    id: 'student',
    label: 'Student',
    icon: 'bi-mortarboard-fill',
    subtitle: 'Pulse, LFG & Academics',
    demoName: 'Anjali Jha',
    demoPass: 'student123',
    color: '#2563eb',
  },
  {
    id: 'parent',
    label: 'Parent',
    icon: 'bi-house-heart-fill',
    subtitle: 'Simple Plain-Text Digest',
    demoName: 'Rajesh Sharma',
    demoPass: 'parent123',
    color: '#0f9f92',
  },
  {
    id: 'authority',
    label: 'College Authority',
    icon: 'bi-shield-check',
    subtitle: 'Attendance & Notices',
    demoName: 'Dr. Arvind Mehta',
    demoPass: 'admin123',
    color: '#f4a261',
  },
];

export default function LoginPage() {
  const { login, data } = useCampus();
  const [role, setRole] = useState('student');
  const [name, setName] = useState('Anjali Jha');
  const [password, setPassword] = useState('student123');
  const [error, setError] = useState('');

  const handleRoleSelect = (opt) => {
    setRole(opt.id);
    setName(opt.demoName);
    setPassword(opt.demoPass);
    setError('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim() || !password.trim()) {
      setError('Please enter both your full name and password.');
      return;
    }
    const res = login(name, password, role);
    if (!res.ok) {
      setError(res.error);
    }
  };

  return (
    <div className="cc-login-wrapper d-flex align-items-center py-4 px-3">
      {/* Animated floating orbs */}
      <div className="cc-login-orb cc-login-orb-1"></div>
      <div className="cc-login-orb cc-login-orb-2"></div>
      <div className="cc-login-orb cc-login-orb-3"></div>

      <div className="container cc-login-content">
        <div className="row g-4 align-items-center justify-content-center">
          {/* Left Hero / Value Pitch */}
          <div className="col-lg-6 cc-animate-slide-left">
            <div className="d-flex align-items-center gap-3 mb-3">
              <span className="cc-brand-badge">
                <i className="bi bi-compass-fill"></i>
              </span>
              <div>
                <h2 className="fw-bold mb-0 brand-font" style={{ letterSpacing: '-0.02em' }}>
                  Campus<span style={{ color: '#06b6d4' }}>Connect</span>
                </h2>
                <small className="text-muted fw-medium">
                  GLA University · Greater Noida Campus
                </small>
              </div>
            </div>

            <h1 className="display-6 fw-bold mb-3 cc-animate-in-delay-1" style={{ lineHeight: 1.2 }}>
              Not just a timetable. <br />
              <span
                style={{
                  background: 'linear-gradient(135deg, #2563eb, #0f9f92)',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                Your campus, connected.
              </span>
            </h1>

            <p className="text-secondary fs-6 mb-4 cc-animate-in-delay-2">
              A smarter campus companion for <strong>GLA University</strong> — students get campus updates,
              library and mess crowd tracking, teammate matching, skill bartering, and gamified PYQs;{' '}
              <strong>Parents</strong> see safe, crystal-clear plain-text updates; and{' '}
              <strong>College Authority</strong> updates attendance and notices in real time.
            </p>

            <div className="row g-3 mb-3 cc-stagger-list">
              {[
                {
                  icon: 'bi-broadcast',
                  color: '#6366f1',
                  title: 'Live Campus Pulse',
                  desc: 'Crowd-sourced library seats, free leftover event pizza alerts & cab splitting.',
                },
                {
                  icon: 'bi-arrow-left-right',
                  color: '#10b981',
                  title: 'Skill Barter & LFG',
                  desc: 'Find hackathon teammates, trade skills with peers & buy/rent dorm essentials.',
                },
                {
                  icon: 'bi-journal-check',
                  color: '#f59e0b',
                  title: 'Verified PYQ Vault',
                  desc: 'Earn CampusXP by sharing notes & past papers, plus authentic .edu course reviews.',
                },
                {
                  icon: 'bi-geo-alt-fill',
                  color: '#f43f5e',
                  title: 'Guardrailed Q&A & Map',
                  desc: 'Safe anonymous peer venting with crisis links & map-pinned Lost & Found.',
                },
              ].map((feat, i) => (
                <div key={i} className="col-sm-6 cc-animate-in">
                  <div className="cc-feature-card-login h-100">
                    <div className="fw-semibold mb-1" style={{ color: feat.color }}>
                      <i className={`bi ${feat.icon} me-2`}></i>
                      {feat.title}
                    </div>
                    <small className="text-muted">{feat.desc}</small>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right Login Card */}
          <div className="col-lg-5 col-md-8">
            <div className="cc-login-card p-4 p-md-4">
              <h4 className="fw-bold mb-1">Sign in to Portal</h4>
              <p className="text-muted small mb-3">
                Choose your user type and enter your registered Name &amp; Password.
              </p>

              {/* 3 Role Selector */}
              <div className="row g-2 mb-3">
                {ROLE_OPTIONS.map((opt) => (
                  <div className="col-4" key={opt.id}>
                    <button
                      type="button"
                      className={`cc-role-pill w-100 ${role === opt.id ? 'active' : ''}`}
                      onClick={() => handleRoleSelect(opt)}
                    >
                      <i
                        className={`bi ${opt.icon} fs-5 d-block mb-1`}
                        style={{ color: role === opt.id ? opt.color : undefined }}
                      ></i>
                      <div className="fw-semibold small">{opt.label}</div>
                    </button>
                  </div>
                ))}
              </div>

              {error && (
                <div className="alert alert-danger py-2 small cc-animate-scale" role="alert">
                  <i className="bi bi-exclamation-triangle-fill me-2"></i>
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label small fw-semibold">Full Name</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-person"></i>
                    </span>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter your full name"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                    />
                  </div>
                </div>

                <div className="mb-3">
                  <label className="form-label small fw-semibold">Password</label>
                  <div className="input-group">
                    <span className="input-group-text">
                      <i className="bi bi-lock"></i>
                    </span>
                    <input
                      type="password"
                      className="form-control"
                      placeholder="Enter password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                    />
                  </div>
                </div>

                <button type="submit" className="cc-btn-gradient w-100 py-2">
                  <span style={{ position: 'relative', zIndex: 1 }}>
                    Login as {ROLE_OPTIONS.find((r) => r.id === role)?.label}{' '}
                    <i className="bi bi-arrow-right ms-1"></i>
                  </span>
                </button>
              </form>

              <p className="text-muted small mb-0 mt-3">
                Student profile is personalized; attendance, timetable and campus activity are sample demo records.
              </p>

              <hr className="my-3" />

              <div className="rounded-3 p-3" style={{ background: 'rgba(99,102,241,0.04)' }}>
                <div className="d-flex justify-content-between align-items-center mb-2">
                  <span className="small fw-bold text-secondary">
                    <i className="bi bi-key-fill me-1"></i>Quick Demo — Click to Fill
                  </span>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  {data.users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      className="btn btn-sm btn-outline-secondary bg-white"
                      style={{ borderRadius: 10 }}
                      onClick={() => {
                        setRole(u.role);
                        setName(u.name);
                        setPassword(u.password);
                        setError('');
                      }}
                    >
                      <span className="badge text-bg-primary me-1 text-capitalize">{u.role}</span>
                      {u.name}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
