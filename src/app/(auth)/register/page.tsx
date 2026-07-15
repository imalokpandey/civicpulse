import { RegisterForm } from "./register-form";

export default function RegisterPage() {
  return (
    <div className="mx-auto max-w-md px-6 py-16">
      <h1 className="font-display text-2xl font-semibold text-ink">Create your account</h1>
      <p className="mt-2 text-sm text-ink/60">
        Citizens report issues. Authority accounts triage and resolve them for a ward.
      </p>
      <RegisterForm />
    </div>
  );
}
