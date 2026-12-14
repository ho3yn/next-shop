'use client';
import { useCallback, useEffect, useState } from 'react';
import { getContent, type Content } from '@/shared/api/content';
import { Header } from '@/widgets/header';
import { Footer } from '@/widgets/footer';
export function Home() {
 const [data,setData] = useState<Content | null>(null); const [error,setError] = useState(false); const [attempt,setAttempt] = useState(0);
 const retry=useCallback(() => setAttempt(n=>n+1),[]);
 useEffect(()=>{let active=true; setError(false); (async()=>{try {const {startMocks}=await import('@/shared/mocks/browser'); await startMocks(); const result=await getContent(); if(active) setData(result);} catch {if(active) setError(true);}})(); return ()=>{active=false;};},[attempt]);
 if(error) return <main className="mx-auto max-w-xl p-8 text-center" role="alert"><p>دریافت اطلاعات ممکن نشد.</p><button className="mt-4 rounded-control bg-brand-700 px-4 py-2 text-white" onClick={retry}>تلاش دوباره</button></main>;
 if(!data) return <main className="p-8 text-center text-content-muted" role="status">در حال بارگذاری...</main>;
 return <div id="home" className="min-h-screen bg-surface-muted"><Header data={data.header}/><main><section className="mx-auto max-w-6xl px-5 py-16 sm:py-24"><p className="mb-4 text-sm font-bold text-brand-700">به نکست شاپ خوش آمدید</p><h1 className="max-w-3xl text-3xl font-black leading-tight sm:text-5xl">{data.home.title}</h1><p className="mt-5 max-w-2xl leading-8 text-content-muted">{data.home.description}</p><a href="#items" className="mt-8 inline-block rounded-control bg-brand-700 px-6 py-3 font-bold text-white">دیدن نمونه‌ها</a></section><section id="items" className="mx-auto max-w-6xl px-5 pb-20"><h2 className="mb-6 text-2xl font-bold">نمونه‌های منتخب</h2><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{data.home.items.map((item,i)=><article key={item.title} className="overflow-hidden rounded-card bg-white shadow-card"><div aria-hidden="true" className={['h-40 bg-indigo-100','h-40 bg-amber-100','h-40 bg-emerald-100'][i%3]}/><div className="p-5"><h3 className="font-bold">{item.title}</h3><p className="mt-2 text-sm leading-7 text-content-muted">{item.description}</p></div></article>)}</div></section></main><Footer data={data.footer}/></div>;
}
