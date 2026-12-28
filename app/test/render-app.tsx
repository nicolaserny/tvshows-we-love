import { render } from "@testing-library/react";
import { createRoutesStub } from "react-router";
import Home, { loader as homeLoader } from "../home";
import ShowPage, { loader as showLoader } from "../show";

/** Renders the real pages, with their real loaders, at a path. */
export function renderApp(path: string) {
  const App = createRoutesStub([
    { path: "/", Component: Home as never, loader: homeLoader },
    {
      path: "/tvshow/:id",
      Component: ShowPage as never,
      loader: showLoader as never,
    },
  ]);
  return render(<App initialEntries={[path]} />);
}
