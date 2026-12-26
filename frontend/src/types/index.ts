
export type Quarter = 'Fall' | 'Winter' | 'Spring'

export interface Course {
  code: string
  title: string
  units: number
  prerequisites: string[]
  alternative_prerequisites: string[][]
  offered_quarters: string[]
}

export interface PlanRequest {
  completed_courses: string[]
  start_quarter: Quarter
  start_year: number
  max_units: number
  max_quarters: number
}

export interface QuarterPlan {
  quarter: string
  year: number
  courses: Course[]
  total_units: number
}

export interface AcademicPlan {
  quarters: QuarterPlan[]
  unscheduled_courses: string[]
  total_units: number
  is_complete: boolean
}

export interface SavedPlan {
  id: string
  name: string
  request_data: PlanRequest
  plan_data: AcademicPlan
  created_at: string
  updated_at: string
}
