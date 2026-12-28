import type { ReactNode } from "react";
import {
  isRouteErrorResponse,
  Links,
  Meta,
  NavLink,
  Outlet,
  Scripts,
  ScrollRestoration,
} from "react-router";
import type { Route } from "./+types/root";
import { getCatalog } from "./data/catalog";
import { designs, homePath, mounted, PICK } from "./designs/config";
import "./root.css";

export const loader = async () => ({ sample: (await getCatalog()).sample });

export function Layout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={PICK ? undefined : "comparing"}>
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
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function App({ loaderData }: Route.ComponentProps) {
  return (
    <>
      {!PICK && (
        <nav className="compare-bar" aria-label="Compare designs">
          {mounted.map((d) => (
            <NavLink key={d} to={homePath(d)}>
              {designs[d].label}
            </NavLink>
          ))}
          {loaderData.sample && <span>Sample data, drawn posters</span>}
        </nav>
      )}
      <Outlet />
    </>
  );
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
