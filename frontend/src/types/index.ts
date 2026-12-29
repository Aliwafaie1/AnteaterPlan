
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
  target_courses?: string[] | null
  program_id?: string | null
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


export interface DegreeRequirement {
  id: string
  name: string
  courses: string[]
  minimum_courses: number
}


export interface DegreeProgram {
  id: string
  name: string
  specialization: string
  catalog_year: string
  requirements: DegreeRequirement[]
}


export interface RequirementAudit {
  id: string
  name: string
  minimum_courses: number
  completed_courses: string[]
  remaining_options: string[]
  remaining_count: number
  is_satisfied: boolean
}


export interface DegreeAudit {
  program_id: string
  program_name: string
  specialization: string
  catalog_year: string
  requirements: RequirementAudit[]
  total_requirements: number
  satisfied_requirements: number
  progress_percentage: number
  is_complete: boolean
}


export type PlanningMode = 'catalog' | 'degree'


export type DegreePlanRequest = Omit<
  PlanRequest,
  'target_courses' | 'program_id'
>


export interface DegreePlanResponse {
  program_id: string
  target_courses: string[]
  current_audit: DegreeAudit
  projected_audit: DegreeAudit
  plan: AcademicPlan
}
