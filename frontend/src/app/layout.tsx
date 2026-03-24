import "../styles/globals.css";
import { Providers } from "./providers";
import Nav from "~/components/Nav";

export const metadata = {
  title: "Expense Tracker",
  description: "Track expenses and manage budgets with alerts",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="font-sans">
        <Providers>
          <Nav />
          <main className="min-h-screen pb-safe-nav md:pl-56">
            <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
              {children}
            </div>
          </main>
        </Providers>
      </body>
    </html>
  );
}
