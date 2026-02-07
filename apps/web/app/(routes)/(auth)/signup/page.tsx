import SignupForm from "@/components/features/auth/signup-form";

export default function SignupPage() {
  return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-full max-w-md">
        <SignupForm />
      </div>
    </div>
  );
}
