"use client";
import dynamic from "next/dynamic";
const ModuleWorkbench=dynamic(()=>import("@/components/ModuleWorkbench"),{ssr:false,loading:()=> <div className="glass h-96 animate-pulse rounded-2xl"/>});
export default function VoicePage(){return <ModuleWorkbench module="voice" description="Prepare a spoken script, background music direction, and podcast outline, with optional browser-based speech playback."/>;}
