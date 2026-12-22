"use client";
import dynamic from "next/dynamic";
const ModuleWorkbench=dynamic(()=>import("@/components/ModuleWorkbench"),{ssr:false,loading:()=> <div className="glass h-96 animate-pulse rounded-2xl"/>});
export default function ImagePage(){return <ModuleWorkbench module="image" description="Turn your visual idea into a detailed art-direction prompt and generate a shareable image preview."/>;}
