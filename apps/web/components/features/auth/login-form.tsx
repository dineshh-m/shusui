"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Controller, useForm } from "react-hook-form";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { signIn } from "@/lib/auth-client";
import { useState } from "react";
import { Spinner } from "@/components/ui/spinner";

const loginFormSchema = z.object({
  email: z.string().min(1, "Email is required").email("Invalid email address"),
  password: z.string().min(6, "Password must be at least 6 characters"),
});

type LoadingState = "email" | "google" | null;

export default function LoginForm() {
  const [loginState, setLoginState] = useState<{
    isLoading: LoadingState;
    error: string | null;
  }>({ isLoading: null, error: null });
  const form = useForm<z.infer<typeof loginFormSchema>>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: "",
      password: "",
    },
    disabled: loginState.isLoading !== null,
  });

  const onSubmit = async (data: z.infer<typeof loginFormSchema>) => {
    const { data: authData, error } = await signIn.email(
      {
        email: data.email,
        password: data.password,
        callbackURL: "/",
      },
      {
        onRequest: () => {
          setLoginState({ isLoading: "email", error: null });
        },
        onSuccess: () => {
          setLoginState({ isLoading: null, error: null });
        },
        onError: (errCtx) => {
          setLoginState({ isLoading: null, error: errCtx.error.message });
        },
      }
    );
    console.log(authData, error);
  };

  const handleLoginWithGoogle = async () => {
    const { data: authData, error } = await signIn.social(
      {
        provider: "google",
        callbackURL: "http://localhost:3000/",
      },
      {
        onRequest: () => {
          setLoginState({ isLoading: "google", error: null });
        },
        onSuccess: () => {
          setLoginState({ isLoading: null, error: null });
        },
        onError: (errCtx) => {
          setLoginState({ isLoading: null, error: errCtx.error.message });
        },
      }
    );
    console.log(authData, error);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Login to your account</CardTitle>
        <CardDescription>
          Enter your credentials to access your account.
        </CardDescription>
      </CardHeader>

      <CardContent>
        <form id="login-form" onSubmit={form.handleSubmit(onSubmit)} noValidate>
          <FieldGroup>
            <Controller
              name="email"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="email">Email</FieldLabel>
                  <Input
                    {...field}
                    id="email"
                    aria-invalid={fieldState.invalid}
                    placeholder="john@acme.com"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
            <Controller
              name="password"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="password">Password</FieldLabel>
                  <Input
                    {...field}
                    id="password"
                    type="password"
                    aria-invalid={fieldState.invalid}
                    placeholder="••••••••"
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>
        </form>
      </CardContent>
      <CardFooter className="flex flex-col gap-2 w-full">
        <Button
          type="submit"
          form="login-form"
          className="w-full"
          disabled={loginState.isLoading !== null}
        >
          {loginState.isLoading === "email" ? (
            <>
              <Spinner /> <span>Logging in...</span>
            </>
          ) : (
            "Login"
          )}
        </Button>
        <Button
          variant="outline"
          onClick={handleLoginWithGoogle}
          disabled={loginState.isLoading !== null}
          className="w-full"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="1em"
            height="1em"
            viewBox="0 0 256 262"
          >
            <path
              fill="#4285F4"
              d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622l38.755 30.023l2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
            ></path>
            <path
              fill="#34A853"
              d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055c-34.523 0-63.824-22.773-74.269-54.25l-1.531.13l-40.298 31.187l-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
            ></path>
            <path
              fill="#FBBC05"
              d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82c0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602z"
            ></path>
            <path
              fill="#EB4335"
              d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0C79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
            ></path>
          </svg>
          {loginState.isLoading === "google" ? (
            <>
              <Spinner /> <span>Logging in...</span>
            </>
          ) : (
            "Login with Google"
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}
