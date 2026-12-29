import "./globals.css";
import "./national.css";
export const metadata = {
  title: "Econ Atlas · The US economy",
  description:
    "Explore household costs, spending, education and trends across the United States.",
};
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
