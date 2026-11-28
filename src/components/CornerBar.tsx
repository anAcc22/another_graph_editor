import { Settings } from "../types";

interface Props {
  settings: Settings;
  setSettings: React.Dispatch<React.SetStateAction<Settings>>;
  extra?: React.ReactNode;
}

// NOTE: compact language toggle + GitHub link in the bottom-left corner
export function CornerBar({ settings, setSettings, extra }: Props) {
  const toggleLanguage = () => {
    const next = settings.language === "en" ? "cn" : "en";
    setSettings((s) => ({ ...s, language: next }));
    localStorage.setItem("language", next);
  };

  return (
    <div
      className="lg:fixed lg:bottom-2 lg:left-2 flex justify-center lg:justify-start
        space-x-2 z-20 font-jetbrains text-sm opacity-70 hover:opacity-100
        transition-opacity my-3 lg:my-0"
    >
      <button
        className="flex items-center h-7 px-2 border-2 border-border rounded-md
          bg-block hover:border-border-hover"
        title={settings.language === "en" ? "切换到中文" : "Switch to English"}
        onClick={toggleLanguage}
      >
        <span
          className={settings.language === "en" ? "text-selected" : "text-text"}
        >
          EN
        </span>
        <span className="mx-1">·</span>
        <span
          className={settings.language === "cn" ? "text-selected" : "text-text"}
        >
          中
        </span>
      </button>
      <a
        className="flex items-center justify-center h-7 w-7 border-2 border-border
          rounded-md bg-block hover:border-border-hover"
        href="https://github.com/hungg261/another_graph_editor"
        target="_blank"
        rel="noopener noreferrer"
        title="GitHub"
      >
        <img
          width={16}
          src={
            settings.darkMode
              ? "github-mark/github-mark-white.svg"
              : "github-mark/github-mark.svg"
          }
          alt="GitHub"
        />
      </a>
      {extra}
    </div>
  );
}
