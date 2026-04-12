import Link from "next/link";
import { backgrounds, colors } from "@/styles/theme";

export default function Home() {
  return (
      <div
          className="min-h-screen flex flex-col items-center justify-center px-4 text-center page-enter"
          style={{ background: backgrounds.greenCyan }}
      >
        <h1
            className="font-extrabold mb-4"
            style={{
              fontSize: "5.5rem",
              fontFamily: "var(--font-heading)",
              color: colors.heading,
              lineHeight: 1.1,
            }}
        >
          Welcome to BillUp
        </h1>
        <p
            className="text-2xl mb-10 leading-relaxed max-w-xl"
            style={{ color: colors.body }}
        >
          Pay all your utility bills in one place.
        </p>

        <Link
            href="/login"
            className="btn-primary text-lg px-10 py-3 mb-5 slide-up"
            style={{ animationDelay: "80ms" }}
        >
          Log In
        </Link>

        <p className="text-sm" style={{ color: colors.muted }}>
          Don&apos;t have an account?{" "}
          <Link href="/registration" className="underline hover:text-[#10b981] transition-colors">
            Register here
          </Link>
        </p>
      </div>
  );
}