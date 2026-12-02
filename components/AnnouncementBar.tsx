'use client'

import { useEffect, useState } from 'react'

const BASE = (process.env.NEXT_PUBLIC_API_URL || 'https://dawrazbackend.vercel.app').replace(/\/$/, '')

export default function AnnouncementBar() {
  const [text, setText]       = useState('')
  const [active, setActive]   = useState(true)

  useEffect(() => {
    fetch(`${BASE}/api/announcement`)
      .then(r => r.json())
      .then(d => {
        if (d?.announcement?.text)     setText(d.announcement.text)
        if (d?.announcement?.isActive !== undefined) setActive(d.announcement.isActive)
      })
      .catch(() => {})
  }, [])

  if (!active) return null

  const html = `${text} &nbsp;&nbsp;&nbsp; ${text}`

  return (
    <div className="bg-dawraz-black text-white text-xs py-1.5 overflow-hidden whitespace-nowrap">
      <div
        style={{ display: 'inline-block', animation: 'marquee 30s linear infinite' }}
        dangerouslySetInnerHTML={{ __html: html }}
      />
      <style>{`
        @keyframes marquee {
          0%   { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
      `}</style>
    </div>
  )
}
