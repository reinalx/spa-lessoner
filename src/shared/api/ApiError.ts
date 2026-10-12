import type { components } from './schema'

export type Problem = components['schemas']['Problem']
export type ProblemFieldError = components['schemas']['ProblemFieldError']

/**
 * A failed API call. Carries the Problem Details (RFC 9457) the backend returns for every error, or a
 * minimal one built from the HTTP status when the response is not a problem (e.g. a proxy error page).
 */
export class ApiError extends Error {
  readonly problem: Problem

  constructor(problem: Problem) {
    super(problem.detail ?? problem.title)
    this.name = 'ApiError'
    this.problem = problem
  }

  get status(): number {
    return this.problem.status
  }

  get code(): string | undefined {
    return this.problem.code
  }

  get fieldErrors(): ProblemFieldError[] {
    return this.problem.errors ?? []
  }

  static async fromResponse(response: Response): Promise<ApiError> {
    const isProblem = response.headers.get('content-type')?.includes('application/problem+json')
    if (isProblem) {
      return new ApiError((await response.json()) as Problem)
    }
    return new ApiError({
      type: 'about:blank',
      title: response.statusText || 'Error',
      status: response.status,
    })
  }
}
