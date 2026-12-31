
import type { Course } from '../types'


export const mockCourses: Course[] = [

  {
    code: 'ICS 31',
    title: 'Introduction to Programming',
    units: 4,
    prerequisites: [],
    alternative_prerequisites: [],
    offered_quarters: [
      'Fall',
      'Winter',
      'Spring',
    ],
  },

  {
    code: 'ICS 32',
    title: 'Programming with Software Libraries',
    units: 4,
    prerequisites: ['ICS 31'],
    alternative_prerequisites: [],
    offered_quarters: [
      'Fall',
      'Winter',
      'Spring',
    ],
  },

  {
    code: 'ICS 33',
    title: 'Intermediate Programming',
    units: 4,
    prerequisites: [],
    alternative_prerequisites: [
      ['ICS 32', 'ICS H32'],
    ],
    offered_quarters: [
      'Fall',
      'Winter',
      'Spring',
    ],
  },

  {
    code: 'MATH 2A',
    title: 'Single-Variable Calculus I',
    units: 4,
    prerequisites: [],
    alternative_prerequisites: [],
    offered_quarters: [
      'Fall',
      'Winter',
      'Spring',
    ],
  },

  {
    code: 'MATH 2B',
    title: 'Single-Variable Calculus II',
    units: 4,
    prerequisites: ['MATH 2A'],
    alternative_prerequisites: [],
    offered_quarters: [
      'Fall',
      'Winter',
      'Spring',
    ],
  },

  {
    code: 'CS 178',
    title: 'Machine Learning and Data-Mining',
    units: 4,
    prerequisites: ['MATH 2B'],
    alternative_prerequisites: [],
    offered_quarters: [
      'Fall',
      'Winter',
      'Spring',
    ],
  },

  {
    code: 'STATS 67',
    title: 'Introduction to Probability and Statistics',
    units: 4,
    prerequisites: ['MATH 2B'],
    alternative_prerequisites: [],
    offered_quarters: [
      'Fall',
      'Winter',
      'Spring',
    ],
  },

]
