import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { useFocusTitle } from "./shared/focus";
import "./root.css";

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta
          name="google-site-verification"
          content="3yPm5zhVIZdU89gKl1zmEXjFCj8RMunxnMvFkeXggY8"
        />
        <link rel="icon" href="/favicon.png" />
        <link rel="manifest" href="/manifest.webmanifest" />
        <Meta />
        <Links />
        {import.meta.env.PROD && (
          <script
            defer
            data-domain="tvshows-welove.fr"
            src="https://plausible.io/js/plausible.js"
          />
        )}
      </head>
      <body>
        {children}
        {/* The home page always opens where it was left. */}
        <ScrollRestoration
          getKey={({ pathname, key }) => (pathname === "/" ? pathname : key)}
        />
        <Scripts />
      </body>
    </html>
  );
}

export default function App() {
  useFocusTitle();
  return <Outlet />;
}

export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const missing = isRouteErrorResponse(error) && error.status === 404;
  return (
    <main className="error">
      <h1>{missing ? "Page not found" : "Something went wrong"}</h1>
      <p>
        <a href="/">See the popular shows</a>
      </p>
    </main>
  );
}
