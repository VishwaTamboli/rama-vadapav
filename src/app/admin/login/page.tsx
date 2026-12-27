import LoginForm from "./LoginForm";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const rawNext = (await searchParams).next ?? "/admin";
  const nextPath =
    rawNext.startsWith("/admin") && !rawNext.startsWith("//") ? rawNext : "/admin";

  return <LoginForm nextPath={nextPath} />;
}
