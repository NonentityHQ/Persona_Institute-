/**
 * "Choose Your Learning Mode" (homepage) content model + built-in defaults.
 * Anything published in Sanity (Studio > Pages > Home > Learning Modes) overrides these.
 */
export type LearningModesContent = {
  pill: string;
  titleBefore: string;
  titleAccent: string;
  intro: string;
  online: { tag: string; title: string; accent: string; description: string; features: string[]; image: string; imageAlt: string; primaryButton: string; secondaryButton: string };
  offline: { tag: string; title: string; accent: string; description: string; features: string[]; image: string; imageAlt: string; primaryButton: string; secondaryButton: string; centerName: string };
  demo: { tag: string; title: string; accent: string; text: string; steps: string[]; button: string };
};

export const DEFAULT_LEARNING_MODES: LearningModesContent = {
  pill: 'Learn the Way You Prefer',
  titleBefore: 'Choose Your',
  titleAccent: 'Learning Mode',
  intro: 'Learn English with Persona Institute — Join our Online Courses from anywhere or attend Offline Classes at our Learning Centers.',
  online: {
    tag: 'Learn from Anywhere',
    title: 'Online',
    accent: 'Courses',
    description: 'Join our live and recorded online classes with expert guidance, structured learning and complete practice support.',
    features: ['Live & Recorded Classes', 'Practice Worksheets', 'Learn on Mobile & Web', 'Personal Doubt Support'],
    image: '/images/learning-mode/online-ajay-sir.webp',
    imageAlt: 'Ajay Sir teaching an online English class',
    primaryButton: 'Explore Online Courses',
    secondaryButton: 'Try a Free Test',
  },
  offline: {
    tag: 'Learn at Our Centers',
    title: 'Offline',
    accent: 'Courses',
    description: 'Join our classroom programs for personalized learning, regular practice and real-time doubt support.',
    features: ['Classroom Learning', 'Expert Mentorship', 'Small Batch Size', 'Regular Tests & Practice'],
    image: '/images/learning-mode/offline-students.webp',
    imageAlt: 'Persona Institute students and teachers at the Khandwa center',
    primaryButton: 'Explore Offline Courses',
    secondaryButton: 'Find Nearest Center',
    centerName: 'Persona Institute, Khandwa',
  },
  demo: {
    tag: 'Experience Before You Join',
    title: 'Attend a Free Offline',
    accent: 'Demo Class',
    text: 'Visit our learning center, experience our teaching style and get a clear idea before enrolling.',
    steps: ['Choose Your|Preferred Date', 'Visit Our|Learning Center', 'Attend the|Demo Class'],
    button: 'Book Free Demo Class',
  },
};
