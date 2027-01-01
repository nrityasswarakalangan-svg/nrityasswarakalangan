import { useEffect } from 'react'

const BASE = 'Nrityasswara Kalangan - Schl. Of Daance'

export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | ${BASE}` : BASE
  }, [title])
}
