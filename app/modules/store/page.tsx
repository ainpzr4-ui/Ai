"use client";
import dynamic from "next/dynamic";
const ModuleWorkbench=dynamic(()=>import("@/components/ModuleWorkbench"),{ssr:false,loading:()=> <div className="glass h-96 animate-pulse rounded-2xl"/>});
export default function StorePage(){return <ModuleWorkbench module="store" description="Draft a product listing and keep a small local catalog of prompts, templates, guides, and other digital products."/>;}
