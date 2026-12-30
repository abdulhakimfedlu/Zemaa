export type SchoolRequest = {
  schoolName: string
  city: string
  phone: string
  email: string
  studentCount: number
  personName: string
  personPosition: string
  license: File
}

/*
 * NOT CONNECTED YET: this sends nothing and saves nothing.
 * Replace the body with a request to the backend before the site goes online, because
 * the form tells the school that its request was received. The backend adds the date,
 * and must check every field and the file again.
 */
export async function sendSchoolRequest(request: SchoolRequest): Promise<void> {
  await new Promise((resolve) => setTimeout(resolve, 400))
  if (!request.license) throw new Error('The license document is missing.')
}
