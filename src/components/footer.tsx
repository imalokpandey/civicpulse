export function Footer() {
  return (
    <footer className="border-t border-line bg-white">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-6 py-8 font-mono text-xs text-ink/60 sm:flex-row">
        <p>CivicPulse — built for the House of Edtech Fullstack Developer assignment.</p>
        <div className="flex items-center gap-4">
          <span>Alok Kumar Pandey</span>
          <a
            href="https://github.com/imalokpandey"
            target="_blank"
            rel="noreferrer"
            className="text-teal-600 hover:underline"
          >
            GitHub
          </a>
          <a
            href="https://www.linkedin.com/in/alokpandey01/"
            target="_blank"
            rel="noreferrer"
            className="text-teal-600 hover:underline"
          >
            LinkedIn
          </a>
        </div>
      </div>
    </footer>
  );
}
