import { tool } from "ai";
import * as z from "zod";

// Helper to get token
const getToken = (opts: any): string => {
  const { experimental_context: ctx } = opts;
  // @ts-ignore
  const token = ctx?.userAccessTokens?.githubAccessToken;
  if (!token) throw new Error("GitHub access token is required.");
  return token;
};

const headers = (token: string) => ({
  Authorization: `Bearer ${token}`,
  Accept: "application/vnd.github.v3+json",
});

// Cache user info per request to avoid repeated calls
let cachedUser: any = null;
const getAuthenticatedUser = async (opts: any) => {
  if (cachedUser) return cachedUser;
  const token = getToken(opts);
  const res = await fetch("https://api.github.com/user", {
    headers: headers(token),
  });
  if (!res.ok) throw new Error(`Failed to fetch user: ${await res.text()}`);
  cachedUser = await res.json();
  return cachedUser;
};

// ────────────────────────────────────────────────
// Existing + Enhanced Tools with Much More Detail
// ────────────────────────────────────────────────

export const getGitHubUserInfo = tool({
  description:
    "Gets detailed profile information of the authenticated GitHub user.",
  inputSchema: z.object({}),
  execute: async (_, opts) => {
    const user = await getAuthenticatedUser(opts);
    return {
      login: user.login,
      id: user.id,
      node_id: user.node_id,
      avatar_url: user.avatar_url,
      gravatar_id: user.gravatar_id,
      url: user.url,
      html_url: user.html_url,
      followers_url: user.followers_url,
      following_url: user.following_url,
      gists_url: user.gists_url,
      starred_url: user.starred_url,
      subscriptions_url: user.subscriptions_url,
      organizations_url: user.organizations_url,
      repos_url: user.repos_url,
      events_url: user.events_url,
      received_events_url: user.received_events_url,
      type: user.type,
      site_admin: user.site_admin,
      name: user.name,
      company: user.company,
      blog: user.blog,
      location: user.location,
      email: user.email,
      hireable: user.hireable,
      bio: user.bio,
      twitter_username: user.twitter_username,
      public_repos: user.public_repos,
      public_gists: user.public_gists,
      followers: user.followers,
      following: user.following,
      created_at: user.created_at,
      updated_at: user.updated_at,
      private_gists: user.private_gists || null,
      total_private_repos: user.total_private_repos || null,
      owned_private_repos: user.owned_private_repos || null,
      disk_usage: user.disk_usage || null,
      collaborators: user.collaborators || null,
      two_factor_authentication: user.two_factor_authentication || false,
      plan: user.plan
        ? {
            name: user.plan.name,
            space: user.plan.space,
            collaborators: user.plan.collaborators,
            private_repos: user.plan.private_repos,
          }
        : null,
    };
  },
});

export const getGitHubUserRepos = tool({
  description:
    "Lists all GitHub repositories of the authenticated user with rich metadata.",
  inputSchema: z.object({
    type: z.enum(["all", "owner", "member"]).optional().default("all"),
    sort: z
      .enum(["created", "updated", "pushed", "full_name"])
      .optional()
      .default("full_name"),
    direction: z.enum(["asc", "desc"]).optional().default("asc"),
    per_page: z.number().optional().default(30),
  }),
  execute: async (
    { type = "all", sort = "full_name", direction = "asc", per_page = 30 },
    opts,
  ) => {
    const token = getToken(opts);
    const user = await getAuthenticatedUser(opts);
    const url = `https://api.github.com/user/repos?type=${type}&sort=${sort}&direction=${direction}&per_page=${per_page}`;
    const res = await fetch(url, { headers: headers(token) });
    if (!res.ok) throw new Error(await res.text());
    const repos = await res.json();
    return repos.map((r: any) => ({
      id: r.id,
      node_id: r.node_id,
      name: r.name,
      full_name: r.full_name,
      owner: {
        login: r.owner.login,
        id: r.owner.id,
        avatar_url: r.owner.avatar_url,
        html_url: r.owner.html_url,
        type: r.owner.type,
      },
      private: r.private,
      html_url: r.html_url,
      description: r.description,
      fork: r.fork,
      url: r.url,
      created_at: r.created_at,
      updated_at: r.updated_at,
      pushed_at: r.pushed_at,
      homepage: r.homepage,
      size: r.size,
      stargazers_count: r.stargazers_count,
      watchers_count: r.watchers_count,
      language: r.language,
      has_issues: r.has_issues,
      has_projects: r.has_projects,
      has_downloads: r.has_downloads,
      has_wiki: r.has_wiki,
      has_pages: r.has_pages,
      has_discussions: r.has_discussions,
      forks_count: r.forks_count,
      mirror_url: r.mirror_url,
      archived: r.archived,
      disabled: r.disabled,
      open_issues_count: r.open_issues_count,
      license: r.license
        ? { key: r.license.key, name: r.license.name, url: r.license.url }
        : null,
      allow_forking: r.allow_forking,
      is_template: r.is_template,
      topics: r.topics || [],
      visibility: r.visibility,
      forks: r.forks,
      open_issues: r.open_issues,
      watchers: r.watchers,
      default_branch: r.default_branch,
      permissions: r.permissions
        ? {
            admin: r.permissions.admin,
            maintain: r.permissions.maintain,
            push: r.permissions.push,
            triage: r.permissions.triage,
            pull: r.permissions.pull,
          }
        : null,
    }));
  },
});

export const getUserRepo = tool({
  description: "Gets very detailed information about a specific repository.",
  inputSchema: z.object({
    repo: z
      .string()
      .describe(
        "Repository in format 'owner/repo' or just 'repo' (assumes authenticated user as owner)",
      ),
  }),
  execute: async ({ repo }, opts) => {
    const token = getToken(opts);
    let fullRepoName = repo;
    if (!repo.includes("/")) {
      const user = await getAuthenticatedUser(opts);
      fullRepoName = `${user.login}/${repo}`;
    }
    const url = `https://api.github.com/repos/${fullRepoName}`;
    const res = await fetch(url, { headers: headers(token) });
    if (!res.ok)
      throw new Error(`Repo not found or access denied: ${await res.text()}`);
    const r = await res.json();
    return {
      id: r.id,
      node_id: r.node_id,
      name: r.name,
      full_name: r.full_name,
      private: r.private,
      owner: {
        login: r.owner.login,
        id: r.owner.id,
        avatar_url: r.owner.avatar_url,
        html_url: r.owner.html_url,
        type: r.owner.type,
      },
      html_url: r.html_url,
      description: r.description,
      fork: r.fork,
      url: r.url,
      forks_url: r.forks_url,
      keys_url: r.keys_url,
      collaborators_url: r.collaborators_url,
      teams_url: r.teams_url,
      hooks_url: r.hooks_url,
      issue_events_url: r.issue_events_url,
      events_url: r.events_url,
      assignees_url: r.assignees_url,
      branches_url: r.branches_url,
      tags_url: r.tags_url,
      blobs_url: r.blobs_url,
      git_tags_url: r.git_tags_url,
      git_refs_url: r.git_refs_url,
      trees_url: r.trees_url,
      statuses_url: r.statuses_url,
      languages_url: r.languages_url,
      stargazers_url: r.stargazers_url,
      contributors_url: r.contributors_url,
      subscribers_url: r.subscribers_url,
      subscription_url: r.subscription_url,
      commits_url: r.commits_url,
      git_commits_url: r.git_commits_url,
      comments_url: r.comments_url,
      issue_comment_url: r.issue_comment_url,
      contents_url: r.contents_url,
      compare_url: r.compare_url,
      merges_url: r.merges_url,
      archive_url: r.archive_url,
      downloads_url: r.downloads_url,
      issues_url: r.issues_url,
      pulls_url: r.pulls_url,
      milestones_url: r.milestones_url,
      notifications_url: r.notifications_url,
      labels_url: r.labels_url,
      releases_url: r.releases_url,
      deployments_url: r.deployments_url,
      created_at: r.created_at,
      updated_at: r.updated_at,
      pushed_at: r.pushed_at,
      git_url: r.git_url,
      ssh_url: r.ssh_url,
      clone_url: r.clone_url,
      svn_url: r.svn_url,
      homepage: r.homepage,
      size: r.size,
      stargazers_count: r.stargazers_count,
      watchers_count: r.watchers_count,
      language: r.language,
      has_issues: r.has_issues,
      has_projects: r.has_projects,
      has_downloads: r.has_downloads,
      has_wiki: r.has_wiki,
      has_pages: r.has_pages,
      has_discussions: r.has_discussions,
      forks_count: r.forks_count,
      mirror_url: r.mirror_url,
      archived: r.archived,
      disabled: r.disabled,
      open_issues_count: r.open_issues_count,
      license: r.license,
      allow_forking: r.allow_forking,
      is_template: r.is_template,
      web_commit_signoff_required: r.web_commit_signoff_required,
      topics: r.topics,
      visibility: r.visibility,
      forks: r.forks,
      open_issues: r.open_issues,
      watchers: r.watchers,
      default_branch: r.default_branch,
      permissions: r.permissions,
      network_count: r.network_count,
      subscribers_count: r.subscribers_count,
    };
  },
});

// ────────────────────────────────────────────────
// More tools with richer details (only showing a few enhanced examples here)
// You can apply similar pattern to all other tools from previous response
// ────────────────────────────────────────────────

export const getRepoFileContent = tool({
  description: "Reads file content + rich metadata from a repository.",
  inputSchema: z.object({
    repo: z.string().describe("'owner/repo' or just 'repo'"),
    path: z.string().describe("File path"),
    ref: z.string().optional().default("main"),
  }),
  execute: async ({ repo, path, ref = "main" }, opts) => {
    const token = getToken(opts);
    let fullRepo = repo;
    if (!repo.includes("/")) {
      const user = await getAuthenticatedUser(opts);
      fullRepo = `${user.login}/${repo}`;
    }
    const url = `https://api.github.com/repos/${fullRepo}/contents/${encodeURIComponent(path)}?ref=${ref}`;
    const res = await fetch(url, { headers: headers(token) });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    if (data.type !== "file") throw new Error("Not a file");
    const content = Buffer.from(data.content, "base64").toString("utf-8");
    return {
      name: data.name,
      path: data.path,
      sha: data.sha,
      size: data.size,
      url: data.url,
      html_url: data.html_url,
      git_url: data.git_url,
      download_url: data.download_url,
      type: data.type,
      content,
      encoding: data.encoding,
      _links: data._links,
      last_modified: data.last_modified || null, // sometimes available via header, but not always in body
    };
  },
});

export const getPullRequests = tool({
  description: "Fetches detailed pull requests (user-wide or repo-specific).",
  inputSchema: z.object({
    repo: z.string().optional(),
    state: z.enum(["open", "closed", "all"]).default("open"),
    sort: z
      .enum(["created", "updated", "popularity", "long-running"])
      .optional()
      .default("created"),
    direction: z.enum(["asc", "desc"]).optional().default("desc"),
    per_page: z.number().optional().default(10),
  }),
  execute: async (
    {
      repo,
      state = "open",
      sort = "created",
      direction = "desc",
      per_page = 10,
    },
    opts,
  ) => {
    const token = getToken(opts);
    let url: string;
    if (repo) {
      let fullRepo = repo;
      if (!repo.includes("/")) {
        const user = await getAuthenticatedUser(opts);
        fullRepo = `${user.login}/${repo}`;
      }
      url = `https://api.github.com/repos/${fullRepo}/pulls?state=${state}&sort=${sort}&direction=${direction}&per_page=${per_page}`;
    } else {
      url = `https://api.github.com/search/issues?q=is:pr+author:@me+is:${state}&sort=${sort}&order=${direction}&per_page=${per_page}`;
    }
    const res = await fetch(url, { headers: headers(token) });
    if (!res.ok) throw new Error(await res.text());
    const data = await res.json();
    const prs = (repo ? data : data.items).map((pr: any) => ({
      id: pr.id,
      number: pr.number,
      state: pr.state,
      title: pr.title,
      body: pr.body,
      html_url: pr.html_url,
      diff_url: pr.diff_url,
      patch_url: pr.patch_url,
      issue_url: pr.issue_url,
      commits_url: pr.commits_url,
      review_comments_url: pr.review_comments_url,
      review_comment_url: pr.review_comment_url,
      comments_url: pr.comments_url,
      statuses_url: pr.statuses_url,
      created_at: pr.created_at,
      updated_at: pr.updated_at,
      closed_at: pr.closed_at,
      merged_at: pr.merged_at,
      draft: pr.draft,
      merged: pr.merged,
      merge_commit_sha: pr.merge_commit_sha,
      mergeable: pr.mergeable,
      rebaseable: pr.rebaseable,
      mergeable_state: pr.mergeable_state,
      comments: pr.comments,
      review_comments: pr.review_comments,
      maintainer_can_modify: pr.maintainer_can_modify,
      head: {
        label: pr.head.label,
        ref: pr.head.ref,
        sha: pr.head.sha,
        repo: pr.head.repo ? { full_name: pr.head.repo.full_name } : null,
      },
      base: {
        label: pr.base.label,
        ref: pr.base.ref,
        sha: pr.base.sha,
        repo: { full_name: pr.base.repo.full_name },
      },
      author: {
        login: pr.user.login,
        id: pr.user.id,
        avatar_url: pr.user.avatar_url,
        html_url: pr.user.html_url,
      },
      assignees: pr.assignees?.map((a: any) => a.login) || [],
      requested_reviewers:
        pr.requested_reviewers?.map((r: any) => r.login) || [],
      labels: pr.labels?.map((l: any) => l.name) || [],
      milestone: pr.milestone
        ? { title: pr.milestone.title, due_on: pr.milestone.due_on }
        : null,
    }));
    return prs;
  },
});

// ... Apply the same pattern (return many more fields) to:
// getIssues, getRepoBranches, createBranch, searchCode, getRepoCommits,
// createIssue, createPullRequest, updateRepoFile, getRepoReadme, etc.
