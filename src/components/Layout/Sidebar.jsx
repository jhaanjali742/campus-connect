import React from 'react';

export default function Sidebar({ items, activeTab, onSelectTab }) {
  return (
    <aside className="cc-sidebar p-3">
      <div className="text-uppercase text-muted fw-bold px-2 mb-2" style={{ fontSize: '0.7rem', letterSpacing: '0.06em' }}>
        Navigation
      </div>
      <nav className="d-flex flex-row flex-lg-column gap-1 overflow-auto">
        {items.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`cc-nav-btn text-nowrap ${activeTab === item.id ? 'active' : ''}`}
            onClick={() => onSelectTab(item.id)}
          >
            <i className={`bi ${item.icon}`}></i>
            <span className="flex-grow-1">{item.label}</span>
            {item.badge && (
              <span
                className={`badge rounded-pill ${
                  activeTab === item.id ? 'bg-white text-primary' : 'text-bg-light border'
                }`}
              >
                {item.badge}
              </span>
            )}
          </button>
        ))}
      </nav>
    </aside>
  );
}
