export const sampleDataNotice =
  'Illustrative sample data for interface demonstration. These values are not official government statistics.'

export const districtNames = [
  'Angul', 'Balangir', 'Balasore', 'Bargarh', 'Bhadrak', 'Boudh',
  'Cuttack', 'Deogarh', 'Dhenkanal', 'Gajapati', 'Ganjam', 'Jagatsinghpur',
  'Jajpur', 'Jharsuguda', 'Kalahandi', 'Kandhamal', 'Kendrapara',
  'Keonjhar', 'Khordha', 'Koraput', 'Malkangiri', 'Mayurbhanj',
  'Nabarangpur', 'Nayagarh', 'Nuapada', 'Puri', 'Rayagada',
  'Sambalpur', 'Subarnapur', 'Sundargarh',
]

export const districts = districtNames.map((name, index) => {
  const education = 58 + ((index * 7) % 31)
  const healthcare = 55 + ((index * 5 + 3) % 34)
  const water = 60 + ((index * 9 + 2) % 29)
  const environment = 52 + ((index * 11 + 5) % 38)
  const renewable = 49 + ((index * 6 + 7) % 43)
  const infrastructure = 57 + ((index * 8 + 4) % 35)
  const overall = Math.round(
    (education + healthcare + water + environment + renewable + infrastructure) / 6,
  )

  return {
    name,
    education,
    healthcare,
    water,
    environment,
    renewable,
    infrastructure,
    overall,
    status: overall >= 75 ? 'Good' : overall >= 65 ? 'Moderate' : 'Needs Attention',
  }
})

export const sdgGoals = [
  { id: '04', title: 'Quality Education', value: 76, color: '#2563EB', indicators: ['School enrolment', 'Learning outcomes', 'Digital access'], improvement: 'Expand digital learning and teacher availability.' },
  { id: '03', title: 'Good Health and Well-being', value: 78, color: '#16A34A', indicators: ['Primary healthcare access', 'Maternal health', 'Immunization'], improvement: 'Strengthen rural primary care and emergency access.' },
  { id: '06', title: 'Clean Water and Sanitation', value: 68, color: '#0891B2', indicators: ['Safe drinking water', 'Sanitation coverage', 'Water quality'], improvement: 'Improve rural water quality monitoring and sanitation.' },
  { id: '07', title: 'Affordable and Clean Energy', value: 73, color: '#D97706', indicators: ['Grid reliability', 'Renewable share', 'Energy access'], improvement: 'Accelerate distributed renewable energy adoption.' },
  { id: '11', title: 'Sustainable Cities and Communities', value: 66, color: '#7C3AED', indicators: ['Urban mobility', 'Housing', 'Public infrastructure'], improvement: 'Improve public transport and resilient infrastructure.' },
  { id: '13', title: 'Climate Action', value: 61, color: '#059669', indicators: ['Climate resilience', 'Emissions', 'Disaster readiness'], improvement: 'Increase local adaptation planning and early warning.' },
]

export const progressTrends = [
  { year: '2021', progress: 56, education: 62, healthcare: 64, environment: 52 },
  { year: '2022', progress: 61, education: 66, healthcare: 68, environment: 57 },
  { year: '2023', progress: 65, education: 69, healthcare: 71, environment: 61 },
  { year: '2024', progress: 69, education: 72, healthcare: 74, environment: 67 },
  { year: '2025', progress: 72, education: 76, healthcare: 78, environment: 70 },
]

export const complaintCategories = [
  'Garbage and Waste Management',
  'Road Problems',
  'Drainage Problems',
  'Water Supply',
  'Environmental Pollution',
  'Public Infrastructure',
  'Other Issues',
]

export const complaintStatuses = [
  'Submitted',
  'Under Review',
  'Verified',
  'In Progress',
  'Resolved',
  'Rejected / Needs More Information',
]
