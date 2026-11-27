import React, { useEffect, useState } from 'react';
import { CampusProvider, useCampus } from './context/CampusContext';
import LoginPage from './components/Auth/LoginPage';
import Navbar from './components/Layout/Navbar';
import Sidebar from './components/Layout/Sidebar';
import StudentDashboard from './components/Student/StudentDashboard';
import AttendanceTracker from './components/Student/AttendanceTracker';
import AssignmentsAndNotes from './components/Student/AssignmentsAndNotes';
import ClassSchedule from './components/Student/ClassSchedule';
import ParentPortal from './components/Parent/ParentPortal';
import AuthorityPortal from './components/Authority/AuthorityPortal';
import CampusPulse from './components/Pulse/CampusPulse';
import MicroCollabHub from './components/Collab/MicroCollabHub';
import AcademicInsights from './components/Insights/AcademicInsights';
import SupportAndLostFound from './components/Support/SupportAndLostFound';

function AppShell() {
  const { currentUser, toast, data } = useCampus();
  const [activeTab, setActiveTab] = useState('dashboard');

  useEffect(() => {
    if (currentUser?.role === 'parent') {
      setActiveTab('parent-digest');
    } else if (currentUser?.role === 'authority') {
      setActiveTab('authority-console');
    } else {
      setActiveTab('dashboard');
    }
  }, [currentUser?.id, currentUser?.role]);

  if (!currentUser) {
    return (
      <>
        <LoginPage />
        {toast && <ToastBanner toast={toast} />}
      </>
    );
  }

  const studentNav = [
    { id: 'dashboard', label: 'Overview', icon: 'bi-grid-1x2-fill' },
    { id: 'pulse', label: 'Campus Pulse', icon: 'bi-broadcast', badge: 'Feed' },
    { id: 'attendance', label: 'Attendance', icon: 'bi-calendar2-check-fill' },
    { id: 'assignments', label: 'Tasks & Notes', icon: 'bi-journal-bookmark-fill' },
    { id: 'schedule', label: 'Timetable', icon: 'bi-clock-fill' },
    { id: 'collab', label: 'LFG & Barter', icon: 'bi-people-fill' },
    { id: 'insights', label: 'PYQs & Reviews', icon: 'bi-award-fill' },
    { id: 'support', label: 'Support & Map', icon: 'bi-geo-alt-fill' },
  ];

  const parentNav = [
    { id: 'parent-digest', label: 'Parent Digest', icon: 'bi-house-heart-fill', badge: 'Short Text' },
  ];

  const authorityNav = [
    { id: 'authority-console', label: 'Authority Console', icon: 'bi-shield-check', badge: 'Admin' },
    { id: 'pulse', label: 'Campus Pulse', icon: 'bi-broadcast' },
    { id: 'insights', label: 'PYQs & Reviews', icon: 'bi-award-fill' },
    { id: 'support', label: 'Support & Map', icon: 'bi-geo-alt-fill' },
  ];

  const navItems =
    currentUser.role === 'parent'
      ? parentNav
      : currentUser.role === 'authority'
      ? authorityNav
      : studentNav;

  const renderContent = () => {
    if (currentUser.role === 'parent') {
      return <ParentPortal />;
    }
    if (currentUser.role === 'authority' && activeTab === 'authority-console') {
      return <AuthorityPortal />;
    }

    switch (activeTab) {
      case 'dashboard':
        return <StudentDashboard onNavigate={setActiveTab} />;
      case 'attendance':
        return <AttendanceTracker />;
      case 'assignments':
        return <AssignmentsAndNotes />;
      case 'schedule':
        return <ClassSchedule />;
      case 'pulse':
        return <CampusPulse />;
      case 'collab':
        return <MicroCollabHub />;
      case 'insights':
        return <AcademicInsights />;
      case 'support':
        return <SupportAndLostFound />;
      default:
        return <StudentDashboard onNavigate={setActiveTab} />;
    }
  };

  const pendingCount =
    currentUser.role === 'student'
      ? data.academics.assignments.filter((a) => !a.completedBy.includes(currentUser.id)).length
      : null;

  const enrichedNav = navItems.map((item) =>
    item.id === 'assignments' && pendingCount !== null
      ? { ...item, badge: pendingCount > 0 ? String(pendingCount) : null }
      : item
  );

  return (
    <div className="cc-app-shell">
      <Navbar />
      <div className="d-flex flex-column flex-lg-row flex-grow-1">
        <Sidebar items={enrichedNav} activeTab={activeTab} onSelectTab={setActiveTab} />
        <main className="flex-grow-1 p-3 p-lg-4">
          <div className="container-fluid px-0" style={{ maxWidth: 1240 }}>
            {renderContent()}
          </div>
        </main>
      </div>
      {toast && <ToastBanner toast={toast} />}
    </div>
  );
}

function ToastBanner({ toast }) {
  const bg =
    toast.type === 'danger'
      ? 'text-bg-danger'
      : toast.type === 'warning'
      ? 'text-bg-warning'
      : toast.type === 'info'
      ? 'text-bg-info text-white'
      : 'text-bg-success';

  return (
    <div
      className="position-fixed bottom-0 end-0 p-3"
      style={{ zIndex: 1080 }}
    >
      <div className={`toast show align-items-center border-0 shadow ${bg}`} role="alert">
        <div className="d-flex">
          <div className="toast-body fw-medium">{toast.message}</div>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <CampusProvider>
      <AppShell />
    </CampusProvider>
  );
}
