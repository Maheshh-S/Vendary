"use client";
import React, { useState } from "react";
import Link from "next/link";
import { IconLoader } from "@tabler/icons-react";
import { CheckIcon, CopyIcon, EyeIcon, EyeOffIcon } from "lucide-react";
import { Field, Label } from "@/components/ui/fieldset";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { PROJECT_NAME } from "@/metadata";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import toast from "react-hot-toast";
import { useMutation } from "@tanstack/react-query";
import { Login } from "@/actions/auth";
import { LoginSchema, LoginSchemaType } from "@/schemas/auth/login-schema";
import { Logo } from "@/components/global/logo";
import GoogleSignInButton from "@/modules/auth/components/google-sign-in-button";

const DEMO_ACCOUNTS = [
  {
    role: "Customer",
    email: "buyer@vendary.in",
    password: "Buyer@1234",
  },
  {
    role: "Admin",
    email: "admin@vendary.in",
    password: "Admin@1234",
  },
] as const;

type Props = {
  onSuccess?: () => void;
  /** Internal path to return to after login (validated server-side). */
  callbackUrl?: string;
};

export default function FormSignIn({ onSuccess, callbackUrl }: Props) {
  const [selectedDemoIndex, setSelectedDemoIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [copiedField, setCopiedField] = useState<"email" | "password" | null>(null);

  const {
    handleSubmit,
    formState: { errors },
    register,
    reset,
    setValue,
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(LoginSchema),
  });

  const activeDemo = DEMO_ACCOUNTS[selectedDemoIndex];

  const handleCopy = async (field: "email" | "password", value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      toast.success(`${field === "email" ? "Email" : "Password"} copied`);
      setTimeout(() => setCopiedField((prev) => (prev === field ? null : prev)), 1800);
    } catch {
      toast.error("Could not copy to clipboard");
    }
  };

  const handleFillDemo = () => {
    setValue("email", activeDemo.email, { shouldValidate: true });
    setValue("password", activeDemo.password, { shouldValidate: true });
  };

  const { mutate: login, isPending } = useMutation({
    mutationKey: ["login"],
    mutationFn: Login,
    onSuccess: (data) => {
      reset();
      toast.success(data.success);
      onSuccess?.();
    },
    onError: (error) => {
      // Successful credentials sign-in redirects via NEXT_REDIRECT — Next
      // performs the navigation itself, so there is nothing to toast.
      if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) return;
      toast.error(error instanceof Error ? error.message : "Something went wrong");
    },
  });

  const onSubmit = (data: LoginSchemaType) => {
    login({ ...data, callbackUrl });
  };
  return (
    <div className="mx-auto w-full max-w-md rounded-none p-4 md:p-8">
      <h2 className="text-xl font-bold">
        Welcome back to <Logo />
      </h2>
      <p className="mt-2 max-w-sm text-sm">
        Login to your precious {PROJECT_NAME.toLocaleLowerCase()} account and start your journey.
      </p>
      <form className="mt-8" onSubmit={handleSubmit(onSubmit)}>
        <Field className="my-4">
          <Label htmlFor="email">Email Address</Label>
          <Input
            {...register("email", { required: "Email is required" })}
            id="email"
            placeholder="projectmayhem@fc.com"
            type="email"
          />
          {errors.email && (
            <p className="dark:text-red-300 text-red-800 text-sm mt-1">{errors.email.message}</p>
          )}
        </Field>
        <Field className="my-4">
          <Label htmlFor="password">Password</Label>
          <Input {...register("password")} id="password" placeholder="••••••••" type="password" />
          {errors.password && (
            <p className="dark:text-red-300 text-red-800 text-sm mt-1">{errors.password.message}</p>
          )}
        </Field>
        <div className="-mt-1 text-right">
          <Link
            href="/forgot-password"
            className="text-sm font-medium text-blue-600 hover:underline dark:text-blue-400"
          >
            Forgot password?
          </Link>
        </div>
        <Button disabled={isPending} type="submit" className="w-full cursor-pointer mt-6">
          {isPending ? <IconLoader size={22} className="animate-spin" /> : "Sign in"}
        </Button>

        <div className="my-8 h-[1px] w-full bg-gradient-to-r from-transparent via-neutral-300 to-transparent dark:via-neutral-700" />

        <GoogleSignInButton disabled={isPending} callbackUrl={callbackUrl} />
      </form>

      <div className="mt-6 rounded-lg border border-zinc-200 bg-zinc-50/70 p-3.5 text-xs dark:border-zinc-800 dark:bg-zinc-900/60">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <span className="font-medium text-zinc-700 dark:text-zinc-300">Demo access</span>
            <div className="inline-flex rounded-md border border-zinc-200 bg-white p-0.5 dark:border-zinc-700 dark:bg-zinc-800">
              {DEMO_ACCOUNTS.map((account, idx) => (
                <button
                  key={account.role}
                  type="button"
                  onClick={() => setSelectedDemoIndex(idx)}
                  className={`rounded px-2 py-0.5 text-[11px] font-medium transition ${
                    selectedDemoIndex === idx
                      ? "bg-zinc-900 text-white dark:bg-white dark:text-zinc-900"
                      : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                  }`}
                >
                  {account.role}
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setRevealed((prev) => !prev)}
              className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-zinc-600 hover:bg-zinc-200/70 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-white"
              aria-label={revealed ? "Hide demo credentials" : "Unhide demo credentials"}
            >
              {revealed ? (
                <EyeOffIcon className="h-3.5 w-3.5" />
              ) : (
                <EyeIcon className="h-3.5 w-3.5" />
              )}
              <span>{revealed ? "Hide" : "Unhide"}</span>
            </button>
            <button
              type="button"
              onClick={handleFillDemo}
              className="font-medium text-blue-600 hover:underline dark:text-blue-400"
            >
              Fill
            </button>
          </div>
        </div>

        <div className="mt-2.5 space-y-1.5">
          <div className="flex items-center justify-between gap-2 rounded border border-zinc-200/80 bg-white px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <span className="text-zinc-500 dark:text-zinc-400">Email</span>
            <div className="flex items-center gap-2">
              <code className="font-mono text-zinc-800 dark:text-zinc-200 select-all">
                {revealed ? activeDemo.email : "••••••••••••••"}
              </code>
              <button
                type="button"
                onClick={() => handleCopy("email", activeDemo.email)}
                className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                aria-label="Copy demo email"
              >
                {copiedField === "email" ? (
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <CopyIcon className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-2 rounded border border-zinc-200/80 bg-white px-2.5 py-1.5 dark:border-zinc-800 dark:bg-zinc-950/60">
            <span className="text-zinc-500 dark:text-zinc-400">Password</span>
            <div className="flex items-center gap-2">
              <code className="font-mono text-zinc-800 dark:text-zinc-200 select-all">
                {revealed ? activeDemo.password : "••••••••••"}
              </code>
              <button
                type="button"
                onClick={() => handleCopy("password", activeDemo.password)}
                className="text-zinc-500 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-white"
                aria-label="Copy demo password"
              >
                {copiedField === "password" ? (
                  <CheckIcon className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <CopyIcon className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
