"use client";

import { Slot } from "@radix-ui/react-slot";
import { useRef, type ReactElement } from "react";
import { SignInButton, SignUpButton } from "@clerk/nextjs";
import { X } from "lucide-react";
import { Button } from "@/components/ui/button";

export function AuthButton({ configured, login, children }: {
  configured: boolean;
  login?: boolean;
  children: ReactElement;
}) {
  const dialog = useRef<HTMLDialogElement>(null);

  if (configured) {
    return login
      ? <SignInButton mode="modal" forceRedirectUrl="/dashboard">{children}</SignInButton>
      : <SignUpButton mode="modal" forceRedirectUrl="/dashboard">{children}</SignUpButton>;
  }

  return (
    <>
      <Slot onClick={() => dialog.current?.showModal()}>{children}</Slot>
      <dialog ref={dialog} className="m-auto w-[min(90vw,400px)] rounded-2xl p-7 text-left text-slate-900 backdrop:bg-slate-950/40">
        <form method="dialog" className="float-right">
          <Button size="icon" variant="ghost" aria-label="Close"><X /></Button>
        </form>
        <h2 className="text-xl font-semibold">{login ? "Log in" : "Sign up"}</h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Authentication is unavailable. To enable it locally, add the Clerk keys from .env.example to .env and restart the server.
        </p>
      </dialog>
    </>
  );
}
