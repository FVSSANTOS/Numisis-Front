export interface AuthResponse<T> {
  message: string
  dado: T
}

export interface PageResponse<T> {
  content: T[]
  page: number
  size: number
  totalElements: number
  totalPages: number
}
