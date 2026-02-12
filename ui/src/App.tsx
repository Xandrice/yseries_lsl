import React, { ReactNode, useEffect, useRef, useState } from "react";
import { isEnvBrowser } from "./utils/misc";
import { fetchNui } from "./utils/fetchNui";
import * as exports from "./utils/exports";
import Wordle from "./components/Wordle";
import "./App.css";

const THEME_STORAGE_KEY = "ls-letters-theme";

const { getSettings } = exports;

const App = () => {
  const appDiv = useRef(null);

  const [addedHandlers, setAddedHandlers] = useState<HTMLElement[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">(() => {
    if (typeof localStorage !== "undefined") {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (stored === "dark" || stored === "light") return stored;
    }
    return "light";
  });

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      if (typeof localStorage !== "undefined") {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      }
      return next;
    });
  };

  const nuiFocusKeepInput = (toggle: boolean) => {
    fetchNui("toggle-NuiFocusKeepInput", toggle, "yseries", {});
  };

  const refreshInputs = (inputs: any) => {
    inputs.forEach((input: any) => {
      if (addedHandlers.includes(input)) return;
      input.addEventListener("focus", () => nuiFocusKeepInput(false));
      input.addEventListener("blur", () => nuiFocusKeepInput(true));
      setAddedHandlers((prev) => [...prev, input]);
    });
  };

  useEffect(() => {
    document.getElementsByTagName("html")[0].style.visibility = "visible";
    document.getElementsByTagName("body")[0].style.visibility = "visible";

    if (!isEnvBrowser()) {
      const stored = localStorage.getItem(THEME_STORAGE_KEY);
      if (!stored) {
        getSettings().then((settings) => {
          setTheme(settings.theme === "dark" ? "dark" : "light");
        });
      }

      const observer = new MutationObserver((mutations) => {
        mutations.forEach((mutation) => {
          mutation.addedNodes.forEach((node) => {
            if (node instanceof Element) {
              if (node.childNodes.length > 0) {
                refreshInputs(node.querySelectorAll("input, textarea"));
              }
              if (node.tagName === "INPUT" || node.tagName === "TEXTAREA") {
                refreshInputs([node]);
              }
            }
          });
        });
      });

      observer.observe(document.body, { childList: true, subtree: true });

      return () => {
        observer.disconnect();
      };
    }
  }, []);

  return (
    <AppProvider>
      <div className="app" ref={appDiv} data-theme={theme}>
        <div className="app-wrapper">
          <Wordle theme={theme} onThemeToggle={toggleTheme} />
        </div>
      </div>
    </AppProvider>
  );
};

const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  if (isEnvBrowser()) {
    return <div className="browser-wrapper">{children}</div>;
  } else return children;
};

export default App;
