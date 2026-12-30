import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "aYearOfUss — For all the familiar faces",
  description: "My little corner for the people who made my ordinary days extraordinary, and the memories I want to keep close.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><head><link rel="preconnect" href="https://fonts.googleapis.com" /><link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" /><link href="https://fonts.googleapis.com/css2?family=Bowlby+One+SC&display=swap" rel="stylesheet" /></head><body>{children}</body></html>;
}