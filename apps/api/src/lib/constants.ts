import { App } from "@shusui/shared-types";

function getImageURL(iconName: string) {
  const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:5000";
  return `${API_BASE_URL}/static/${iconName}.svg`;
}

export const appsList: App[] = [
  {
    id: "1",
    name: "GitHub",
    description: "Integrate with GitHub repositories and manage code directly.",
    installed: true,
    iconURL: getImageURL("github"),
  },
  {
    id: "2",
    name: "Jira",
    description: "Connect your Jira projects and track issues seamlessly.",
    installed: false,
    iconURL: getImageURL("jira"),
  },
  {
    id: "3",
    name: "Teams",
    description:
      "Collaborate with your team using Microsoft Teams integration.",
    installed: true,
    iconURL: getImageURL("teams"),
  },
  {
    id: "4",
    name: "Slack",
    description: "Enhance communication with Slack integration for your team.",
    installed: false,
    iconURL: getImageURL("slack"),
  },
  {
    id: "5",
    name: "LinkedIn",
    description: "Connect with professionals using LinkedIn integration.",
    installed: true,
    iconURL: getImageURL("linkedin"),
  },
  {
    id: "9",
    name: "Asana",
    description:
      "Manage your tasks and projects efficiently with Asana integration.",
    installed: true,
    iconURL: getImageURL("asana"),
  },
  {
    id: "11",
    name: "Google Drive",
    description: "Access and manage your files with Google Drive integration.",
    installed: true,
    iconURL: getImageURL("google-drive"),
  },
  {
    id: "12",
    name: "Salesforce",
    description: "Boost your sales with Salesforce integration.",
    installed: false,
    iconURL: getImageURL("salesforce"),
  },
  {
    id: "13",
    name: "Zendesk",
    description: "Enhance customer support with Zendesk integration.",
    installed: true,
    iconURL: getImageURL("zendesk"),
  },
  {
    id: "14",
    name: "HubSpot",
    description:
      "Streamline your marketing and sales with HubSpot integration.",
    installed: false,
    iconURL: getImageURL("hubspot"),
  },
  {
    id: "15",
    name: "Confluence",
    description: "Collaborate effectively with Confluence integration.",
    installed: true,
    iconURL: getImageURL("confluence"),
  },
  {
    id: "16",
    name: "Bitbucket",
    description: "Manage your code repositories with Bitbucket integration.",
    installed: false,
    iconURL: getImageURL("bitbucket"),
  },
  {
    id: "17",
    name: "Google Calendar",
    description: "Organize your schedule with Google Calendar integration.",
    installed: true,
    iconURL: getImageURL("google-calendar"),
  },
  {
    id: "19",
    name: "Notion",
    description: "Organize your notes and tasks with Notion integration.",
    installed: true,
    iconURL: getImageURL("notion"),
  },
];
