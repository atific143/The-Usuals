import type { Metadata } from "next";
import "./globals.css";
export const metadata: Metadata = {
  title: "The Usuals. — For all the familiar faces",
  description: "A little place for the people who made ordinary days a little less ordinary.",
};
export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}