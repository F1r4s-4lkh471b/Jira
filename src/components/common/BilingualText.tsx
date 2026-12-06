import React from 'react';

/**
 * Splits mixed Arabic + English strings so English segments render cleanly with `dir="ltr"`
 * inside RTL Arabic sentences.
 *
 * CRITICAL EDITORIAL RULE:
 * - Normal inline English terms (Jira, Scrum, Sprint, Backlog, Epic, Story, parenthetical
 *   translations, etc.) flow naturally inline with `font-medium` and NO gray pill box.
 * - Monospace code badges (`font-mono text-[13px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800`)
 *   are reserved STRICTLY for actual JQL queries, URLs, Git branches, and Issue Keys (e.g. SHOP-1).
 */
const BILINGUAL_TOKEN_REGEX =
  /(\([A-Za-z0-9\s/&.,_+-]+\)|'[^']*[A-Za-z0-9_/-]+[^']*'|[A-Za-z0-9_./:-]+(?:\s+(?:=|!=|IN|AND|OR|ORDER\s+BY)\s+[A-Za-z0-9_'(),\s-]+)+|[A-Za-z](?:[A-Za-z0-9_./:-]*[A-Za-z0-9_/-])?(?:\s+[A-Za-z](?:[A-Za-z0-9_./:-]*[A-Za-z0-9_/-])?)*)/g;

function isStrictCodeToken(rawToken: string): boolean {
  const token = rawToken.trim();

  // 1. Jira Issue Keys (e.g., SHOP-1, DEMO-3, PROJ-10)
  if (/^\[?[A-Z]{2,10}-\d+\]?$/.test(token)) {
    return true;
  }

  // 2. URLs or domain paths (e.g., atlassian.com/software/jira, company.atlassian.net)
  if (
    /^(https?:\/\/|www\.)/i.test(token) ||
    /[a-z0-9-]+\.(atlassian\.net|com|org|io)(\/\S*)?$/i.test(token)
  ) {
    return true;
  }

  // 3. Git branches or CLI commands (e.g., feature/SHOP-2-login, git commit -m)
  if (
    /^(feature|bugfix|hotfix|chore|release|fix|main|master)\/[A-Za-z0-9_.-]+$/i.test(
      token
    ) ||
    /^git\s+/i.test(token)
  ) {
    return true;
  }

  // 4. JQL queries or expressions containing JQL operators / quoted values
  if (
    /(=|!=|\bORDER\s+BY\b|\bfixVersion\b|\bproject\s*=|\bstatus\s*=|\btype\s*=|\bpriority\s*=)/i.test(
      token
    ) ||
    (/^'[^']+'$/.test(token) && /[A-Za-z0-9]/.test(token))
  ) {
    return true;
  }

  return false;
}

export const BilingualText: React.FC<{
  text: string;
  badgeClassName?: string;
}> = ({ text }) => {
  if (!text) return null;

  const parts = text.split(BILINGUAL_TOKEN_REGEX);

  return (
    <>
      {parts.map((part, idx) => {
        if (!part) return null;
        const isEnglishToken =
          /^[(\s'A-Za-z0-9]/.test(part) && /[A-Za-z]/.test(part);

        if (!isEnglishToken) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }

        if (isStrictCodeToken(part)) {
          return (
            <code
              key={idx}
              dir="ltr"
              className="font-mono text-[13px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-200 inline-block mx-0.5 leading-normal"
            >
              {part}
            </code>
          );
        }

        return (
          <span
            key={idx}
            dir="ltr"
            className="font-latin font-medium text-current inline"
          >
            {part}
          </span>
        );
      })}
    </>
  );
};
