import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  getDocs,
  query,
  limit,
  serverTimestamp,
  Firestore,
} from 'firebase/firestore';
import fs from 'fs';
import path from 'path';

let db: Firestore | null = null;
let isConfigured = false;

// 1. Load Firebase configuration
try {
  let config: any = null;
  const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
  if (fs.existsSync(configPath)) {
    const raw = fs.readFileSync(configPath, 'utf-8');
    config = JSON.parse(raw);
  }

  if (config && config.projectId) {
    const app = getApps().length > 0 ? getApp() : initializeApp(config);
    db = getFirestore(app, config.firestoreDatabaseId || '(default)');
    isConfigured = true;
  }
} catch (err) {
  console.warn('Server Firestore initialization note:', err);
}

export const isFirestoreReady = (): boolean => isConfigured && db !== null;

// In-memory fallback caches for speed and offline resiliency
const memoryStore: Record<string, any> = {
  profiles: {},
  resumes: {},
  careerMatches: {},
  skillGaps: {},
  roadmaps: {},
  interviews: {},
  opportunities: [
    {
      id: 'opp-1',
      role: 'Python Backend Developer Intern',
      company: 'CloudSphere Technologies',
      location: 'Guwahati, Assam / Remote',
      workType: 'Internship',
      stipendOrSalary: '₹25,000 / month',
      requiredSkills: ['Python', 'Django', 'SQL', 'REST APIs'],
      matchPercentage: 94,
      deadline: 'In 12 days',
      applicantsCount: 68,
      description: 'Collaborate with engineering mentors to build and scale microservice APIs powering logistics analytics across Northeast India.',
    },
    {
      id: 'opp-2',
      role: 'Associate Software Engineer (Python/FastAPI)',
      company: 'Apex Digital Systems',
      location: 'Bengaluru / Hybrid',
      workType: 'Full Time',
      stipendOrSalary: '₹8.5 LPA – ₹11.0 LPA',
      requiredSkills: ['Python', 'PostgreSQL', 'Docker', 'FastAPI'],
      matchPercentage: 89,
      deadline: 'In 18 days',
      applicantsCount: 142,
      description: 'On-campus placement drive open to 2026/2027 graduates. High focus on clean code principles, database indexing, and unit test suites.',
    },
    {
      id: 'opp-3',
      role: 'Backend Engineering Intern',
      company: 'FinTrack Innovations',
      location: 'Remote',
      workType: 'Internship',
      stipendOrSalary: '₹30,000 / month',
      requiredSkills: ['Python', 'Django', 'Git', 'Redis'],
      matchPercentage: 86,
      deadline: 'In 5 days',
      applicantsCount: 94,
      description: 'Work on secure fintech API integration, transaction reconciliation, and automated regression test pipelines.',
    },
    {
      id: 'opp-4',
      role: 'Graduate Trainee - Full Stack (Python + React)',
      company: 'Vanguard Systems',
      location: 'Hyderabad / On-site',
      workType: 'Full Time',
      stipendOrSalary: '₹7.2 LPA – ₹9.5 LPA',
      requiredSkills: ['Python', 'React', 'JavaScript', 'SQL'],
      matchPercentage: 82,
      deadline: 'In 24 days',
      applicantsCount: 210,
      description: 'Rotational 12-month training program transitioning engineering graduates into high-impact full stack customer engineering teams.',
    },
    {
      id: 'opp-5',
      role: 'Junior Data & Backend Associate',
      company: 'Northeast Analytics Labs',
      location: 'Guwahati, Assam',
      workType: 'Full Time',
      stipendOrSalary: '₹6.0 LPA – ₹8.0 LPA',
      requiredSkills: ['Python', 'SQL', 'Data Analysis', 'Git'],
      matchPercentage: 80,
      deadline: 'In 15 days',
      applicantsCount: 54,
      description: 'Local placement opportunity working with regional government and private healthcare telemetry systems.',
    },
  ],
};

/**
 * Profile Operations
 */
export async function getProfile(userId: string) {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'profiles', userId));
      if (snap.exists()) {
        return snap.data();
      }
    } catch (e) {
      console.warn(`Firestore getProfile fallback for ${userId}:`, e);
    }
  }
  return memoryStore.profiles[userId] || null;
}

export async function saveProfile(userId: string, profileData: any) {
  memoryStore.profiles[userId] = {
    ...profileData,
    updatedAt: new Date().toISOString(),
  };

  if (db) {
    try {
      await setDoc(
        doc(db, 'profiles', userId),
        {
          ...profileData,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
    } catch (e) {
      console.warn(`Firestore saveProfile fallback for ${userId}:`, e);
    }
  }
  return memoryStore.profiles[userId];
}

/**
 * Resume Analysis Operations
 */
export async function saveResumeAnalysis(userId: string, resumeData: any) {
  const resumeId = `res-${Date.now()}`;
  const record = {
    ...resumeData,
    id: resumeId,
    userId,
    createdAt: new Date().toISOString(),
  };

  memoryStore.resumes[userId] = record;

  if (db) {
    try {
      await setDoc(doc(db, 'resumes', resumeId), {
        ...record,
        createdAt: serverTimestamp(),
      });
    } catch (e) {
      console.warn(`Firestore saveResumeAnalysis fallback:`, e);
    }
  }
  return record;
}

export async function getLatestResume(userId: string) {
  return memoryStore.resumes[userId] || null;
}

/**
 * Career Matches Operations
 */
export async function saveCareerMatches(userId: string, matches: any[]) {
  memoryStore.careerMatches[userId] = matches;
  if (db) {
    try {
      await setDoc(doc(db, 'careerMatches', userId), {
        userId,
        matches,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      console.warn(`Firestore saveCareerMatches fallback:`, e);
    }
  }
  return matches;
}

export async function getCareerMatches(userId: string) {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'careerMatches', userId));
      if (snap.exists()) {
        return snap.data().matches;
      }
    } catch (e) {
      console.warn(`Firestore getCareerMatches fallback:`, e);
    }
  }
  return memoryStore.careerMatches[userId] || null;
}

/**
 * Roadmap Operations
 */
export async function saveRoadmap(userId: string, roadmap: any[]) {
  memoryStore.roadmaps[userId] = roadmap;
  if (db) {
    try {
      await setDoc(doc(db, 'roadmaps', userId), {
        userId,
        roadmap,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      console.warn(`Firestore saveRoadmap fallback:`, e);
    }
  }
  return roadmap;
}

export async function getRoadmap(userId: string) {
  if (db) {
    try {
      const snap = await getDoc(doc(db, 'roadmaps', userId));
      if (snap.exists()) {
        return snap.data().roadmap;
      }
    } catch (e) {
      console.warn(`Firestore getRoadmap fallback:`, e);
    }
  }
  return memoryStore.roadmaps[userId] || null;
}

/**
 * Interview Sessions Operations
 */
export async function saveInterviewSession(userId: string, sessionId: string, data: any) {
  if (!memoryStore.interviews[userId]) {
    memoryStore.interviews[userId] = {};
  }
  memoryStore.interviews[userId][sessionId] = data;

  if (db) {
    try {
      await setDoc(doc(db, 'interviews', userId, 'sessions', sessionId), {
        ...data,
        updatedAt: serverTimestamp(),
      });
    } catch (e) {
      console.warn(`Firestore saveInterviewSession fallback:`, e);
    }
  }
  return data;
}

/**
 * Placement Opportunities Operations
 */
export async function getOpportunities(searchQuery?: string, filterSkill?: string) {
  let list = memoryStore.opportunities;

  if (db) {
    try {
      const snap = await getDocs(query(collection(db, 'opportunities'), limit(50)));
      if (!snap.empty) {
        list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      }
    } catch (e) {
      // Use in-memory default opportunities
    }
  }

  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    list = list.filter(
      (opp: any) =>
        opp.role?.toLowerCase().includes(q) ||
        opp.company?.toLowerCase().includes(q) ||
        opp.location?.toLowerCase().includes(q)
    );
  }

  if (filterSkill) {
    const s = filterSkill.toLowerCase();
    list = list.filter((opp: any) =>
      opp.requiredSkills?.some((req: string) => req.toLowerCase().includes(s))
    );
  }

  return list;
}
