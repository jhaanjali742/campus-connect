import React, { createContext, useContext, useEffect, useState } from 'react';
import usersSeed from '../data/users.json';
import academicsSeed from '../data/academics.json';
import pulseSeed from '../data/campusPulse.json';
import collabSeed from '../data/collaborations.json';
import insightsSeed from '../data/insights.json';
import supportSeed from '../data/support.json';
import { analyzePostGuardrails } from '../utils/helpers';

const STORAGE_KEY = 'campusconnect_state_v1';
const USER_STORAGE_KEY = 'campusconnect_current_user_v1';

const CampusContext = createContext(null);

function getInitialData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const savedData = JSON.parse(saved);
      return {
        ...savedData,
        users: usersSeed.map((user) => ({
          ...savedData.users?.find((savedUser) => savedUser.id === user.id),
          ...user,
        })),
        insights: {
          ...savedData.insights,
          pyqVault: (savedData.insights?.pyqVault || insightsSeed.pyqVault).map((item) =>
            item.id === 'pyq-1' ? { ...item, uploader: 'Anjali Jha' } : item
          ),
        },
      };
    }
  } catch (err) {
    console.warn('Could not read saved CampusConnect state, using seed JSON.', err);
  }
  return {
    users: usersSeed,
    academics: academicsSeed,
    pulse: pulseSeed,
    collab: collabSeed,
    insights: insightsSeed,
    support: supportSeed,
  };
}

function getInitialUser() {
  try {
    const saved = localStorage.getItem(USER_STORAGE_KEY);
    if (!saved) return null;
    const savedUser = JSON.parse(saved);
    return usersSeed.find((user) => user.id === savedUser.id) || savedUser;
  } catch {
    return null;
  }
}

const BUILDING_COORDS = {
  'Main Auditorium': { x: 24, y: 36 },
  'Central Library': { x: 58, y: 28 },
  'Tech Block B': { x: 74, y: 64 },
  Cafeteria: { x: 38, y: 72 },
  'Hostel Gate': { x: 18, y: 78 },
};

export function CampusProvider({ children }) {
  const [data, setData] = useState(getInitialData);
  const [currentUser, setCurrentUser] = useState(getInitialUser);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.warn('Unable to persist state to localStorage.', err);
    }
  }, [data]);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(currentUser));
      } else {
        localStorage.removeItem(USER_STORAGE_KEY);
      }
    } catch {
      // ignore storage errors
    }
  }, [currentUser]);

  // Keep multiple tabs synchronized when Authority updates attendance
  useEffect(() => {
    function handleStorage(e) {
      if (e.key === STORAGE_KEY && e.newValue) {
        setData(JSON.parse(e.newValue));
      }
    }
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((prev) => (prev && Date.now() - prev.id >= 3200 ? null : prev));
    }, 3400);
  };

  const login = (name, password, role) => {
    const trimmedName = (name || '').trim().toLowerCase();
    const matched = data.users.find(
      (u) =>
        u.role === role &&
        u.name.toLowerCase() === trimmedName &&
        u.password === password
    );
    if (!matched) {
      return {
        ok: false,
        error: 'Invalid name, password, or selected user role. Try one of the quick demo accounts below.',
      };
    }
    setCurrentUser(matched);
    showToast(`Welcome back, ${matched.name}!`, 'success');
    return { ok: true, user: matched };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const resetDemoData = () => {
    const fresh = {
      users: usersSeed,
      academics: academicsSeed,
      pulse: pulseSeed,
      collab: collabSeed,
      insights: insightsSeed,
      support: supportSeed,
    };
    setData(fresh);
    if (currentUser) {
      const refreshedUser = fresh.users.find((u) => u.id === currentUser.id) || null;
      setCurrentUser(refreshedUser);
    }
    showToast('Demo data restored to original JSON defaults.', 'info');
  };

  // --- Authority Actions ---
  const markAttendance = (studentId, subjectCode, isPresent) => {
    setData((prev) => {
      const studentRecords = prev.academics.attendance[studentId] || [];
      const updatedRecords = studentRecords.map((item) => {
        if (item.code !== subjectCode) return item;
        return {
          ...item,
          attended: isPresent ? item.attended + 1 : item.attended,
          total: item.total + 1,
          lastUpdated: 'Just now (Authority)',
        };
      });
      return {
        ...prev,
        academics: {
          ...prev.academics,
          attendance: {
            ...prev.academics.attendance,
            [studentId]: updatedRecords,
          },
        },
      };
    });
    showToast(
      `Marked ${isPresent ? 'Present' : 'Absent'} for ${subjectCode}. Student & Parent views updated live!`,
      isPresent ? 'success' : 'warning'
    );
  };

  const setSubjectAttendance = (studentId, subjectCode, attended, total) => {
    const safeTotal = Math.max(1, Number(total) || 1);
    const safeAttended = Math.min(safeTotal, Math.max(0, Number(attended) || 0));
    setData((prev) => {
      const studentRecords = prev.academics.attendance[studentId] || [];
      const updatedRecords = studentRecords.map((item) =>
        item.code === subjectCode
          ? {
              ...item,
              attended: safeAttended,
              total: safeTotal,
              lastUpdated: 'Just now (Authority Edit)',
            }
          : item
      );
      return {
        ...prev,
        academics: {
          ...prev.academics,
          attendance: {
            ...prev.academics.attendance,
            [studentId]: updatedRecords,
          },
        },
      };
    });
    showToast(`Updated ${subjectCode} attendance record.`, 'success');
  };

  const addAnnouncement = ({ title, body, category, urgent }) => {
    const newAnn = {
      id: `ann-${Date.now()}`,
      title,
      body,
      category: category || 'General',
      urgent: Boolean(urgent),
      author: currentUser?.name || 'College Authority',
      date: 'Just now',
    };
    setData((prev) => ({
      ...prev,
      academics: {
        ...prev.academics,
        announcements: [newAnn, ...prev.academics.announcements],
      },
    }));
    showToast('Official announcement published to Student & Parent portals.', 'success');
  };

  const addAssignment = ({ subject, code, title, dueDate, priority }) => {
    const newAsg = {
      id: `asg-${Date.now()}`,
      subject,
      code,
      title,
      dueDate,
      priority: priority || 'Medium',
      completedBy: [],
    };
    setData((prev) => ({
      ...prev,
      academics: {
        ...prev.academics,
        assignments: [newAsg, ...prev.academics.assignments],
      },
    }));
    showToast('New assignment added for students.', 'success');
  };

  // --- Student Academic Actions ---
  const toggleAssignmentComplete = (assignmentId, studentId) => {
    setData((prev) => ({
      ...prev,
      academics: {
        ...prev.academics,
        assignments: prev.academics.assignments.map((asg) => {
          if (asg.id !== assignmentId) return asg;
          const exists = asg.completedBy.includes(studentId);
          return {
            ...asg,
            completedBy: exists
              ? asg.completedBy.filter((id) => id !== studentId)
              : [...asg.completedBy, studentId],
          };
        }),
      },
    }));
  };

  const addPersonalNote = ({ ownerId, subject, title, content }) => {
    const newNote = {
      id: `note-${Date.now()}`,
      ownerId,
      subject,
      title,
      content,
      updatedAt: 'Just now',
    };
    setData((prev) => ({
      ...prev,
      academics: {
        ...prev.academics,
        personalNotes: [newNote, ...prev.academics.personalNotes],
      },
    }));
    showToast('Quick note saved.', 'success');
  };

  const deletePersonalNote = (noteId) => {
    setData((prev) => ({
      ...prev,
      academics: {
        ...prev.academics,
        personalNotes: prev.academics.personalNotes.filter((n) => n.id !== noteId),
      },
    }));
  };

  // --- Campus Pulse Actions ---
  const reportFacilityCrowd = (facilityId, status) => {
    const map = {
      Quiet: { occupancy: 25, ratio: 0.75, waitTime: 'No wait' },
      Moderate: { occupancy: 58, ratio: 0.42, waitTime: '~3 min wait' },
      Packed: { occupancy: 91, ratio: 0.09, waitTime: '~15 min queue' },
    };
    const preset = map[status] || map.Moderate;

    setData((prev) => ({
      ...prev,
      pulse: {
        ...prev.pulse,
        facilities: prev.pulse.facilities.map((f) => {
          if (f.id !== facilityId) return f;
          return {
            ...f,
            status,
            occupancy: preset.occupancy,
            seatsFree: Math.max(2, Math.round(f.totalSeats * preset.ratio)),
            waitTime: preset.waitTime,
            lastUpdated: 'Just now',
            updatedBy: `Crowd Report (${currentUser?.name || 'Student'})`,
          };
        }),
      },
    }));
    showToast(`Live crowd status updated to "${status}".`, 'info');
  };

  const addFreebieAlert = ({ title, location, source, quantityLeft }) => {
    const alert = {
      id: `free-${Date.now()}`,
      title,
      location,
      source,
      quantityLeft,
      postedAt: 'Just now',
      postedBy: currentUser?.name || 'Verified Student',
      claims: 1,
      active: true,
    };
    setData((prev) => ({
      ...prev,
      pulse: {
        ...prev.pulse,
        freebies: [alert, ...prev.pulse.freebies],
      },
    }));
    showToast('Freebie alert broadcasted to campus feed!', 'success');
  };

  const claimFreebie = (freebieId) => {
    setData((prev) => ({
      ...prev,
      pulse: {
        ...prev.pulse,
        freebies: prev.pulse.freebies.map((f) =>
          f.id === freebieId ? { ...f, claims: f.claims + 1 } : f
        ),
      },
    }));
    showToast('Marked as "On my way!" — hurry before it runs out.', 'info');
  };

  const addRide = ({ from, to, departure, vehicle, seatsTotal, farePerPerson }) => {
    const newRide = {
      id: `ride-${Date.now()}`,
      driver: `${currentUser?.name || 'Student'} (${currentUser?.semester || 'Verified'})`,
      from,
      to,
      departure,
      vehicle,
      seatsTotal: Number(seatsTotal) || 3,
      seatsLeft: Number(seatsTotal) || 3,
      farePerPerson,
      joinedBy: [],
    };
    setData((prev) => ({
      ...prev,
      pulse: {
        ...prev.pulse,
        rides: [newRide, ...prev.pulse.rides],
      },
    }));
    showToast('Ride-share listing posted!', 'success');
  };

  const joinRide = (rideId, userId) => {
    setData((prev) => ({
      ...prev,
      pulse: {
        ...prev.pulse,
        rides: prev.pulse.rides.map((r) => {
          if (r.id !== rideId) return r;
          const already = r.joinedBy.includes(userId);
          if (already) {
            return {
              ...r,
              seatsLeft: r.seatsLeft + 1,
              joinedBy: r.joinedBy.filter((id) => id !== userId),
            };
          }
          if (r.seatsLeft <= 0) return r;
          return {
            ...r,
            seatsLeft: r.seatsLeft - 1,
            joinedBy: [...r.joinedBy, userId],
          };
        }),
      },
    }));
  };

  // --- Micro-Collaborations & Skill Bartering ---
  const addLfgPost = ({ title, category, skillsNeeded, commitment, spotsLeft, description }) => {
    const post = {
      id: `lfg-${Date.now()}`,
      title,
      category,
      author: `${currentUser?.name || 'Student'} (${currentUser?.semester || 'CSE'})`,
      skillsNeeded: skillsNeeded
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      commitment,
      spotsLeft: Number(spotsLeft) || 2,
      description,
      joined: false,
    };
    setData((prev) => ({
      ...prev,
      collab: {
        ...prev.collab,
        lfgPosts: [post, ...prev.collab.lfgPosts],
      },
    }));
    showToast('Team LFG card posted!', 'success');
  };

  const toggleJoinLfg = (lfgId) => {
    setData((prev) => ({
      ...prev,
      collab: {
        ...prev.collab,
        lfgPosts: prev.collab.lfgPosts.map((p) => {
          if (p.id !== lfgId) return p;
          const nextJoined = !p.joined;
          return {
            ...p,
            joined: nextJoined,
            spotsLeft: nextJoined ? Math.max(0, p.spotsLeft - 1) : p.spotsLeft + 1,
          };
        }),
      },
    }));
  };

  const addSkillSwap = ({ offering, seeking, duration }) => {
    const swap = {
      id: `swap-${Date.now()}`,
      user: currentUser?.name || 'Verified Student',
      branch: currentUser?.semester || 'Campus Member',
      offering,
      seeking,
      duration,
      status: 'Open',
    };
    setData((prev) => ({
      ...prev,
      collab: {
        ...prev.collab,
        skillSwaps: [swap, ...prev.collab.skillSwaps],
      },
    }));
    showToast('Skill-Swap offer listed!', 'success');
  };

  const proposeSwap = (swapId) => {
    setData((prev) => ({
      ...prev,
      collab: {
        ...prev.collab,
        skillSwaps: prev.collab.skillSwaps.map((s) =>
          s.id === swapId
            ? { ...s, status: s.status === 'Open' ? 'Swap Requested' : 'Open' }
            : s
        ),
      },
    }));
  };

  const addMarketplaceItem = ({ title, type, price, condition, category, pickup }) => {
    const item = {
      id: `mkt-${Date.now()}`,
      title,
      type,
      price,
      condition,
      seller: currentUser?.name || 'Verified Student',
      category,
      pickup,
      reserved: false,
    };
    setData((prev) => ({
      ...prev,
      collab: {
        ...prev.collab,
        marketplace: [item, ...prev.collab.marketplace],
      },
    }));
    showToast('Item listed on verified campus marketplace!', 'success');
  };

  const toggleReserveItem = (itemId) => {
    setData((prev) => ({
      ...prev,
      collab: {
        ...prev.collab,
        marketplace: prev.collab.marketplace.map((m) =>
          m.id === itemId ? { ...m, reserved: !m.reserved } : m
        ),
      },
    }));
  };

  // --- Academic Insights & Gamified PYQ Vault ---
  const addCourseReview = ({
    courseCode,
    courseName,
    professor,
    overallRating,
    workload,
    grading,
    attendancePolicy,
    reviewText,
  }) => {
    const rev = {
      id: `rev-${Date.now()}`,
      courseCode,
      courseName,
      professor,
      overallRating: Number(overallRating) || 4.0,
      workload,
      grading,
      attendancePolicy,
      reviewText,
      verifiedBatch: `Verified .edu · ${currentUser?.semester || 'Student'}`,
      helpfulCount: 1,
    };
    setData((prev) => ({
      ...prev,
      insights: {
        ...prev.insights,
        reviews: [rev, ...prev.insights.reviews],
      },
    }));
    showToast('Verified course review published!', 'success');
  };

  const markReviewHelpful = (reviewId) => {
    setData((prev) => ({
      ...prev,
      insights: {
        ...prev.insights,
        reviews: prev.insights.reviews.map((r) =>
          r.id === reviewId ? { ...r, helpfulCount: r.helpfulCount + 1 } : r
        ),
      },
    }));
  };

  const uploadPyqNote = ({ title, subject, semester, type, previewSummary }) => {
    const reward = 35;
    const item = {
      id: `pyq-${Date.now()}`,
      title,
      subject,
      semester,
      type,
      uploader: currentUser?.name || 'Verified Student',
      pointsReward: reward,
      unlockCost: 0,
      downloads: 1,
      previewSummary,
    };

    setData((prev) => {
      const updatedUsers = prev.users.map((u) =>
        u.id === currentUser?.id
          ? { ...u, campusPoints: (u.campusPoints || 0) + reward }
          : u
      );
      return {
        ...prev,
        users: updatedUsers,
        insights: {
          ...prev.insights,
          pyqVault: [item, ...prev.insights.pyqVault],
        },
      };
    });

    if (currentUser?.role === 'student') {
      setCurrentUser((prev) =>
        prev ? { ...prev, campusPoints: (prev.campusPoints || 0) + reward } : prev
      );
    }
    showToast(`Uploaded to Vault! You earned +${reward} CampusXP points.`, 'success');
  };

  const unlockPyq = (pyqId) => {
    const target = data.insights.pyqVault.find((p) => p.id === pyqId);
    if (!target) return;

    if (
      currentUser?.role === 'student' &&
      target.unlockCost > 0 &&
      (currentUser.campusPoints || 0) < target.unlockCost
    ) {
      showToast('Not enough CampusXP! Upload notes to earn points first.', 'danger');
      return;
    }

    setData((prev) => ({
      ...prev,
      users: prev.users.map((u) =>
        u.id === currentUser?.id
          ? { ...u, campusPoints: Math.max(0, (u.campusPoints || 0) - target.unlockCost) }
          : u
      ),
      insights: {
        ...prev.insights,
        pyqVault: prev.insights.pyqVault.map((p) =>
          p.id === pyqId ? { ...p, downloads: p.downloads + 1, unlockCost: 0 } : p
        ),
      },
    }));

    if (currentUser?.role === 'student' && target.unlockCost > 0) {
      setCurrentUser((prev) =>
        prev
          ? { ...prev, campusPoints: Math.max(0, (prev.campusPoints || 0) - target.unlockCost) }
          : prev
      );
    }
    showToast(`Downloaded "${target.title}".`, 'success');
  };

  // --- Anonymous Support & Lost & Found ---
  const addConfession = ({ tag, text }) => {
    const check = analyzePostGuardrails(text);
    if (check.hasToxic) {
      showToast(
        'Guardrail triggered: Please rephrase respectfully without personal attacks or harmful words.',
        'danger'
      );
      return { ok: false };
    }

    const post = {
      id: `conf-${Date.now()}`,
      tag,
      text,
      timestamp: 'Just now',
      relatableCount: 1,
      flagged: false,
      needsCounselingBanner: check.needsSupport,
      replies: [],
    };
    setData((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        confessions: [post, ...prev.support.confessions],
      },
    }));
    showToast('Posted anonymously with community guardrails active.', 'success');
    return { ok: true };
  };

  const toggleRelatableConfession = (confId) => {
    setData((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        confessions: prev.support.confessions.map((c) =>
          c.id === confId ? { ...c, relatableCount: c.relatableCount + 1 } : c
        ),
      },
    }));
  };

  const addConfessionReply = (confId, replyText) => {
    if (!replyText.trim()) return;
    const check = analyzePostGuardrails(replyText);
    if (check.hasToxic) {
      showToast('Reply blocked by safety guardrail.', 'danger');
      return;
    }
    setData((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        confessions: prev.support.confessions.map((c) =>
          c.id === confId ? { ...c, replies: [...c.replies, replyText.trim()] } : c
        ),
      },
    }));
  };

  const removeConfession = (confId) => {
    setData((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        confessions: prev.support.confessions.filter((c) => c.id !== confId),
      },
    }));
    showToast('Post removed by Authority moderation.', 'info');
  };

  const addLostFoundItem = ({ status, item, building, spot, contact }) => {
    const baseCoord = BUILDING_COORDS[building] || { x: 50, y: 50 };
    const jitterX = Math.min(88, Math.max(12, baseCoord.x + Math.round(Math.random() * 10 - 5)));
    const jitterY = Math.min(84, Math.max(16, baseCoord.y + Math.round(Math.random() * 10 - 5)));

    const newItem = {
      id: `lf-${Date.now()}`,
      status,
      item,
      building,
      spot,
      pin: { x: jitterX, y: jitterY },
      postedAt: 'Just now',
      contact,
      claimed: false,
    };

    setData((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        lostFound: [newItem, ...prev.support.lostFound],
      },
    }));
    showToast(`Pinned "${item}" at ${building} on campus map!`, 'success');
  };

  const toggleClaimLostFound = (itemId) => {
    setData((prev) => ({
      ...prev,
      support: {
        ...prev.support,
        lostFound: prev.support.lostFound.map((lf) =>
          lf.id === itemId ? { ...lf, claimed: !lf.claimed } : lf
        ),
      },
    }));
  };

  const value = {
    data,
    currentUser,
    toast,
    showToast,
    login,
    logout,
    resetDemoData,
    markAttendance,
    setSubjectAttendance,
    addAnnouncement,
    addAssignment,
    toggleAssignmentComplete,
    addPersonalNote,
    deletePersonalNote,
    reportFacilityCrowd,
    addFreebieAlert,
    claimFreebie,
    addRide,
    joinRide,
    addLfgPost,
    toggleJoinLfg,
    addSkillSwap,
    proposeSwap,
    addMarketplaceItem,
    toggleReserveItem,
    addCourseReview,
    markReviewHelpful,
    uploadPyqNote,
    unlockPyq,
    addConfession,
    toggleRelatableConfession,
    addConfessionReply,
    removeConfession,
    addLostFoundItem,
    toggleClaimLostFound,
  };

  return <CampusContext.Provider value={value}>{children}</CampusContext.Provider>;
}

export function useCampus() {
  const ctx = useContext(CampusContext);
  if (!ctx) throw new Error('useCampus must be used inside CampusProvider');
  return ctx;
}
