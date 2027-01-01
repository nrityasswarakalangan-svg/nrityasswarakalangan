import React, { createContext, useContext } from 'react'
import useApi from '../hooks/useApi'

const SiteMediaContext = createContext({ video: null, logo: null, guru: null })

// Loads logo, guru photo and background video URLs once, from GET /api/site-media
export function SiteMediaProvider({ children }) {
  const { data } = useApi('/api/site-media')
  const value = data || { video: null, logo: null, guru: null }
  return <SiteMediaContext.Provider value={value}>{children}</SiteMediaContext.Provider>
}

export const useSiteMedia = () => useContext(SiteMediaContext)
