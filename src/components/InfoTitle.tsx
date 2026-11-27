interface Props {
  title: string;
  info?: string;
  dimmed?: boolean;
}

// NOTE: section title with an optional (i) icon; hover or tap shows `info`
export function InfoTitle({ title, info, dimmed }: Props) {
  return (
    <div className="relative flex items-center space-x-2">
      <h4
        className={
          dimmed
            ? "font-semibold text-base text-border-hover"
            : "font-semibold text-base"
        }
      >
        {dimmed ? <s>{title}</s> : title}
      </h4>
      {info ? (
        <span className="group shrink-0 outline-none" tabIndex={0}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            fill="none"
            viewBox="0 0 24 24"
            strokeWidth="1.5"
            stroke="currentColor"
            className="size-4 text-border-hover hover:text-text
              group-focus:text-text cursor-help"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="m11.25 11.25.041-.02a.75.75 0 0 1 1.063.852l-.708 2.836a.75.75 0 0 0 1.063.853l.041-.021M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0Zm-9-3.75h.008v.008H12V8.25Z"
            />
          </svg>
          <div
            className="absolute left-0 right-0 top-7 z-30 invisible
              group-hover:visible group-focus:visible border-2
              border-border-hover rounded-lg bg-block px-2 py-1 text-xs
              font-normal whitespace-pre-line shadow-shadow shadow"
          >
            {info}
          </div>
        </span>
      ) : (
        <></>
      )}
    </div>
  );
}
