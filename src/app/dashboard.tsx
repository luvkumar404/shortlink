"use client";

import { useState, useTransition, type FormEvent } from "react";
import Image from "next/image";
import { UserButton } from "@clerk/nextjs";
import { ArrowUpRight, Check, Copy, Link2, MousePointerClick, Trash2, WandSparkles, Slash, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { createLink, deleteLink } from "./actions";

type Link = { id: string; code: string; url: string; clicks: number; createdAt: Date };

export default function Dashboard({ links }: { links: Link[] }) {
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [pending, start] = useTransition();
  const filtered = links.filter(link =>
    (link.code + " " + link.url).toLowerCase().includes(query.trim().toLowerCase())
  );

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setError("");
    start(async () => {
      try {
        const message = await createLink(data);
        if (message) return setError(message);
        form.reset();
        setQuery("");
      } catch {
        setError("Couldn't save your link. Please try again.");
      }
    });
  }

  const shorten = <Button type="submit" disabled={pending} className="px-6 text-[15px]">
    <WandSparkles /> {pending ? "Shortening…" : "Shorten link"}
  </Button>;

  return (
    <>
      <header className="border-b border-[#e6e5f1] bg-white">
        <div className="mx-auto flex h-[76px] max-w-5xl items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-2.5 text-[23px] font-bold tracking-[-.055em]">
            <Image src="/mark.svg" width={38} height={38} alt="" />Shortlink
          </div>
          <UserButton />
        </div>
      </header>
      <main className="relative isolate">
        <div className="sky pointer-events-none absolute inset-x-0 top-0 -z-10 h-[420px]" />
        <div className="mx-auto max-w-5xl px-5 pb-16 sm:px-8">
          <section className="relative py-10 sm:py-14">
            <h1 className="text-[clamp(2rem,4.3vw,3.35rem)] leading-tight font-bold tracking-[-.055em]">
              Short links, <span className="text-primary">big impact.</span>
            </h1>
            <p className="mt-2 text-[#61637d] sm:text-lg">Shorten, share, and track your links in one place.</p>
            <Image className="absolute right-0 top-1/2 hidden w-[34%] -translate-y-1/2 md:block" src="/flight.svg" width={360} height={180} alt="" />
          </section>
          <form onSubmit={submit} className="panel p-5 sm:p-8">
            <div className="grid items-end gap-4 md:grid-cols-[1.9fr_1fr_auto]">
              <label className="text-sm font-semibold">Destination URL
                <span className="relative mt-2 block">
                  <Link2 className="absolute left-4 top-3.5 size-5 text-slate-400" />
                  <Input className="pl-12" name="url" type="url" placeholder="https://example.com/your-long-url" required maxLength={8192} readOnly={pending} />
                </span>
              </label>
              <label className="text-sm font-semibold">Custom alias <span className="font-normal text-slate-500">(optional)</span>
                <span className="relative mt-2 block">
                  <Slash className="absolute top-4 left-3.5 size-4 -rotate-[25deg] text-slate-400" />
                  <Input className="pl-9" name="alias" placeholder="my-link" maxLength={48} autoCapitalize="none" readOnly={pending} />
                </span>
              </label>
              {shorten}
            </div>
            {error && <p className="mt-3 text-sm text-red-700" role="alert">{error}</p>}
          </form>

          <section className="mt-10">
            <div className="mb-5 flex items-center justify-between gap-3">
              <h2 className="flex shrink-0 items-center gap-3 text-2xl font-semibold tracking-tight">
                Your links <span className="rounded-lg bg-[#ece8ff] px-2.5 py-1 text-sm text-primary">{links.length}</span>
              </h2>
              {links.length > 0 && <div className="relative max-w-60">
                <Search className="absolute top-3 left-3 size-4 text-slate-400" />
                <Input type="search" aria-label="Search links" placeholder="Search links" className="h-10 pl-9" value={query} onChange={e => setQuery(e.target.value)} />
              </div>}
            </div>
            <div className="panel divide-y divide-slate-100">
              {filtered.map(link => <LinkRow key={link.id} link={link} />)}
              {!filtered.length && <div className="flex flex-col items-center px-5 py-12 text-center">
                <div className="mb-5 grid size-16 place-items-center rounded-2xl bg-violet-100 text-primary ring-8 ring-violet-50">
                  <Link2 size={30} />
                </div>
                <h3 className="text-lg font-semibold tracking-tight">{links.length ? "No matching links" : "No links yet"}</h3>
                <p className="mt-1 text-sm text-slate-500">{links.length ? "Try a different search." : "Your first short link will appear here."}</p>
              </div>}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}

function LinkRow({ link }: { link: Link }) {
  const [pending, start] = useTransition();
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function copy() {
    const url = window.location.origin + "/" + link.code;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy your short link", url);
    }
  }

  function remove() {
    if (!window.confirm("Delete /" + link.code + "? This link will stop working.")) return;
    start(async () => {
      try {
        setError(await deleteLink(link.id) ?? "");
      } catch {
        setError("Couldn't delete the link. Try again.");
      }
    });
  }

  return (
    <article className="flex flex-wrap items-center gap-x-4 gap-y-2 p-5 sm:px-8">
      <div className="min-w-0 basis-full sm:flex-1">
        <a className="inline-flex max-w-full items-center gap-1 font-semibold text-primary hover:underline" href={"/" + link.code} target="_blank" rel="noopener noreferrer">
          <span className="truncate">/{link.code}</span><ArrowUpRight size={16} className="shrink-0" />
        </a>
        <p className="truncate text-sm text-slate-500" title={link.url}>{link.url}</p>
        {error && <p role="alert" className="text-sm text-red-700">{error}</p>}
      </div>
      <span className="mr-auto flex items-center gap-2 text-sm text-slate-600"><MousePointerClick size={17} />{link.clicks} {link.clicks === 1 ? "click" : "clicks"}</span>
      <Button variant="outline" size="sm" onClick={copy}>{copied ? <Check /> : <Copy />} {copied ? "Copied" : "Copy"}</Button>
      <Button variant="ghost" size="icon" className="hover:bg-red-50 hover:text-red-600" disabled={pending} aria-label={"Delete /" + link.code} onClick={remove}><Trash2 /></Button>
    </article>
  );
}
