import { Link } from "react-router";
import { designs, homePath, mounted } from "../designs/config";
import css from "./compare.module.css";

export const meta = () => [
  { title: "Pick a design - TV Shows we love" },
  { name: "robots", content: "noindex" },
];

export default function Compare() {
  return (
    <main className={css.page}>
      <h1>Three designs, one to keep</h1>
      <ul>
        {mounted.map((d) => (
          <li key={d}>
            <Link to={homePath(d)} data-design={d}>
              <strong>{designs[d].label}</strong>
              {designs[d].about}
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
