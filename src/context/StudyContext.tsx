import React, { createContext, useContext, useState, useEffect } from 'react';

export type LearningStyle = 'visual' | 'practice' | 'explanation';

export interface UserProfile {
  name: string;
  level: number;
  xp: number;
  streak: number;
  lastStudyDate: string;
  learningStyle: LearningStyle;
  weakAreas: string[];
  subjects: string[];
  examDate: string;
  studyHours: number;
  practiceTestsCompleted: number;
  averageScore: number;
  achievements: string[];
}

interface StudyContextType {
  profile: UserProfile;
  updateProfile: (updates: Partial<UserProfile>) => void;
  addXP: (amount: number) => void;
  recordStudySession: (durationMinutes: number) => void;
  completePracticeTest: (score: number, weakTopics: string[]) => void;
}

const defaultProfile: UserProfile = {
  name: 'Student',
  level: 1,
  xp: 0,
  streak: 0,
  lastStudyDate: new Date().toISOString(),
  learningStyle: 'visual',
  weakAreas: ['Calculus', 'Physics - Kinematics'],
  subjects: ['Math', 'Physics', 'Chemistry'],
  examDate: '2026-06-15',
  studyHours: 0,
  practiceTestsCompleted: 0,
  averageScore: 0,
  achievements: ['First Login'],
};

const StudyContext = createContext<StudyContextType | undefined>(undefined);

export const StudyProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [profile, setProfile] = useState<UserProfile>(() => {
    const saved = localStorage.getItem('study_profile');
    return saved ? JSON.parse(saved) : defaultProfile;
  });

  useEffect(() => {
    localStorage.setItem('study_profile', JSON.stringify(profile));
  }, [profile]);

  const updateProfile = (updates: Partial<UserProfile>) => {
    setProfile(prev => ({ ...prev, ...updates }));
  };

  const addXP = (amount: number) => {
    setProfile(prev => {
      let newXp = prev.xp + amount;
      let newLevel = prev.level;
      const xpNeeded = newLevel * 1000;
      
      if (newXp >= xpNeeded) {
        newLevel += 1;
        newXp -= xpNeeded;
        // Could add a level up achievement here
      }
      
      return { ...prev, xp: newXp, level: newLevel };
    });
  };

  const recordStudySession = (durationMinutes: number) => {
    setProfile(prev => {
      const today = new Date().toDateString();
      const lastStudy = new Date(prev.lastStudyDate).toDateString();
      
      let newStreak = prev.streak;
      if (today !== lastStudy) {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        if (lastStudy === yesterday.toDateString()) {
          newStreak += 1;
        } else {
          newStreak = 1;
        }
      }

      return {
        ...prev,
        studyHours: prev.studyHours + (durationMinutes / 60),
        streak: newStreak,
        lastStudyDate: new Date().toISOString(),
      };
    });
    addXP(durationMinutes * 10); // 10 XP per minute
  };

  const completePracticeTest = (score: number, weakTopics: string[]) => {
    setProfile(prev => {
      const newTotalScore = (prev.averageScore * prev.practiceTestsCompleted) + score;
      const newCompleted = prev.practiceTestsCompleted + 1;
      const newAverage = newTotalScore / newCompleted;
      
      // Update weak areas by adding new ones and keeping existing ones (unique)
      const newWeakAreas = Array.from(new Set([...prev.weakAreas, ...weakTopics]));
      
      let newAchievements = [...prev.achievements];
      if (score >= 90 && !newAchievements.includes('90% Club')) {
          newAchievements.push('90% Club');
      }

      return {
        ...prev,
        practiceTestsCompleted: newCompleted,
        averageScore: newAverage,
        weakAreas: newWeakAreas,
        achievements: newAchievements
      };
    });
    addXP(500 + (score * 5)); // Base XP + score bonus
  };

  return (
    <StudyContext.Provider value={{ profile, updateProfile, addXP, recordStudySession, completePracticeTest }}>
      {children}
    </StudyContext.Provider>
  );
};

export const useStudyContext = () => {
  const context = useContext(StudyContext);
  if (context === undefined) {
    throw new Error('useStudyContext must be used within a StudyProvider');
  }
  return context;
};
