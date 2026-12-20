import React from 'react'
import { createRoot } from 'react-dom/client'
import LaserFlow from './LaserFlow'
import AcidSquares from './AcidSquares'
export function stage(el,mode) {
 const root=createRoot(el)
 const laser=el.id==='beams'
 root.render(laser?<LaserFlow color="#56e6c8" beamPosition={0.72} surfaceLevel={0.77} dpr={mode==='full'?1:.65} intensity={1.85} beamWidth={1.35} fog={.29} speed={.76} intro={false}/>:<AcidSquares color="#071a18" secondaryColor="#677aff" accentColor="#1ddcb1" detail="low" dpr={.78} tileSize={1.18} speed={.5} intro={false}/>)
 return ()=>root.unmount()
}
