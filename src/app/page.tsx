import Image from "next/image";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { ClerkProvider } from "@clerk/nextjs";
import { auth } from "@clerk/nextjs/server";
import { ArrowDown, ArrowRight, Check, Copy, Link2, MousePointerClick, PencilLine } from "lucide-react";
import { Button } from "@/components/ui/button";
import { clerkConfigured } from "@/lib/clerk";
import { AuthButton } from "./auth-button";

export default async function Home() {
  await connection();
  if (!clerkConfigured) return <Landing />;
  const { userId } = await auth();
  if (userId) redirect("/dashboard");
  return (
    <ClerkProvider signInForceRedirectUrl="/dashboard" signUpForceRedirectUrl="/dashboard">
      <Landing />
    </ClerkProvider>
  );
}

const features = [
  { icon: Link2, title: "Shorten any URL", text: "Paste a long web address and get a compact link you can share anywhere." },
  { icon: PencilLine, title: "Make it yours", text: "Choose a custom alias so people know what to expect before they click." },
  { icon: MousePointerClick, title: "Track every click", text: "See how many times each link has been opened, all in one dashboard." },
];

function Landing() {
  return (
    <div className="min-h-screen bg-white">
      <header className="border-b border-violet-100">
        <nav className="mx-auto flex h-20 max-w-6xl items-center justify-between px-4 sm:px-8">
          <div className="flex items-center gap-2 text-xl font-bold tracking-[-.055em] sm:text-2xl">
            <Image src="/mark.svg" width={38} height={38} alt="" className="size-8 sm:size-10" />Shortlink
          </div>
          <div className="flex items-center gap-1 sm:gap-3">
            <AuthButton login configured={clerkConfigured}>
              <Button variant="ghost" size="sm" className="px-3 text-[#262445]">Log in</Button>
            </AuthButton>
            <AuthButton configured={clerkConfigured}>
              <Button size="sm" className="px-4 sm:px-6">Sign up</Button>
            </AuthButton>
          </div>
        </nav>
      </header>
      <main>
        <section className="landing-sky overflow-hidden">
          <div className="mx-auto grid max-w-6xl items-center gap-5 px-5 pt-16 pb-10 sm:px-8 lg:min-h-[580px] lg:grid-cols-2 lg:py-20">
            <div className="text-center lg:text-left">
              <h1 className="text-[clamp(3.5rem,7.1vw,5.9rem)] leading-[1.02] font-bold tracking-[-.075em]">
                Short links.<br /><span className="text-primary">Big impact.</span>
              </h1>
              <p className="mx-auto mt-6 max-w-md text-lg leading-relaxed text-[#595975] lg:mx-0 lg:text-xl">
                Turn long URLs into memorable short links. Customize them, share them, and see every click.
              </p>
              <AuthButton configured={clerkConfigured}>
                <Button className="mt-8 h-14 gap-4 rounded-2xl px-7 text-base shadow-lg shadow-violet-500/20">
                  Get started <ArrowRight />
                </Button>
              </AuthButton>
            </div>
            <LinkIllustration />
          </div>
        </section>
        <section aria-label="Features" className="mx-auto grid max-w-6xl gap-9 px-6 py-12 sm:px-8 md:grid-cols-3 md:gap-12 md:py-16">
          {features.map(({ icon: Icon, title, text }) => (
            <div key={title}>
              <div className="mb-4 grid size-12 place-items-center rounded-2xl bg-[#f0ecff] text-primary">
                <Icon size={24} />
              </div>
              <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
              <p className="mt-2 leading-relaxed text-[#62627c]">{text}</p>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
}

function LinkIllustration() {
  return (
    <figure aria-label="Example of a long URL shortened to short.link/summer" className="relative mx-auto aspect-[1.32] w-full max-w-[540px]">
      <div aria-hidden className="illustration-grid absolute -inset-1/4" />
      <div aria-hidden className="absolute inset-0">
        <Image src="/flight.svg" alt="" width={360} height={180} className="absolute -top-[5%] right-0 w-[54%]" />
        <div className="absolute top-[24%] left-[3%] flex w-[78%] -rotate-[5deg] items-center gap-3 rounded-2xl border border-white bg-white/90 p-[3.6%] text-xs text-slate-500 shadow-xl shadow-indigo-900/10 sm:text-base">
          <Link2 className="size-5 shrink-0" />
          <span className="truncate">https://example.com/collections/summer?ref=newsletter</span>
        </div>
        <div className="absolute top-[43%] left-[27%] grid aspect-square w-[9%] place-items-center rounded-full border-4 border-[#f0edff] bg-primary text-white">
          <ArrowDown className="size-3/5" />
        </div>
        <div className="absolute top-[58%] right-[3%] flex w-[86%] rotate-[4deg] items-center gap-[4%] rounded-[1.3rem] bg-linear-to-br from-[#865dff] to-[#5127d8] p-[4.5%] text-white shadow-2xl shadow-violet-700/30">
          <div className="grid aspect-square w-[14%] place-items-center rounded-xl bg-white/20"><Link2 className="size-3/5 -rotate-45" /></div>
          <span className="text-[clamp(1rem,4.5vw,1.8rem)] font-semibold tracking-tight">short.link/summer</span>
          <Copy className="ml-auto w-[7%]" />
        </div>
        <div className="absolute top-[80%] left-[19%] flex -rotate-[4deg] items-center gap-2 rounded-full bg-white px-4 py-2 text-xs font-semibold shadow-lg shadow-violet-900/10 sm:text-base">
          <Check className="size-5 rounded-full bg-emerald-100 p-1 text-emerald-700" strokeWidth={3} /> Link created
        </div>
      </div>
    </figure>
  );
}
