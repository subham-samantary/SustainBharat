import PDFDocument from 'pdfkit'
import {
  districts,
  progressTrends,
  sampleDataNotice,
  sdgGoals,
} from '../data/publicData.js'

function errorResponse(response, status, message) {
  return response.status(status).json({ message })
}

function csvCell(value) {
  const text = String(value ?? '')
  return /[",\n]/.test(text) ? `"${text.replaceAll('"', '""')}"` : text
}

function reportRows(type) {
  if (type === 'sdg') {
    return [
      ['SDG', 'Goal', 'Progress', 'Indicators', 'Improvement'],
      ...sdgGoals.map(goal => [goal.id, goal.title, goal.value, goal.indicators.join('; '), goal.improvement]),
    ]
  }
  return [
    ['District', 'Education', 'Healthcare', 'Clean Water', 'Environment', 'Renewable Energy', 'Infrastructure', 'Overall', 'Status'],
    ...districts.map(item => [
      item.name,
      item.education,
      item.healthcare,
      item.water,
      item.environment,
      item.renewable,
      item.infrastructure,
      item.overall,
      item.status,
    ]),
  ]
}

export function listDistricts(_request, response) {
  response.json({ source: 'sample', notice: sampleDataNotice, districts })
}

export function districtDetail(request, response) {
  const district = districts.find(item => item.name.toLowerCase() === decodeURIComponent(request.params.district).toLowerCase())
  if (!district) return errorResponse(response, 404, 'District not found.')
  response.json({ source: 'sample', notice: sampleDataNotice, district })
}

export function listSdgs(_request, response) {
  response.json({ source: 'sample', notice: sampleDataNotice, sdgGoals })
}

export function districtComparison(request, response) {
  const names = String(request.query.districts || '').split(',').map(item => item.trim()).filter(Boolean)
  if (names.length < 2) return errorResponse(response, 400, 'Select at least two districts.')
  if (names.length > 10) return errorResponse(response, 400, 'Compare no more than ten districts.')
  const selected = names.map(name =>
    districts.find(item => item.name.toLowerCase() === name.toLowerCase()),
  )
  if (selected.some(item => !item)) {
    return errorResponse(response, 400, 'One or more selected districts are invalid.')
  }
  response.json({ source: 'sample', notice: sampleDataNotice, districts: selected })
}

export function historicalTrends(request, response) {
  const district = String(request.query.district || 'Odisha overall')
  const metric = String(request.query.metric || 'progress')
  const allowedMetrics = ['progress', 'education', 'healthcare', 'environment']
  if (!allowedMetrics.includes(metric)) return errorResponse(response, 400, 'Invalid trend metric.')
  if (district !== 'Odisha overall') {
    return response.json({
      source: 'sample',
      available: false,
      message: 'Verified district historical data is not available.',
      district,
      metric,
    })
  }
  response.json({
    source: 'sample',
    available: true,
    notice: sampleDataNotice,
    district,
    metric,
    data: progressTrends.map(item => ({ year: item.year, value: item[metric] })),
  })
}

export function aiInsights(request, response) {
  const districtName = String(request.query.district || '')
  const district = districts.find(item => item.name.toLowerCase() === districtName.toLowerCase())
  if (!district) return errorResponse(response, 400, 'Select a valid district.')
  const indicators = [
    ['education', district.education],
    ['healthcare', district.healthcare],
    ['clean water', district.water],
    ['environment', district.environment],
    ['renewable energy', district.renewable],
    ['infrastructure', district.infrastructure],
  ].sort((a, b) => a[1] - b[1])

  response.json({
    source: 'sample',
    notice: sampleDataNotice,
    district: district.name,
    model: 'rule-based',
    predictionGenerated: false,
    gap: { indicator: indicators[0][0], value: indicators[0][1] },
    opportunity: `Prioritize ${indicators[0][0]} support and verify related local indicators.`,
    futureTrend: 'Future projections require sufficient verified historical data. No prediction was generated.',
  })
}

export function publicReport(request, response) {
  const type = String(request.query.type || 'district')
  const format = String(request.query.format || 'json')
  if (!['district', 'sdg'].includes(type)) return errorResponse(response, 400, 'Invalid report type.')
  if (!['json', 'csv', 'pdf'].includes(format)) return errorResponse(response, 400, 'Invalid report format.')

  const rows = reportRows(type)
  const generatedAt = new Date().toISOString()
  const report = {
    source: 'sample',
    notice: sampleDataNotice,
    type,
    generatedAt,
    columns: rows[0],
    rows: rows.slice(1),
  }

  if (format === 'json') return response.json(report)

  if (format === 'csv') {
    const csv = rows.map(row => row.map(csvCell).join(',')).join('\n')
    response.setHeader('Content-Type', 'text/csv; charset=utf-8')
    response.setHeader('Content-Disposition', `attachment; filename="sustain-odisha-${type}-sample.csv"`)
    return response.send(`\uFEFF${csv}`)
  }

  response.setHeader('Content-Type', 'application/pdf')
  response.setHeader('Content-Disposition', `attachment; filename="sustain-odisha-${type}-sample.pdf"`)
  const document = new PDFDocument({ margin: 40, size: 'A4' })
  document.pipe(response)
  document.fontSize(18).text('SUSTAIN ODISHA - Sample Report', { align: 'center' })
  document.moveDown()
  document.fontSize(10).text(sampleDataNotice)
  document.moveDown()
  document.text(`Report type: ${type}`)
  document.text(`Generated at: ${generatedAt}`)
  document.moveDown()
  rows.forEach(row => document.fontSize(8).text(row.join(' | ')))
  document.end()
}
