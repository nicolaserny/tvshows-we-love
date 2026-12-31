import { render } from "@testing-library/react";
import { createRoutesStub, Outlet } from "react-router";
import Home, { loader as homeLoader } from "../home";
import { useFocusTitle } from "../shared/focus";
import ShowPage, { loader as showLoader } from "../show";

function Layout() {
  useFocusTitle();
  return <Outlet />;
}

/** Renders the real pages, with their real loaders, at a path. */
export function renderApp(path: string) {
  const App = createRoutesStub([
    {
      Component: Layout,
      children: [
        { path: "/", Component: Home as never, loader: homeLoader },
        {
          path: "/tvshow/:id",
          Component: ShowPage as never,
          loader: showLoader as never,
        },
      ],
    },
  ]);
  return render(<App initialEntries={[path]} />);
}
