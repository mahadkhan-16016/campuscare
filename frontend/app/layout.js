// layout.js - the frame around every page
import "bootstrap/dist/css/bootstrap.min.css";
import "./globals.css";
import AppShell from "@/components/AppShell";
import ApiInspector from "@/components/ApiInspector";

export const metadata = {
  title: "CampusCare - AU Kharian Campus",
  description: "Smart Campus Complaint and Maintenance Management System",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" data-bs-theme="light" suppressHydrationWarning>
      <body>
        <AppShell>{children}</AppShell>
        <ApiInspector />
      </body>
    </html>
  );
}
