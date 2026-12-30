import type { FormState } from '../../lib/useForm'
import { schoolTypes, type SchoolDetails } from '../../types'
import { SelectField, TextField } from '../ui/Fields'

/** The school's own fields, shared by the register and edit pages. */
export function SchoolFields<T extends SchoolDetails>({ form }: { form: FormState<T> }) {
  return (
    <div className="grid gap-5 sm:grid-cols-2">
      <TextField form={form} name="name" label="School name" />
      <SelectField form={form} name="type" label="School type" options={schoolTypes} />
      <TextField form={form} name="city" label="City" />
      <TextField form={form} name="address" label="Address" />
      <TextField form={form} name="phone" label="Phone" type="tel" />
      <TextField form={form} name="email" label="Email" type="email" />
    </div>
  )
}
