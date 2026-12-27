export default function AdminRootLayout({ children }: { children: React.ReactNode }) {
  // Login page renders full-screen (no sidebar); protected pages get the
  // sidebar from the (protected) group layout below. Middleware guards both.
  return children;
}
