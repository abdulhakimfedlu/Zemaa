import { useRef } from 'react'
import { registerSchool } from '../../data/sections'
import { Icon } from '../ui/Icon'
import { RegisterSchoolDialog } from './RegisterSchoolDialog'

export function RegisterSchoolCard() {
  const dialog = useRef<HTMLDialogElement>(null)

  return (
    <li className="glass-card flex flex-col p-6">
      <span className="grid h-11 w-11 place-items-center rounded-full bg-main/10">
        <Icon name="admin" className="h-5 w-5" />
      </span>
      <h3 className="mt-5 text-lg font-medium tracking-tight">{registerSchool.title}</h3>
      <p className="mb-5 mt-2 leading-6 text-main/65">{registerSchool.text}</p>
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        className="mt-auto h-11 self-start rounded-full bg-main px-6 font-medium tracking-tight text-contrast transition-colors hover:bg-main/85"
      >
        Register your school
      </button>
      <RegisterSchoolDialog dialog={dialog} />
    </li>
  )
}
