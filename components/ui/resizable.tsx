'use client'

import * as React from 'react'
import { Panel } from 'react-resizable-panels'


function ResizablePanel({
  ...props
}: React.ComponentProps<typeof Panel>) {
  return <Panel data-slot="resizable-panel" {...props} />
}

export { ResizablePanel }