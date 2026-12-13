import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Slate — Film Call Sheet",
  description:
    "Mobile-first film production call sheet builder. Share crew calls, cast times, and scene schedules in chronological order.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className="h-full antialiased">
      <body className="min-h-full flex flex-col bg-[#f7f6f2] text-zinc-900">
        {children}
      </body>
    </html>
  );
}
