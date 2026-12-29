import jwt from 'jsonwebtoken'

function errorResponse(response, status, message) {
  return response.status(status).json({ message })
}

export function authenticate(request, response, next) {
  const header = request.headers.authorization || ''
  const [scheme, token] = header.split(' ')
  if (scheme !== 'Bearer' || !token) {
    return errorResponse(response, 401, 'Authentication is required.')
  }
  if (!process.env.JWT_SECRET) {
    return errorResponse(response, 500, 'JWT_SECRET is not configured.')
  }

  try {
    request.user = jwt.verify(token, process.env.JWT_SECRET)
    next()
  } catch {
    return errorResponse(response, 401, 'Authentication token is invalid or expired.')
  }
}

export function authorize(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return errorResponse(response, 403, 'You do not have permission to perform this action.')
    }
    next()
  }
}
