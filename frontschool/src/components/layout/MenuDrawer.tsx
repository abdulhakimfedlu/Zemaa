import { useEffect, useRef } from 'react'
import { Icon } from '../ui/Icon'
import { SchoolName } from './SchoolName'
import { SideMenu } from './SideMenu'

/** The side menu on phones and small tablets. */
export function MenuDrawer({ path, school, onClose }: { path: string; school: string; onClose: () => void }) {
  const drawer = useRef<HTMLDialogElement>(null)

  useEffect(() => {
    const element = drawer.current
    element?.showModal()
    return () => element?.close()
  }, [])

  return (
    <dialog
      ref={drawer}
      aria-label="Menu"
      onCancel={onClose}
      // Closes after choosing a page, and when the dark area beside the menu is pressed.
      onClick={(event) => {
        const target = event.target as HTMLElement
        if (target === event.currentTarget || target.closest('a')) onClose()
      }}
      className="m-0 h-dvh max-h-none w-[min(300px,85vw)] border-r border-line bg-panel p-0 text-main backdrop:bg-overlay lg:hidden"
    >
      <div className="flex min-h-full flex-col p-4">
        <button
          type="button"
          aria-label="Close menu"
          onClick={onClose}
          className="mb-3 grid h-11 w-11 place-items-center self-end rounded-full border border-line-strong"
        >
          <Icon name="close" />
        </button>
        <SchoolName name={school} />
        <SideMenu path={path} />
      </div>
    </dialog>
  )
}
