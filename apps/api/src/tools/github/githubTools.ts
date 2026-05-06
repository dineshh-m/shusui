import { tool } from "ai";
import * as z from "zod";

// ── Helpers ──────────────────────────────────────

const getToken = (opts: any): string => {
  const { experimental_context: ctx } = opts;
  // @ts-ignore
  const token = ctx?.userAccessTokens?.githubAccessToken;
  if (!token) throw new Error("GitHub access token is required.");
  return token;
};

const ghHeaders = (token: string) => ({
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github.v3+json",
});

const ghFetch = async (url: string, token: string, init?: RequestInit) => {
  const res = await fetch(url, {
    ...init,
    headers: { ...ghHeaders(token), ...init?.headers },
  });
  if (!res.ok) {
    const body = await res.text();
    throw new Error(`GitHub API error (${res.status}): ${body}`);
  }
  return res;
};

const ghJson = async (url: string, token: string, init?: RequestInit) => {
  const res = await ghFetch(url, token, init);
  return res.json();
};

/** Resolve 'repo' or 'owner/repo' → 'owner/repo' */
const resolveRepo = async (repo: string, opts: any): Promise<string> => {
  if (repo.includes("/")) return repo;
  const token = getToken(opts);
  const user = await ghJson("https://api.github.com/user", token);
  return `${user.login}/${repo}`;
};

// ── User ─────────────────────────────────────────

export const getGitHubUserInfo = tool({
  description:
    "Gets profile information of the authenticated GitHub user.",
  inputSchema: z.object({}),
  execute: async (_, opts) => {
    const token = getToken(opts);
    const u = await ghJson("https://api.github.com/user", token);
    return {
      login: u.login,
      name: u.name,
      email: u.email,
      bio: u.bio,
      company: u.company,
      location: u.location,
      html_url: u.html_url,
      public_repos: u.public_repos,
      followers: u.followers,
      following: u.following,
      created_at: u.created_at,
    };
  },
});

// ── Repositories ─────────────────────────────────

export const getGitHubUserRepos = tool({
  description: "Lists repositories of the authenticated user.",
  inputSchema: z.object({
    type: z.enum(["all", "owner", "member"]).optional().default("all"),
    sort: z
      .enum(["created", "updated", "pushed", "full_name"])
      .optional()
      .default("updated"),
    direction: z.enum(["asc", "desc"]).optional().default("desc"),
    per_page: z.number().optional().default(30),
  }),
  execute: async (
    { type = "all", sort = "updated", direction = "desc", per_page = 30 },
    opts,
  ) => {
    const token = getToken(opts);
    const repos = await ghJson(
      `https://api.github.com/user/repos?type=${type}&sort=${sort}&direction=${direction}&per_page=${per_page}`,
      token,
    );
    return repos.map((r: any) => ({
      full_name: r.full_name,
      private: r.private,
      description: r.description,
      language: r.language,
      stargazers_count: r.stargazers_count,
      forks_count: r.forks_count,
      open_issues_count: r.open_issues_count,
      default_branch: r.default_branch,
      archived: r.archived,
      topics: r.topics || [],
      updated_at: r.updated_at,
      html_url: r.html_url,
    }));
  },
});

export const getUserRepo = tool({
  description: "Gets detailed information about a specific repository.",
  inputSchema: z.object({
    repo: z
      .string()
      .describe("'owner/repo' or just 'repo' (assumes authenticated user)"),
  }),
  execute: async ({ repo }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const r = await ghJson(
      `https://api.github.com/repos/${fullRepo}`,
      token,
    );
    return {
      full_name: r.full_name,
      private: r.private,
      description: r.description,
      html_url: r.html_url,
      homepage: r.homepage,
      language: r.language,
      stargazers_count: r.stargazers_count,
      forks_count: r.forks_count,
      open_issues_count: r.open_issues_count,
      default_branch: r.default_branch,
      archived: r.archived,
      topics: r.topics || [],
      license: r.license?.name || null,
      created_at: r.created_at,
      updated_at: r.updated_at,
      pushed_at: r.pushed_at,
    };
  },
});

export const searchRepos = tool({
  description: "Searches for repositories on GitHub.",
  inputSchema: z.object({
    query: z
      .string()
      .describe(
        "Search query. Can include qualifiers like 'language:', 'stars:>100'",
      ),
    sort: z
      .enum(["stars", "forks", "updated", "help-wanted-issues"])
      .optional(),
    per_page: z.number().optional().default(10),
  }),
  execute: async ({ query, sort, per_page = 10 }, opts) => {
    const token = getToken(opts);
    let url = `https://api.github.com/search/repositories?q=${encodeURIComponent(query)}&per_page=${per_page}`;
    if (sort) url += `&sort=${sort}`;
    const data = await ghJson(url, token);
    return {
      total_count: data.total_count,
      items: data.items.map((r: any) => ({
        full_name: r.full_name,
        description: r.description,
        language: r.language,
        stargazers_count: r.stargazers_count,
        forks_count: r.forks_count,
        topics: r.topics || [],
        updated_at: r.updated_at,
        html_url: r.html_url,
      })),
    };
  },
});

// ── File Content ─────────────────────────────────

export const getRepoFileContent = tool({
  description: "Reads file content from a repository.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo' or just 'repo'"),
    path: z.string().describe("File path in the repository"),
    ref: z
      .string()
      .optional()
      .describe("Branch, tag, or commit SHA. Defaults to repo default branch."),
  }),
  execute: async ({ repo, path, ref }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const query = ref ? `?ref=${ref}` : "";
    const data = await ghJson(
      `https://api.github.com/repos/${fullRepo}/contents/${encodeURIComponent(path)}${query}`,
      token,
    );
    if (data.type !== "file")
      throw new Error(`Path is a ${data.type}, not a file`);
    return {
      path: data.path,
      sha: data.sha,
      size: data.size,
      content: Buffer.from(data.content, "base64").toString("utf-8"),
      html_url: data.html_url,
    };
  },
});

export const getRepoTree = tool({
  description:
    "Lists files and directories in a repository path. Useful for browsing repo structure.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo' or just 'repo'"),
    path: z
      .string()
      .optional()
      .default("")
      .describe("Directory path (empty for root)"),
    ref: z.string().optional().describe("Branch, tag, or commit SHA"),
  }),
  execute: async ({ repo, path = "", ref }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const query = ref ? `?ref=${ref}` : "";
    const encodedPath = path ? `/${encodeURIComponent(path)}` : "";
    const data = await ghJson(
      `https://api.github.com/repos/${fullRepo}/contents${encodedPath}${query}`,
      token,
    );
    if (!Array.isArray(data))
      throw new Error("Path is a file, not a directory");

    return data.map((item: any) => ({
      name: item.name,
      path: item.path,
      type: item.type,
      size: item.type === "file" ? item.size : undefined,
    }));
  },
});

export const getRepoReadme = tool({
  description: "Gets the README content of a repository.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo' or just 'repo'"),
  }),
  execute: async ({ repo }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const data = await ghJson(
      `https://api.github.com/repos/${fullRepo}/readme`,
      token,
    );
    return {
      path: data.path,
      content: Buffer.from(data.content, "base64").toString("utf-8"),
      html_url: data.html_url,
    };
  },
});

export const updateRepoFile = tool({
  description:
    "Creates or updates a file in a repository. Requires the file's current SHA when updating.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    path: z.string().describe("File path in the repo"),
    content: z
      .string()
      .describe("New file content (plain text, will be base64-encoded)"),
    message: z.string().describe("Commit message"),
    sha: z
      .string()
      .optional()
      .describe("SHA of the file being replaced (required for updates)"),
    branch: z.string().optional().describe("Branch to commit to"),
  }),
  execute: async ({ repo, path, content, message, sha, branch }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const encoded = Buffer.from(content).toString("base64");
    const result = await ghJson(
      `https://api.github.com/repos/${fullRepo}/contents/${encodeURIComponent(path)}`,
      token,
      {
        method: "PUT",
        body: JSON.stringify({
          message,
          content: encoded,
          ...(sha && { sha }),
          ...(branch && { branch }),
        }),
      },
    );
    return {
      path: result.content.path,
      sha: result.content.sha,
      html_url: result.content.html_url,
      commit_sha: result.commit.sha,
    };
  },
});

// ── Pull Requests ────────────────────────────────

export const getPullRequests = tool({
  description:
    "Lists pull requests for a repository, or the authenticated user's PRs across all repos.",
  inputSchema: z.object({
    repo: z
      .string()
      .optional()
      .describe("'owner/repo' — omit to list your PRs across GitHub"),
    state: z.enum(["open", "closed", "all"]).optional().default("open"),
    per_page: z.number().optional().default(10),
  }),
  execute: async ({ repo, state = "open", per_page = 10 }, opts) => {
    const token = getToken(opts);
    let prs: any[];
    if (repo) {
      const fullRepo = await resolveRepo(repo, opts);
      prs = await ghJson(
        `https://api.github.com/repos/${fullRepo}/pulls?state=${state}&sort=updated&direction=desc&per_page=${per_page}`,
        token,
      );
    } else {
      const data = await ghJson(
        `https://api.github.com/search/issues?q=is:pr+author:@me+is:${state}&sort=updated&order=desc&per_page=${per_page}`,
        token,
      );
      prs = data.items;
    }
    return prs.map((pr: any) => ({
      number: pr.number,
      title: pr.title,
      state: pr.state,
      draft: pr.draft || false,
      author: pr.user?.login,
      html_url: pr.html_url,
      created_at: pr.created_at,
      updated_at: pr.updated_at,
      head: pr.head
        ? { ref: pr.head.ref, repo: pr.head.repo?.full_name }
        : undefined,
      base: pr.base ? { ref: pr.base.ref } : undefined,
      labels: pr.labels?.map((l: any) => l.name) || [],
      assignees: pr.assignees?.map((a: any) => a.login) || [],
      requested_reviewers:
        pr.requested_reviewers?.map((r: any) => r.login) || [],
    }));
  },
});

export const getPullRequestDetail = tool({
  description:
    "Gets full details of a specific pull request including body and merge status.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    pull_number: z.number().describe("PR number"),
  }),
  execute: async ({ repo, pull_number }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const pr = await ghJson(
      `https://api.github.com/repos/${fullRepo}/pulls/${pull_number}`,
      token,
    );
    return {
      number: pr.number,
      title: pr.title,
      state: pr.state,
      body: pr.body,
      draft: pr.draft,
      merged: pr.merged,
      mergeable: pr.mergeable,
      author: pr.user?.login,
      html_url: pr.html_url,
      head: {
        ref: pr.head.ref,
        sha: pr.head.sha,
        repo: pr.head.repo?.full_name,
      },
      base: { ref: pr.base.ref, sha: pr.base.sha },
      created_at: pr.created_at,
      updated_at: pr.updated_at,
      merged_at: pr.merged_at,
      closed_at: pr.closed_at,
      labels: pr.labels?.map((l: any) => l.name) || [],
      assignees: pr.assignees?.map((a: any) => a.login) || [],
      requested_reviewers:
        pr.requested_reviewers?.map((r: any) => r.login) || [],
      comments: pr.comments,
      review_comments: pr.review_comments,
      commits: pr.commits,
      additions: pr.additions,
      deletions: pr.deletions,
      changed_files: pr.changed_files,
    };
  },
});

export const getPullRequestDiff = tool({
  description: "Gets the diff (changed files and patches) of a pull request.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    pull_number: z.number().describe("PR number"),
  }),
  execute: async ({ repo, pull_number }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const files = await ghJson(
      `https://api.github.com/repos/${fullRepo}/pulls/${pull_number}/files?per_page=100`,
      token,
    );
    return files.map((f: any) => ({
      filename: f.filename,
      status: f.status,
      additions: f.additions,
      deletions: f.deletions,
      patch: f.patch,
      previous_filename: f.previous_filename || undefined,
    }));
  },
});

export const createPullRequest = tool({
  description: "Creates a new pull request.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    title: z.string(),
    head: z.string().describe("Branch with changes"),
    base: z.string().describe("Branch to merge into"),
    body: z.string().optional().default(""),
    draft: z.boolean().optional().default(false),
  }),
  execute: async (
    { repo, title, head, base, body = "", draft = false },
    opts,
  ) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const pr = await ghJson(
      `https://api.github.com/repos/${fullRepo}/pulls`,
      token,
      {
        method: "POST",
        body: JSON.stringify({ title, head, base, body, draft }),
      },
    );
    return {
      number: pr.number,
      title: pr.title,
      state: pr.state,
      html_url: pr.html_url,
      head: { ref: pr.head.ref },
      base: { ref: pr.base.ref },
    };
  },
});

export const mergePullRequest = tool({
  description: "Merges a pull request.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    pull_number: z.number(),
    merge_method: z
      .enum(["merge", "squash", "rebase"])
      .optional()
      .default("merge"),
    commit_title: z.string().optional(),
    commit_message: z.string().optional(),
  }),
  execute: async (
    { repo, pull_number, merge_method = "merge", commit_title, commit_message },
    opts,
  ) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const result = await ghJson(
      `https://api.github.com/repos/${fullRepo}/pulls/${pull_number}/merge`,
      token,
      {
        method: "PUT",
        body: JSON.stringify({
          merge_method,
          ...(commit_title && { commit_title }),
          ...(commit_message && { commit_message }),
        }),
      },
    );
    return { merged: result.merged, message: result.message, sha: result.sha };
  },
});

// ── Issues ───────────────────────────────────────

export const getIssues = tool({
  description: "Lists issues for a repository.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    state: z.enum(["open", "closed", "all"]).optional().default("open"),
    labels: z.string().optional().describe("Comma-separated label names"),
    sort: z
      .enum(["created", "updated", "comments"])
      .optional()
      .default("updated"),
    per_page: z.number().optional().default(15),
  }),
  execute: async (
    { repo, state = "open", labels, sort = "updated", per_page = 15 },
    opts,
  ) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    let url = `https://api.github.com/repos/${fullRepo}/issues?state=${state}&sort=${sort}&direction=desc&per_page=${per_page}`;
    if (labels) url += `&labels=${encodeURIComponent(labels)}`;
    const issues = await ghJson(url, token);
    return issues
      .filter((i: any) => !i.pull_request)
      .map((i: any) => ({
        number: i.number,
        title: i.title,
        state: i.state,
        author: i.user?.login,
        labels: i.labels?.map((l: any) => l.name) || [],
        assignees: i.assignees?.map((a: any) => a.login) || [],
        comments: i.comments,
        created_at: i.created_at,
        updated_at: i.updated_at,
        html_url: i.html_url,
      }));
  },
});

export const getIssueDetail = tool({
  description:
    "Gets full details of a specific issue including its body and comments.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    issue_number: z.number(),
    include_comments: z.boolean().optional().default(true),
  }),
  execute: async (
    { repo, issue_number, include_comments = true },
    opts,
  ) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const issue = await ghJson(
      `https://api.github.com/repos/${fullRepo}/issues/${issue_number}`,
      token,
    );

    let comments: any[] = [];
    if (include_comments && issue.comments > 0) {
      const raw = await ghJson(
        `https://api.github.com/repos/${fullRepo}/issues/${issue_number}/comments?per_page=50`,
        token,
      );
      comments = raw.map((c: any) => ({
        author: c.user?.login,
        body: c.body,
        created_at: c.created_at,
      }));
    }

    return {
      number: issue.number,
      title: issue.title,
      state: issue.state,
      body: issue.body,
      author: issue.user?.login,
      labels: issue.labels?.map((l: any) => l.name) || [],
      assignees: issue.assignees?.map((a: any) => a.login) || [],
      milestone: issue.milestone?.title || null,
      created_at: issue.created_at,
      updated_at: issue.updated_at,
      closed_at: issue.closed_at,
      html_url: issue.html_url,
      comments,
    };
  },
});

export const createIssue = tool({
  description: "Creates a new issue in a repository.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    title: z.string(),
    body: z.string().optional().default(""),
    labels: z.array(z.string()).optional(),
    assignees: z.array(z.string()).optional(),
  }),
  execute: async ({ repo, title, body = "", labels, assignees }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const issue = await ghJson(
      `https://api.github.com/repos/${fullRepo}/issues`,
      token,
      {
        method: "POST",
        body: JSON.stringify({ title, body, labels, assignees }),
      },
    );
    return {
      number: issue.number,
      title: issue.title,
      state: issue.state,
      html_url: issue.html_url,
    };
  },
});

export const createIssueComment = tool({
  description: "Adds a comment to an issue or pull request.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    issue_number: z.number().describe("Issue or PR number"),
    body: z.string(),
  }),
  execute: async ({ repo, issue_number, body }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const comment = await ghJson(
      `https://api.github.com/repos/${fullRepo}/issues/${issue_number}/comments`,
      token,
      { method: "POST", body: JSON.stringify({ body }) },
    );
    return {
      id: comment.id,
      html_url: comment.html_url,
      created_at: comment.created_at,
    };
  },
});

export const addLabelsToIssue = tool({
  description: "Adds labels to an issue or pull request.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    issue_number: z.number(),
    labels: z.array(z.string()),
  }),
  execute: async ({ repo, issue_number, labels }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const result = await ghJson(
      `https://api.github.com/repos/${fullRepo}/issues/${issue_number}/labels`,
      token,
      { method: "POST", body: JSON.stringify({ labels }) },
    );
    return result.map((l: any) => l.name);
  },
});

// ── Branches & Commits ───────────────────────────

export const getRepoBranches = tool({
  description: "Lists branches of a repository.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    per_page: z.number().optional().default(30),
  }),
  execute: async ({ repo, per_page = 30 }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const branches = await ghJson(
      `https://api.github.com/repos/${fullRepo}/branches?per_page=${per_page}`,
      token,
    );
    return branches.map((b: any) => ({
      name: b.name,
      sha: b.commit.sha,
      protected: b.protected,
    }));
  },
});

export const createBranch = tool({
  description:
    "Creates a new branch in a repository from an existing branch.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    branch: z.string().describe("New branch name"),
    from_branch: z
      .string()
      .optional()
      .describe("Source branch (defaults to repo default branch)"),
  }),
  execute: async ({ repo, branch, from_branch }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    const sourceBranch =
      from_branch ||
      (await ghJson(`https://api.github.com/repos/${fullRepo}`, token))
        .default_branch;
    const ref = await ghJson(
      `https://api.github.com/repos/${fullRepo}/git/ref/heads/${sourceBranch}`,
      token,
    );
    const result = await ghJson(
      `https://api.github.com/repos/${fullRepo}/git/refs`,
      token,
      {
        method: "POST",
        body: JSON.stringify({
          ref: `refs/heads/${branch}`,
          sha: ref.object.sha,
        }),
      },
    );
    return { ref: result.ref, sha: result.object.sha };
  },
});

export const getRepoCommits = tool({
  description: "Lists recent commits on a repository branch.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    sha: z
      .string()
      .optional()
      .describe("Branch name or commit SHA to list from"),
    per_page: z.number().optional().default(15),
  }),
  execute: async ({ repo, sha, per_page = 15 }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    let url = `https://api.github.com/repos/${fullRepo}/commits?per_page=${per_page}`;
    if (sha) url += `&sha=${encodeURIComponent(sha)}`;
    const commits = await ghJson(url, token);
    return commits.map((c: any) => ({
      sha: c.sha.slice(0, 7),
      message: c.commit.message,
      author: c.commit.author?.name || c.author?.login,
      date: c.commit.author?.date,
      html_url: c.html_url,
    }));
  },
});

// ── Search ───────────────────────────────────────

export const searchCode = tool({
  description: "Searches for code across GitHub repositories.",
  inputSchema: z.object({
    query: z
      .string()
      .describe(
        "Search query. Can include qualifiers like 'repo:', 'language:', 'path:'",
      ),
    per_page: z.number().optional().default(10),
  }),
  execute: async ({ query, per_page = 10 }, opts) => {
    const token = getToken(opts);
    const data = await ghJson(
      `https://api.github.com/search/code?q=${encodeURIComponent(query)}&per_page=${per_page}`,
      token,
    );
    return {
      total_count: data.total_count,
      items: data.items.map((item: any) => ({
        name: item.name,
        path: item.path,
        repository: item.repository.full_name,
        html_url: item.html_url,
      })),
    };
  },
});

// ── Workflow / Actions ───────────────────────────

export const getWorkflowRuns = tool({
  description:
    "Lists recent GitHub Actions workflow runs for a repository.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo'"),
    branch: z.string().optional(),
    status: z
      .enum([
        "completed",
        "in_progress",
        "queued",
        "requested",
        "waiting",
        "pending",
      ])
      .optional(),
    per_page: z.number().optional().default(10),
  }),
  execute: async ({ repo, branch, status, per_page = 10 }, opts) => {
    const token = getToken(opts);
    const fullRepo = await resolveRepo(repo, opts);
    let url = `https://api.github.com/repos/${fullRepo}/actions/runs?per_page=${per_page}`;
    if (branch) url += `&branch=${encodeURIComponent(branch)}`;
    if (status) url += `&status=${status}`;
    const data = await ghJson(url, token);
    return data.workflow_runs.map((r: any) => ({
      id: r.id,
      name: r.name,
      status: r.status,
      conclusion: r.conclusion,
      branch: r.head_branch,
      event: r.event,
      created_at: r.created_at,
      html_url: r.html_url,
    }));
  },
});
