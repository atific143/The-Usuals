import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "The Usuals. — For all the familiar faces",
  description: "My little corner for the people who made my ordinary days extraordinary, and the memories I want to keep close.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}