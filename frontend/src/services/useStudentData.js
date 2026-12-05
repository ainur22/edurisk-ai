import useApiData from './useApiData'

export default function useStudentData() {
  const { data, loading, error } = useApiData('/student/me')

  const riskLabels = {
    high: 'Жоғары',
    medium: 'Орташа',
    low: 'Төмен',
    unknown: 'Анықталмаған'
  }

  return {
    student: data?.student || null,
    subjects: data?.subjects || [],
    grades: data?.grades || [],
    attendance: data?.attendance || [],
    riskHistory: data?.riskHistory || [],
    linked: data?.linked === true,
    riskLabel: riskLabels[data?.student?.riskLevel] || 'Анықталмаған',
    loading,
    error
  }
}
