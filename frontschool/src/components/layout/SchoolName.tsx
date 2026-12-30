/** Says whose dashboard this is, at the top of the menu. */
export function SchoolName({ name }: { name: string }) {
  return (
    <div className="mb-4 rounded-xl border border-line bg-tint px-4 py-3">
      <p className="break-words text-lg font-medium leading-6 tracking-tight">{name}</p>
      <p className="text-sm text-faint">School dashboard</p>
    </div>
  )
}
