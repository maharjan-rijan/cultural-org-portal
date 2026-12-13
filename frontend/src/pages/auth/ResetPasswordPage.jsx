import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import SeoHead from "@/components/common/SeoHead";
import TextField from "@/components/form/TextField";
import PasswordField from "@/components/form/PasswordField";
import FormAlert from "@/components/form/FormAlert";
import Button from "@/components/ui/Button";
import { authApi } from "@/api/auth";
import { useAuth } from "@/hooks/useAuth";
import { applyServerErrors } from "@/utils/apiErrors";
import { resetSchema } from "@/features/auth/schemas";

/** Opened from the email link: /reset-password?token=...&email=... (also used by new members to set their first password). */
export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get("token") ?? "";
  const email = params.get("email") ?? "";
  const { user, signOut } = useAuth();
  const [done, setDone] = useState(false);

  const {
    register,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", password_confirmation: "" },
  });

  const reset = useMutation({
    mutationFn: (v) => authApi.resetPassword({ token, email, ...v }),
    onSuccess: () => {
      if (user) signOut?.();
      setDone(true);
    }, // the API signs every session out
    onError: (err) => applyServerErrors(err, setError),
  });

  const brokenLink = !token || !email;

  return (
    <div className="flex flex-col gap-7">
      <SeoHead title="Choose a new password" />
      <header className="flex flex-col gap-1.5">
        <h1 className="font-head text-[32px] font-bold leading-tight">
          Choose a new password
        </h1>
        <p className="text-muted">
          Use at least 8 characters with a letter and a number.
        </p>
      </header>

      {done ? (
        <div
          role="status"
          className="flex flex-col gap-4 rounded-2xl border border-line bg-soft p-6"
        >
          <h2 className="font-head text-2xl font-bold">Password updated</h2>
          <p className="leading-relaxed text-muted">
            You can now sign in with your new password.
          </p>
          <Button to="/login" className="self-center">
            Go to sign in
          </Button>
        </div>
      ) : brokenLink ? (
        <div
          role="alert"
          className="flex flex-col gap-4 rounded-2xl border border-primary/40 bg-primary/10 p-6"
        >
          <p className="font-semibold text-link">
            This reset link is incomplete. Open the link from your email again,
            or ask for a new one.
          </p>
          <Button to="/forgot-password" size="md" className="self-start">
            Send a new link
          </Button>
        </div>
      ) : (
        <form
          onSubmit={handleSubmit((v) => reset.mutate(v))}
          noValidate
          className="flex flex-col gap-5"
        >
          <FormAlert message={errors.root?.server?.message} />
          {/* The link may be expired or used already: the API reports it on the email field. */}
          <TextField
            label="Email"
            type="email"
            value={email}
            readOnly
            error={errors.email?.message}
          />
          {errors.email && (
            <Link
              to="/forgot-password"
              className="-mt-3 text-sm font-bold text-link"
            >
              Send a new link
            </Link>
          )}
          <PasswordField
            label="New password"
            autoComplete="new-password"
            error={errors.password?.message}
            {...register("password")}
          />
          <PasswordField
            label="Confirm new password"
            autoComplete="new-password"
            error={errors.password_confirmation?.message}
            {...register("password_confirmation")}
          />
          <Button type="submit" disabled={reset.isPending} className="w-full">
            {reset.isPending ? "Saving..." : "Save new password"}
          </Button>
        </form>
      )}

      <p className="border-t border-line pt-5 text-center text-[15px] text-muted">
        <Link to="/login" className="font-bold text-link">
          Back to sign in
        </Link>
      </p>
    </div>
  );
}
