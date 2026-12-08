export interface EducationEntry {
  institution: string;
  credential: string;
  location?: string;
  year: string;
  result: string;
}

export const education: readonly EducationEntry[] = [
  {
    institution: "St. Martin's Engineering College",
    credential: 'B.Tech CSE',
    location: 'Hyderabad',
    year: 'Expected 2027',
    result: 'Current CGPA 8.34',
  },
  {
    institution: 'Sri Chaitanya Junior Kalasala',
    credential: 'Intermediate (MPC)',
    year: '2023',
    result: '93%',
  },
  {
    institution: 'Shanti Vidya Niketan High School',
    credential: 'SSC',
    year: '2021',
    result: 'GPA 10/10',
  },
] as const;
