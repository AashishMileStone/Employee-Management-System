export interface Employee {
  id?: number;
  name: string;
  email: string;
  department: string;
  salary: number | string;
  gender: string;
  created_at?: string;
}