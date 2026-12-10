"use client";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  ArrowDownRight,
  ArrowUpRight,
  Heart,
  Menu,
  Moon,
  Search,
  Sun,
  X,
} from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  useDeferredValue,
  type KeyboardEvent,
} from "react";
import { m } from "motion/react";
import { dexNumber } from "@/lib/presentation";
import { useArchive } from "@/lib/store";
import { Artwork } from "@/components/pokemon/visuals";
const links = [
  ["Home", "/"],
  ["Pokédex", "/pokedex"],
  ["Generations", "/generations"],
  ["Type Explorer", "/types"],
  ["Compare", "/compare"],
  ["Team Builder", "/team-builder"],
];
export function Brand() {
  return (
    <Link className="brand" href="/" aria-label="PokéNexora home">
      <svg
        width="29"
        height="29"
        viewBox="0 0 32 32"
        fill="none"
        aria-hidden="true"
      >
        <path
          d="M4 17 10 5h12l6 12-6 10H10Z"
          stroke="currentColor"
          strokeWidth="2"
        />
        <path
          d="M4 17h8m8 0h8M10 5l6 8 6-8m-6 16v6"
          stroke="currentColor"
          strokeWidth="2"
        />
        <circle cx="16" cy="17" r="4" fill="currentColor" />
      </svg>
      <span>
        PokéNexora
        <b>.</b>
      </span>
    </Link>
  );
}
export function Header() {
  const pathname = usePathname(),
    router = useRouter();
  const theme = useArchive((s) => s.theme),
    toggleTheme = useArchive((s) => s.toggleTheme);
  const [mobile, setMobile] = useState(false),
    [query, setQuery] = useState(""),
    [active, setActive] = useState(0);
  const [index, setIndex] = useState<typeof import("@/lib/catalog")>();
  const [indexFailed, setIndexFailed] = useState(false);
  const dialog = useRef<HTMLDialogElement>(null),
    input = useRef<HTMLInputElement>(null);
  const deferred = useDeferredValue(query);
  const results = !index
    ? []
    : deferred.trim()
      ? index.catalog.filter((p) => index.matches(p, deferred)).slice(0, 7)
      : [6, 25, 150, 384].flatMap((id) => index.byId.get(id) ?? []);
  function open() {
    if (dialog.current?.open) return;
    void import("@/lib/catalog").then(setIndex, () => setIndexFailed(true));
    setQuery("");
    setActive(0);
    dialog.current?.showModal();
    input.current?.focus();
  }
  useEffect(() => {
    function key(event: globalThis.KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        open();
      }
    }
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  }, []);
  function choose(slug: string) {
    dialog.current?.close();
    router.push("/pokemon/" + slug);
  }
  function keys(event: KeyboardEvent<HTMLInputElement>) {
    if (event.key === "ArrowDown" && results.length) {
      event.preventDefault();
      setActive((i) => (i + 1) % results.length);
    }
    if (event.key === "ArrowUp" && results.length) {
      event.preventDefault();
      setActive((i) => (i - 1 + results.length) % results.length);
    }
    if (event.key === "Enter" && results[active]) {
      event.preventDefault();
      choose(results[active].slug);
    }
  }
  return (
    <header className="site-header">
      <div className="shell nav-inner">
        <Brand />
        <nav
          className={"main-nav" + (mobile ? " open" : "")}
          aria-label="Primary"
        >
          {[...links, ["Favorites", "/favorites"]].map(([label, href]) => {
            const selected =
              pathname === href ||
              (href === "/pokedex" && pathname.startsWith("/pokemon/"));
            return (
              <Link
                key={href}
                className={
                  href === "/favorites" ? "mobile-favorites" : undefined
                }
                href={href}
                prefetch={false}
                aria-current={selected ? "page" : undefined}
                onClick={() => setMobile(false)}
              >
                {label}
                {selected && <span className="nav-active" aria-hidden="true" />}
              </Link>
            );
          })}
        </nav>
        <div className="nav-actions">
          <div className="search-control">
            <button
              className="search-trigger"
              onClick={open}
              aria-label="Search Pokémon"
              aria-keyshortcuts="Control+K Meta+K"
            >
              <Search size={16} />
              <span>Search</span>
            </button>
            <kbd aria-hidden="true">Ctrl K</kbd>
          </div>
          <Link
            className="icon-button desktop-favorite"
            href="/favorites"
            aria-label="Favorites"
            aria-current={pathname === "/favorites" ? "page" : undefined}
          >
            <Heart size={18} />
          </Link>
          <button
            className="icon-button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Use light theme" : "Use dark theme"}
          >
            {theme === "dark" ? <Sun size={18} /> : <Moon size={18} />}
          </button>
          <button
            className="icon-button menu-toggle"
            onClick={() => setMobile(!mobile)}
            aria-expanded={mobile}
            aria-label={mobile ? "Close menu" : "Open menu"}
          >
            {mobile ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        <dialog
          ref={dialog}
          className="search-dialog"
          aria-label="Global Pokémon search"
          onClick={(e) => {
            if (e.target === dialog.current) dialog.current.close();
          }}
        >
          <m.div initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }}>
            <div className="command-input">
              <Search size={21} />
              <input
                ref={input}
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setActive(0);
                }}
                onKeyDown={keys}
                aria-label="Search by Pokémon name or number"
                placeholder="Search by name or number…"
              />
              <button
                className="icon-button"
                onClick={() => dialog.current?.close()}
                aria-label="Close search"
              >
                <X size={19} />
              </button>
            </div>
            <div className="command-results">
              <p className="eyebrow">
                {deferred ? "Search results" : "Popular Pokémon"}
              </p>
              {results.map((p, index) => (
                <button
                  key={p.slug}
                  className={index === active ? "selected" : ""}
                  onMouseEnter={() => setActive(index)}
                  onClick={() => choose(p.slug)}
                >
                  <span className="mini-art">
                    <Artwork id={p.id} name={p.name} sizes="40px" />
                  </span>
                  <span>{p.name}</span>
                  <small>{dexNumber(p.species)}</small>
                  <ArrowUpRight size={15} />
                </button>
              ))}
              {!results.length && (
                <p role="status">
                  {index
                    ? "No Pokémon match your search."
                    : indexFailed
                      ? "Search is temporarily unavailable."
                      : "Loading the archive…"}
                </p>
              )}
            </div>
            <Link
              className="command-footer"
              href={"/pokedex?q=" + encodeURIComponent(query)}
              onClick={() => dialog.current?.close()}
            >
              Search the Pokédex <ArrowDownRight size={15} />
            </Link>
          </m.div>
        </dialog>
      </div>
    </header>
  );
}
export function Footer() {
  return (
    <footer className="site-footer">
      <div className="shell footer-inner">
        <Brand />
        <p>
          Discover. Explore. Evolve.
          <small>Developed by Mike Tanaquin</small>
        </p>
        <div>
          <a
            href="https://pokeapi.co/"
            target="_blank"
            rel="noopener noreferrer"
          >
            Data from PokéAPI <ArrowUpRight size={13} />
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
          <small>
            Unofficial, non-commercial fan project. Pokémon and artwork belong
            to their respective owners.
          </small>
        </div>
      </div>
    </footer>
  );
}
