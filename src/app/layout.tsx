import "./globals.css";
export const metadata = {
  title: "Econ Atlas · Work in the United States",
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
