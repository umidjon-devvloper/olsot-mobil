import { ProductGrade } from '../services/types';

export interface GradeInfo {
  key: ProductGrade;
  code: string;
  emoji: string;
  color: string;
  gradient: [string, string];
  i18nKey: 'grades.s_plus' | 'grades.s1' | 'grades.cpo' | 'grades.as_is';
  /** Tovar turi — 'used' (ishlatilgan) yoki 'refurbished' (qayta tiklangan) */
  type: 'used' | 'refurbished';
}

export const GRADES: GradeInfo[] = [
  {
    key: 's_plus',
    code: 'S+',
    emoji: '⭐',
    color: '#10B981',
    gradient: ['#10B981', '#059669'],
    i18nKey: 'grades.s_plus',
    type: 'used',
  },
  {
    key: 's1',
    code: 'S1',
    emoji: '✨',
    color: '#3B82F6',
    gradient: ['#3B82F6', '#2563EB'],
    i18nKey: 'grades.s1',
    type: 'used',
  },
  {
    key: 'cpo',
    code: 'CPO',
    emoji: '🍏',
    color: '#8B5CF6',
    gradient: ['#8B5CF6', '#7C3AED'],
    i18nKey: 'grades.cpo',
    type: 'refurbished',
  },
  {
    key: 'as_is',
    code: 'AS-IS',
    emoji: '📦',
    color: '#F59E0B',
    gradient: ['#F59E0B', '#D97706'],
    i18nKey: 'grades.as_is',
    type: 'used',
  },
];

export const getGradeInfo = (key?: ProductGrade | null): GradeInfo | undefined =>
  GRADES.find((g) => g.key === key);
