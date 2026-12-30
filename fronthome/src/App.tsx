import { contactEmail, links } from './data/register'
import { mainButton } from './components/form/styles'
import { EmailPreviewsPage } from './pages/EmailPreviewsPage'
import { HomePage } from './pages/HomePage'
import { InfoPage } from './pages/InfoPage'
import { LoginPage } from './pages/LoginPage'
import { RegisterSchoolPage } from './pages/RegisterSchoolPage'

/* Each address is loaded as its own page. The web server must send index.html for all of them. */
export default function App() {
  const path = window.location.pathname.replace(/\/+$/, '') || '/'

  if (path === '/') return <HomePage />
  if (path === links.register) return <RegisterSchoolPage />
  // Links made before the status check moved to the home page.
  if (path === '/request-status') {
    window.location.replace(links.status)
    return null
  }
  if (path === links.login) return <LoginPage />
  if (path === links.emails) return <EmailPreviewsPage />
  if (path === links.contact) {
    return (
      <InfoPage title="Contact us" text="Write to us from any email address. Tell us your school name and license number.">
        <a href={`mailto:${contactEmail}`} className={mainButton}>
          {contactEmail}
        </a>
      </InfoPage>
    )
  }
  if (path === links.terms) return <InfoPage title="Terms" text="The terms are not written yet. They must be added before schools can register." />
  if (path === links.privacy) return <InfoPage title="Privacy policy" text="The privacy policy is not written yet. It must be added before schools can register." />
  return <InfoPage title="Page not found" text="Check the address, or go back to the home page." />
}
