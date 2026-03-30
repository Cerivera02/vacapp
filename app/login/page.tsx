import { AuthNavbar } from "@/components/layout/auth-navbar";
import { LoginForm } from "@/components/login-form";

export const metadata = {
  title: "Iniciar sesión — Vacapp",
  description: "Accede a tu cuenta de Vacapp.",
};

export default function LoginPage() {
  return (
    <div className="flex min-h-full flex-1 flex-col bg-stone-50 dark:bg-stone-950">
      <AuthNavbar />
      <main className="mx-auto flex w-full max-w-lg flex-1 flex-col justify-center px-4 py-10">
        <div className="mb-8 space-y-2 text-center sm:text-left">
          <h1 className="text-3xl font-bold tracking-tight text-stone-900 dark:text-stone-50">
            Iniciar sesión
          </h1>
          <p className="text-lg text-stone-600 dark:text-stone-400">
            Usa el correo y la contraseña que te dieron en tu rancho.
          </p>
        </div>
        <LoginForm />
      </main>
    </div>
  );
}
