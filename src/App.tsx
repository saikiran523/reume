import React, { useState } from "react";
import { 
  Play, 
  Check, 
  Copy, 
  FileText, 
  Settings, 
  AlertCircle, 
  Database, 
  Mail, 
  Brain, 
  Filter, 
  Calendar, 
  ChevronRight, 
  User, 
  Plus, 
  Trash2, 
  ExternalLink, 
  Code, 
  Sparkles, 
  Info, 
  CheckCircle,
  Clock,
  Download,
  Terminal,
  HelpCircle,
  Briefcase
} from "lucide-react";
import { defaultProfile, sampleJobs, n8nWorkflowJson, CandidateProfile } from "./n8nWorkflow";

export default function App() {
  // Application state
  const [profile, setProfile] = useState<CandidateProfile>(defaultProfile);
  const [activeTab, setActiveTab] = useState<"workflow" | "playground" | "setup" | "json">("workflow");
  const [selectedNode, setSelectedNode] = useState<string>("OpenAI AI Scoring Node");
  const [customJobTitle, setCustomJobTitle] = useState("");
  const [customJobCompany, setCustomJobCompany] = useState("");
  const [customJobDescription, setCustomJobDescription] = useState("");
  const [selectedSampleJob, setSelectedSampleJob] = useState<number>(0);
  const [isCustomMode, setIsCustomMode] = useState(false);
  
  // Scoring status
  const [isScoring, setIsScoring] = useState(false);
  const [scoreResult, setScoreResult] = useState<{
    fit_score: number;
    reason: string;
    missing_skills: string[];
    should_apply: boolean;
    isFallback?: boolean;
    modelUsed?: string;
  } | null>({
    fit_score: 95,
    reason: "Rowthu Saikiran exhibits an exceptional match for this Java Spring Boot Developer position. He commands 3+ years of Java Backend experience, matching the core Java 17 and Spring Boot requirements. Furthermore, his active mastery of Spring Security, Microservices, Apache Kafka, Redis, and MySQL provides 100% coverage of the pre-requisite infrastructure stack.",
    missing_skills: ["Kubernetes (Advanced)", "GraphQL"],
    should_apply: true
  });
  const [playgroundError, setPlaygroundError] = useState<string | null>(null);

  // Profile temporary editing states
  const [newSkill, setNewSkill] = useState("");
  const [newRole, setNewRole] = useState("");
  const [newLocation, setNewLocation] = useState("");

  const [copiedWorkflow, setCopiedWorkflow] = useState(false);
  const [copiedNodeContent, setCopiedNodeContent] = useState<string | null>(null);

  const handleCopyWorkflow = () => {
    navigator.clipboard.writeText(JSON.stringify(n8nWorkflowJson, null, 2));
    setCopiedWorkflow(true);
    setTimeout(() => setCopiedWorkflow(false), 2000);
  };

  const handleCopyText = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedNodeContent(label);
    setTimeout(() => setCopiedNodeContent(null), 1500);
  };

  const handleAddSkill = (e: React.FormEvent) => {
    e.preventDefault();
    if (newSkill.trim() && !profile.skills.includes(newSkill.trim())) {
      setProfile({
        ...profile,
        skills: [...profile.skills, newSkill.trim()]
      });
      setNewSkill("");
    }
  };

  const handleRemoveSkill = (skillToRemove: string) => {
    setProfile({
      ...profile,
      skills: profile.skills.filter(s => s !== skillToRemove)
    });
  };

  const handleAddRole = (e: React.FormEvent) => {
    e.preventDefault();
    if (newRole.trim() && !profile.preferredRoles.includes(newRole.trim())) {
      setProfile({
        ...profile,
        preferredRoles: [...profile.preferredRoles, newRole.trim()]
      });
      setNewRole("");
    }
  };

  const handleRemoveRole = (roleToRemove: string) => {
    setProfile({
      ...profile,
      preferredRoles: profile.preferredRoles.filter(r => r !== roleToRemove)
    });
  };

  const handleAddLocation = (e: React.FormEvent) => {
    e.preventDefault();
    if (newLocation.trim() && !profile.preferredLocations.includes(newLocation.trim())) {
      setProfile({
        ...profile,
        preferredLocations: [...profile.preferredLocations, newLocation.trim()]
      });
      setNewLocation("");
    }
  };

  const handleRemoveLocation = (locToRemove: string) => {
    setProfile({
      ...profile,
      preferredLocations: profile.preferredLocations.filter(l => l !== locToRemove)
    });
  };

  // Run live scoring using the custom server API proxying Gemini
  const handleRunScoring = async (isCustom: boolean) => {
    setIsScoring(true);
    setPlaygroundError(null);
    setScoreResult(null);

    let jobData = {
      jobTitle: sampleJobs[selectedSampleJob].title,
      company: sampleJobs[selectedSampleJob].company,
      description: sampleJobs[selectedSampleJob].description,
      profile: profile
    };

    if (isCustom) {
      if (!customJobDescription.trim()) {
        setPlaygroundError("Please paste or type a Job Description first.");
        setIsScoring(false);
        return;
      }
      jobData = {
        jobTitle: customJobTitle.trim() || "Custom Role Opportunity",
        company: customJobCompany.trim() || "Applicant Target Company",
        description: customJobDescription.trim(),
        profile: profile
      };
    }

    try {
      const response = await fetch("/api/match-job", {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(jobData)
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to process scoring request.");
      }

      setScoreResult(data);
    } catch (err: any) {
      console.error(err);
      setPlaygroundError(err.message || "An unexpected error occurred during analysis.");
    } finally {
      setIsScoring(false);
    }
  };

  // Static details for selected n8n nodes to display inside workflow inspector
  const getNodeDetails = (nodeName: string) => {
    switch (nodeName) {
      case "Schedule Trigger (8:00 AM Daily)":
        return {
          title: "Schedule Trigger",
          type: "n8n-nodes-base.scheduleTrigger",
          desc: "Automates the initiation of the workflow. Set to execute every single day at 8:00 AM without fail to keep your jobs tracker perpetually up-to-date.",
          config: {
            rule: {
              interval: [
                {
                  field: "cronExpression",
                  expression: "0 8 * * *"
                }
              ]
            }
          },
          tips: "Can be customized to trigger at any time, or run multiple times a day (e.g., at 8:00 AM and 5:00 PM) to catch end-of-day job postings."
        };
      case "Fetch Remotive API":
        return {
          title: "Fetch Remotive API",
          type: "n8n-nodes-base.httpRequest",
          desc: "Sends a safe, unauthenticated GET request to Remotive's software developer remote jobs repository. Remotive operates an outstanding remote index.",
          config: {
            method: "GET",
            url: "https://remotive.com/api/remote-jobs?category=software-development&search=java",
            authentication: "None"
          },
          tips: "No API key is required. The query param includes 'category=software-development' and 'search=java' to maximize relevant hits."
        };
      case "Fetch Remote OK API":
        return {
          title: "Fetch Remote OK API",
          type: "n8n-nodes-base.httpRequest",
          desc: "Sends a standard HTTP GET request to Remote OK's developer API feed.",
          config: {
            method: "GET",
            url: "https://remoteok.com/api",
            authentication: "None"
          },
          tips: "Remote OK requires a standard User-Agent header in some cases, which n8n handles beautifully. We merge this stream next."
        };
      case "Merge Job Lists":
        return {
          title: "Merge Job Lists Node",
          type: "n8n-nodes-base.merge",
          desc: "Unifies the output streams from multiple active HTTP queries. It pools all retrieved records into a single continuous list of jobs for deduplication.",
          config: {
            mode: "combine",
            combineBy: "combineAll"
          },
          tips: "Using 'combineAll' is perfect here since the source schemas differ slightly. The subsequent JS block standardizes the keys."
        };
      case "Deduplicate & Filter (JS)":
        return {
          title: "Deduplicate & Filter Code Node",
          type: "n8n-nodes-base.code",
          desc: "A highly robust, clean standard JavaScript execution block. It loops through all jobs, extracts vital variables safely, strips residual HTML tags, checks for duplicates using a Set of URLs, and enforces strict 'Java Backend' keyword validation.",
          code: `// Deduplicate jobs by URL and title, and filter for Java-focused backend roles
const seenUrls = new Set();
const uniqueJobs = [];

for (const item of items) {
  let jobsList = [];
  if (item.json.jobs && Array.isArray(item.json.jobs)) {
    jobsList = item.json.jobs;
  } else if (Array.isArray(item.json)) {
    jobsList = item.json;
  } else {
    jobsList = [item.json];
  }

  for (const job of jobsList) {
    if (!job || !job.url) continue;

    const url = job.url;
    const title = job.title || job.position || "";
    const company = job.company_name || job.company || "Unknown Company";
    const description = job.description || job.tags?.join(" ") || "";
    const location = job.candidate_required_location || job.location || "Remote";
    const salary = job.salary || "Not Specified";
    const date = job.publication_date || job.date || new Date().toISOString();

    if (seenUrls.has(url)) continue;
    seenUrls.add(url);

    const lowerTitle = title.toLowerCase();
    const isJava = lowerTitle.includes("java") || lowerTitle.includes("spring boot") || lowerTitle.includes("microservices");
    const isBackend = lowerTitle.includes("backend") || lowerTitle.includes("back-end") || lowerTitle.includes("engineer") || lowerTitle.includes("developer");

    if (isJava && isBackend) {
      uniqueJobs.push({
        json: {
          id: job.id || Math.random().toString(36).substring(7),
          title,
          company,
          description: description.replace(/<[^>]*>/g, ''), // Clean HTML
          location,
          salary,
          link: url,
          date
        }
      });
    }
  }
}
return uniqueJobs;`,
          tips: "Strips complex nested arrays or lists seamlessly and ensures only authentic Java Backend roles are sent to the AI node to minimize API usage costs."
        };
      case "Read Profile from Sheets":
        return {
          title: "Read Profile from Google Sheets",
          type: "n8n-nodes-base.googleSheets",
          desc: "Loads Rowthu Saikiran's core candidate profile (skills, location, salary expectations, experience) dynamically from Sheet 1 of your Google Sheets spreadsheet. Allows the AI scoring to adapt instantly if you update your skills directly on the sheet!",
          config: {
            operation: "read",
            sheetName: "Candidate Profile",
            range: "A2:F2"
          },
          tips: "Ensure column names in Google Sheets match: Name, Experience, Skills, Preferred Location, Preferred Industry, Expected Salary."
        };
      case "OpenAI AI Scoring Node":
        return {
          title: "OpenAI AI Scoring Node",
          type: "n8n-nodes-base.openAi",
          desc: "Our AI brain. Evaluates candidates' structural alignment against raw job specifications. Receives the pre-loaded Google Sheet profile and the job description, calculating matching parameters accurately.",
          prompt: `Compare the following candidate profile against this job description.

### CANDIDATE PROFILE:
Name: {{ $('Read Profile from Sheets').item.json["Name"] }}
Experience: {{ $('Read Profile from Sheets').item.json["Experience"] }}
Skills: {{ $('Read Profile from Sheets').item.json["Skills"] }}
Expected Salary: {{ $('Read Profile from Sheets').item.json["Expected Salary"] }}
Preferred Location: {{ $('Read Profile from Sheets').item.json["Preferred Location"] }}

### JOB DESCRIPTION:
Title: {{ $json.title }}
Company: {{ $json.company }}
Location: {{ $json.location }}
Salary: {{ $json.salary }}
Details: {{ $json.description }}

### INSTRUCTIONS:
Calculate a Fit Score (0 to 100) based on skills matching (Java, Spring Boot, Spring Security, JPA, Microservices, Kafka, Redis, MySQL, Docker). Check location alignment (Malaysia, Singapore, or Remote). Verify if the expected salary of RM 7,000+ is viable (or if salary details indicate suitability).

You MUST return a JSON object in exactly this format, with no markdown wrappers:
{
  "fit_score": 95,
  "reason": "Detailed matching analysis explanation (2-3 sentences).",
  "missing_skills": ["Skill A", "Skill B"],
  "should_apply": true
}`,
          tips: "Make sure you set the OpenAI model response format to JSON in the n8n options, ensuring flawless parsability."
        };
      case "JSON Safe Parser":
        return {
          title: "JSON Safe Parser",
          type: "n8n-nodes-base.code",
          desc: "Extracts and parses the raw JSON returned from the OpenAI completion safely. Merges OpenAI parameters cleanly into the root job JSON keys so following nodes can reference them.",
          code: `for (const item of items) {
  let rawText = "";
  if (item.json.choices && item.json.choices[0] && item.json.choices[0].message) {
    rawText = item.json.choices[0].message.content;
  } else if (item.json.message && item.json.message.content) {
    rawText = item.json.message.content;
  } else if (typeof item.json.response === 'string') {
    rawText = item.json.response;
  } else {
    rawText = JSON.stringify(item.json);
  }

  try {
    const parsed = JSON.parse(rawText.trim());
    item.json.fit_score = parsed.fit_score || 0;
    item.json.reason = parsed.reason || "No analysis.";
    item.json.missing_skills = Array.isArray(parsed.missing_skills) ? parsed.missing_skills : [];
    item.json.should_apply = parsed.should_apply ?? (parsed.fit_score >= 70);
  } catch (e) {
    item.json.fit_score = 50;
    item.json.reason = "Failed to parse AI response: " + rawText;
    item.json.missing_skills = [];
    item.json.should_apply = false;
  }
}
return items;`,
          tips: "Robust try-catch protection ensures a single anomalous AI formatting glitch doesn't halt the entire automation sequence."
        };
      case "Fit Score >= 70?":
        return {
          title: "Fit Score Filter (IF Node)",
          type: "n8n-nodes-base.if",
          desc: "Separates the wheat from the chaff. Jobs with a calculated fit score of 70 or greater are passed through to Sheet 2 and trigger the email dispatch; lower-scoring jobs are archived quietly.",
          config: {
            conditions: {
              number: [
                {
                  value1: "={{ $json.fit_score }}",
                  operation: "largerEqual",
                  value2: 70
                }
              ]
            }
          },
          tips: "You can adjust this threshold lower (e.g. 60) or higher (e.g. 85) in n8n relative to how many applications you wish to pursue."
        };
      case "Append to Matched Jobs":
        return {
          title: "Append Row in Google Sheets",
          type: "n8n-nodes-base.googleSheets",
          desc: "Logs high-quality matches into Sheet 2 ('Matched Jobs'). Keeps a clean historical record of every premium opportunity found, complete with direct links.",
          config: {
            operation: "append",
            sheetName: "Matched Jobs",
            columns: {
              Date: "={{ new Date().toLocaleDateString() }}",
              Company: "={{ $json.company }}",
              "Job Title": "={{ $json.title }}",
              Location: "={{ $json.location }}",
              Salary: "={{ $json.salary }}",
              "Fit Score": "={{ $json.fit_score }}",
              Reason: "={{ $json.reason }}",
              "Missing Skills": "={{ $json.missing_skills.join(', ') }}",
              "Application Link": "={{ $json.link }}"
            }
          },
          tips: "Perfect for active tracking and monitoring recruitment callback statuses!"
        };
      case "Send Gmail Notification":
        return {
          title: "Send Gmail Email Node",
          type: "n8n-nodes-base.gmail",
          desc: "Compiles a clean, highly formatted HTML email containing the company name, role title, fit score indicator, missing skill warnings, reasoning text, and a call-to-action button to apply directly.",
          config: {
            sendTo: "routhusaikiran123@gmail.com",
            subject: "Today's Top Java Developer Matches (Fit Score 70+)",
            emailType: "html"
          },
          tips: "Can be linked to any pre-verified OAuth configuration, keeping your job hunt personal and rapid."
        };
      default:
        return {
          title: "Error Trigger & Logger Node",
          type: "n8n-nodes-base.errorTrigger",
          desc: "Monitors overall workflow execution. If any API rate limit is exceeded, Google Sheets quota is throttled, or OpenAI encounters an issue, this triggers automatically to log the error safely, avoiding silent failures.",
          config: {
            errorWorkflow: "Sends execution logs dynamically"
          },
          tips: "Best practice for high-reliability automation flows to track system health."
        };
    }
  };

  const nodeDetails = getNodeDetails(selectedNode);

  return (
    <div className="flex h-screen w-full bg-slate-50 font-sans text-slate-900 overflow-hidden" id="app_root">
      {/* Sidebar: Navigation & Rowthu Saikiran Developer Profile */}
      <aside className="w-72 bg-slate-900 flex-shrink-0 flex flex-col border-r border-slate-800" id="sidebar">
        <div className="p-5 border-b border-slate-800 flex items-center gap-3" id="sidebar_header">
          <div className="w-8 h-8 bg-orange-500 rounded flex items-center justify-center font-bold text-white shadow-[0_2px_10px_rgba(249,115,22,0.3)]">
            N
          </div>
          <div className="flex flex-col">
            <span className="text-white font-bold tracking-tight text-sm">n8n Workflow Hub</span>
            <span className="text-slate-500 text-[10px] font-semibold tracking-wider uppercase">AI Job Automation</span>
          </div>
        </div>

        <nav className="flex-1 py-6 px-3 space-y-1 overflow-y-auto" id="sidebar_nav">
          <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest px-3 pb-3">
            Core Modules
          </div>
          
          <button 
            id="nav_btn_workflow"
            onClick={() => setActiveTab("workflow")}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center gap-3 transition-all ${
              activeTab === "workflow" 
                ? "bg-indigo-600/20 text-indigo-400 font-semibold border-l-4 border-indigo-500" 
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <div className="w-2 h-2 rounded-full bg-green-400 shadow-[0_0_8px_#4ade80]"></div>
            <span>n8n Visual Workspace</span>
          </button>

          <button 
            id="nav_btn_playground"
            onClick={() => setActiveTab("playground")}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center gap-3 transition-all ${
              activeTab === "playground" 
                ? "bg-indigo-600/20 text-indigo-400 font-semibold border-l-4 border-indigo-500" 
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Sparkles className="w-4 h-4 text-orange-400" />
            <span>Interactive AI Playground</span>
          </button>

          <button 
            id="nav_btn_json"
            onClick={() => setActiveTab("json")}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center gap-3 transition-all ${
              activeTab === "json" 
                ? "bg-indigo-600/20 text-indigo-400 font-semibold border-l-4 border-indigo-500" 
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Code className="w-4 h-4 text-cyan-400" />
            <span>Export Workflow JSON</span>
          </button>

          <button 
            id="nav_btn_setup"
            onClick={() => setActiveTab("setup")}
            className={`w-full text-left px-3 py-2.5 rounded-lg text-sm flex items-center gap-3 transition-all ${
              activeTab === "setup" 
                ? "bg-indigo-600/20 text-indigo-400 font-semibold border-l-4 border-indigo-500" 
                : "text-slate-400 hover:bg-slate-800 hover:text-white"
            }`}
          >
            <Settings className="w-4 h-4 text-emerald-400" />
            <span>Setup & Config Guides</span>
          </button>

          <div className="pt-6">
            <div className="text-slate-500 text-[10px] font-bold uppercase tracking-widest px-3 pb-3">
              Candidate Profile (Sheet 1)
            </div>
            
            <div className="px-3 space-y-3 text-xs text-slate-400">
              <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Candidate Name</span>
                </div>
                <div className="text-slate-200 font-medium">{profile.name}</div>
              </div>

              <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Exp Threshold</span>
                </div>
                <div className="text-slate-200 font-medium">{profile.experience}</div>
              </div>

              <div className="bg-slate-800/40 p-3 rounded-lg border border-slate-800">
                <div className="flex justify-between items-center mb-1.5">
                  <span className="text-[10px] uppercase font-bold text-slate-500">Expected Salary</span>
                </div>
                <div className="text-slate-200 font-medium">{profile.expectedSalary}</div>
              </div>
            </div>
          </div>
        </nav>

        {/* Saikiran User Tag */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/50" id="sidebar_profile">
          <div className="flex items-center gap-3 bg-slate-800/50 p-3 rounded-xl border border-slate-800/80">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white font-bold shadow-lg">
              RS
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-white text-xs font-semibold truncate">Rowthu Saikiran</span>
              <span className="text-slate-400 text-[10px] truncate">Java Backend Developer</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Container */}
      <main className="flex-1 flex flex-col overflow-hidden" id="main_view">
        {/* Header bar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 flex-shrink-0" id="header_bar">
          <div className="flex items-center gap-4">
            <h1 className="font-extrabold text-slate-800 text-lg flex items-center gap-2">
              Java Backend Job Hunter Automation
              <span className="px-2.5 py-0.5 bg-indigo-50 text-indigo-700 text-[10px] font-bold rounded-full border border-indigo-200">n8n Production v1.0</span>
            </h1>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 mr-2 font-medium bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-200">
              <Clock className="w-3.5 h-3.5 text-indigo-500" />
              <span>Execution Interval:</span>
              <span className="text-slate-800 font-semibold">Daily at 8:00 AM</span>
            </div>
            <button 
              id="header_test_run"
              onClick={() => setActiveTab("playground")}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold rounded-lg border border-slate-300 transition-colors flex items-center gap-2"
            >
              <Play className="w-3.5 h-3.5" />
              <span>Simulate Flow</span>
            </button>
            <button 
              id="header_export"
              onClick={() => setActiveTab("json")}
              className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow-sm transition-colors flex items-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Get n8n Blueprint</span>
            </button>
          </div>
        </header>

        {/* Core Tab Switcher Client View */}
        <div className="flex-1 overflow-y-auto bg-slate-50 relative flex flex-col" id="content_canvas">
          
          {/* TAB 1: VISUAL WORKFLOW WORKSPACE */}
          {activeTab === "workflow" && (
            <div className="flex-1 flex flex-col relative" id="tab_workflow">
              
              {/* Canvas Info Alert */}
              <div className="bg-amber-50 border-b border-amber-200 px-8 py-3.5 flex items-center gap-3 flex-shrink-0">
                <Info className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <span className="text-xs text-amber-800 font-medium">
                  <strong>n8n Interactive Schema:</strong> Click on any node below to inspect its live production parameters, JS filters, custom JSON parsers, and direct OpenAI prompts.
                </span>
                <span className="ml-auto text-[10px] text-amber-700 font-mono hidden sm:inline bg-white px-2 py-0.5 rounded border border-amber-200">
                  Total Nodes: 12
                </span>
              </div>

              {/* Grid Canvas representation */}
              <div className="flex-1 relative bg-slate-100 overflow-auto p-12 min-h-[500px]" style={{
                backgroundImage: 'radial-gradient(#cbd5e1 1px, transparent 1px)',
                backgroundSize: '24px 24px'
              }} id="visual_canvas">
                
                {/* Visual SVG connectors for Professional layout */}
                <svg className="absolute inset-0 w-[1500px] h-[800px] pointer-events-none z-0" style={{ minWidth: '100%', minHeight: '100%' }}>
                  {/* Row 1 Paths */}
                  <path d="M150 210 L250 140" stroke="#94a3b8" strokeWidth="2.5" fill="none" strokeDasharray="5" />
                  <path d="M150 210 L250 270" stroke="#94a3b8" strokeWidth="2.5" fill="none" strokeDasharray="5" />
                  
                  <path d="M370 140 L450 200" stroke="#cbd5e1" strokeWidth="2.5" fill="none" />
                  <path d="M370 270 L450 210" stroke="#cbd5e1" strokeWidth="2.5" fill="none" />

                  <path d="M570 210 L640 210" stroke="#6366f1" strokeWidth="2.5" fill="none" />
                  <path d="M760 210 L830 210" stroke="#6366f1" strokeWidth="2.5" fill="none" />
                  
                  {/* Sheet read sync */}
                  <path d="M910 110 L980 180" stroke="#cbd5e1" strokeWidth="2" fill="none" strokeDasharray="4" />
                  
                  {/* Scoring pipeline */}
                  <path d="M950 210 L1020 210" stroke="#6366f1" strokeWidth="2.5" fill="none" />
                  <path d="M1140 210 L1210 210" stroke="#6366f1" strokeWidth="2.5" fill="none" />
                  <path d="M1330 210 L1400 210" stroke="#6366f1" strokeWidth="2.5" fill="none" />

                  {/* Splits: Fit filter yes / no */}
                  <path d="M1520 210 L1590 140" stroke="#10b981" strokeWidth="2.5" fill="none" />
                  <path d="M1520 210 L1590 270" stroke="#94a3b8" strokeWidth="1.5" fill="none" />

                  <path d="M1710 140 L1780 140" stroke="#10b981" strokeWidth="2.5" fill="none" />
                </svg>

                {/* Grid layout of nodes */}
                <div className="relative z-10 flex flex-wrap gap-x-12 gap-y-16 items-center min-w-[1700px] py-8" id="nodes_grid_container">
                  
                  {/* Group 1: Triggers & Fetchers */}
                  <div className="flex flex-col gap-6">
                    {/* Node: Schedule Trigger */}
                    <div 
                      onClick={() => setSelectedNode("Schedule Trigger (8:00 AM Daily)")}
                      className={`w-52 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Schedule Trigger (8:00 AM Daily)" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-amber-50 text-amber-600 rounded-lg text-xs font-semibold flex items-center gap-1">⏰ Interval</span>
                        <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-pulse"></div>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Schedule Trigger</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Daily at 8:00 AM AST</p>
                    </div>
                  </div>

                  {/* Group 2: APIs */}
                  <div className="flex flex-col gap-8">
                    {/* Node: Remotive */}
                    <div 
                      onClick={() => setSelectedNode("Fetch Remotive API")}
                      className={`w-52 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Fetch Remotive API" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-semibold flex items-center gap-1">🌐 API</span>
                        <span className="text-[9px] text-indigo-500 bg-indigo-50 font-bold px-1.5 py-0.5 rounded">Remotive</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Fetch Remotive API</h4>
                      <p className="text-[10px] text-slate-500 mt-1">GET /remote-jobs?search=java</p>
                    </div>

                    {/* Node: RemoteOK */}
                    <div 
                      onClick={() => setSelectedNode("Fetch Remote OK API")}
                      className={`w-52 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Fetch Remote OK API" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-semibold flex items-center gap-1">🌐 API</span>
                        <span className="text-[9px] text-indigo-500 bg-indigo-50 font-bold px-1.5 py-0.5 rounded">RemoteOK</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Fetch Remote OK API</h4>
                      <p className="text-[10px] text-slate-500 mt-1">GET /api (Remote Feeds)</p>
                    </div>
                  </div>

                  {/* Group 3: Merge Node */}
                  <div>
                    <div 
                      onClick={() => setSelectedNode("Merge Job Lists")}
                      className={`w-44 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Merge Job Lists" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold">🔄 Merge</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Merge Job Lists</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Combine All Streams</p>
                    </div>
                  </div>

                  {/* Group 4: Deduplicate JS */}
                  <div>
                    <div 
                      onClick={() => setSelectedNode("Deduplicate & Filter (JS)")}
                      className={`w-48 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Deduplicate & Filter (JS)" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg text-xs font-semibold">⚡ Code Node</span>
                        <span className="text-[8px] bg-rose-100 text-rose-700 font-extrabold px-1.5 py-0.5 rounded">JS</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Deduplicate & Filter</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Strict URL Set checking</p>
                    </div>
                  </div>

                  {/* Group 5: Google Sheets Sync Profile Input */}
                  <div className="flex flex-col gap-12">
                    {/* Sheet 1 profile reader */}
                    <div 
                      onClick={() => setSelectedNode("Read Profile from Sheets")}
                      className={`w-52 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Read Profile from Sheets" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-semibold">📊 GSheets</span>
                        <span className="text-[8px] bg-emerald-100 text-emerald-800 font-bold px-1 rounded">Read</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Read Profile (Sheet 1)</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Dynamically pulls Candidate parameters</p>
                    </div>

                    {/* Node: OpenAI Scoring */}
                    <div 
                      onClick={() => setSelectedNode("OpenAI AI Scoring Node")}
                      className={`w-52 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "OpenAI AI Scoring Node" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-indigo-50 text-indigo-600 rounded-lg text-xs font-semibold flex items-center gap-1">🤖 OpenAI API</span>
                        <span className="text-[8px] bg-indigo-100 text-indigo-700 font-bold px-1 rounded">GPT-4o</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">OpenAI AI Scoring Node</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Calculate Fit score (0-100)</p>
                    </div>
                  </div>

                  {/* Group 6: Safe Parser */}
                  <div>
                    <div 
                      onClick={() => setSelectedNode("JSON Safe Parser")}
                      className={`w-44 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "JSON Safe Parser" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold">⚙️ Parser</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">JSON Safe Parser</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Safe JSON string decoder</p>
                    </div>
                  </div>

                  {/* Group 7: IF Split */}
                  <div>
                    <div 
                      onClick={() => setSelectedNode("Fit Score >= 70?")}
                      className={`w-44 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Fit Score >= 70?" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-amber-50 text-amber-700 rounded-lg text-xs font-semibold">❓ Filter IF</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Fit Score &gt;= 70?</h4>
                      <p className="text-[10px] text-slate-500 mt-1">True path / False path</p>
                    </div>
                  </div>

                  {/* Group 8: Outbound Integration */}
                  <div className="flex flex-col gap-6">
                    {/* Sheet 2 Matched Jobs */}
                    <div 
                      onClick={() => setSelectedNode("Append to Matched Jobs")}
                      className={`w-52 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Append to Matched Jobs" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-emerald-50 text-emerald-600 rounded-lg text-xs font-semibold">📊 Sheets Out</span>
                        <span className="text-[8px] bg-green-100 text-green-800 font-bold px-1.5 rounded">Append</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Append to Matched Jobs</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Sheet 2 - Matched Table</p>
                    </div>

                    {/* Node: Gmail Notifications */}
                    <div 
                      onClick={() => setSelectedNode("Send Gmail Notification")}
                      className={`w-52 bg-white rounded-xl border p-4 shadow-sm cursor-pointer transition-all ${
                        selectedNode === "Send Gmail Notification" 
                          ? "ring-2 ring-indigo-500 border-indigo-500 scale-105 shadow-md" 
                          : "hover:border-slate-400 border-slate-200"
                      }`}
                    >
                      <div className="flex justify-between items-center mb-2">
                        <span className="p-1.5 bg-rose-50 text-rose-600 rounded-lg text-xs font-semibold">📧 Gmail</span>
                        <span className="text-[8px] bg-rose-100 text-rose-700 font-bold px-1.5 rounded">Send</span>
                      </div>
                      <h4 className="text-xs font-extrabold text-slate-800">Send Gmail Notification</h4>
                      <p className="text-[10px] text-slate-500 mt-1">Email HTML digest</p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Bottom Node Inspector panel */}
              <div className="h-80 bg-white border-t border-slate-200 shadow-2xl flex flex-col flex-shrink-0" id="node_inspector_panel">
                <div className="h-11 border-b border-slate-200 flex items-center justify-between px-6 bg-slate-50/50">
                  <div className="flex items-center gap-2">
                    <div className="w-2.5 h-2.5 rounded-full bg-indigo-600"></div>
                    <span className="text-xs font-bold text-slate-800 uppercase tracking-wide">
                      Selected n8n Node: {nodeDetails.title}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono bg-slate-100 px-2 py-0.5 rounded border border-slate-200 ml-2">
                      {nodeDetails.type}
                    </span>
                  </div>
                  <div className="text-[10px] text-slate-400 font-mono italic">
                    Ready to map in n8n UI
                  </div>
                </div>

                <div className="flex-1 flex overflow-hidden">
                  {/* Configuration & Parameters Pane */}
                  <div className="w-1/2 p-6 border-r border-slate-100 overflow-y-auto flex flex-col justify-between">
                    <div>
                      <h5 className="text-xs font-bold text-slate-700 uppercase tracking-widest mb-2">Functional Description</h5>
                      <p className="text-xs text-slate-600 leading-relaxed">{nodeDetails.desc}</p>
                      
                      <div className="mt-4 bg-amber-50 rounded-lg p-3 border border-amber-200/60">
                        <div className="flex items-center gap-1.5 text-xs text-amber-800 font-semibold mb-1">
                          <HelpCircle className="w-3.5 h-3.5" />
                          <span>Customization Guide & Tips</span>
                        </div>
                        <p className="text-[11px] text-amber-700 leading-normal">{nodeDetails.tips}</p>
                      </div>
                    </div>
                  </div>

                  {/* Node Code / Direct Prompt / JSON Parameter View */}
                  <div className="w-1/2 bg-slate-950 p-6 overflow-y-auto font-mono text-xs text-slate-300 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between mb-3 pb-2 border-b border-slate-800">
                        <span className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider">Node Payload Config</span>
                        <button 
                          onClick={() => handleCopyText(
                            nodeDetails.code || nodeDetails.prompt || JSON.stringify(nodeDetails.config || {}, null, 2),
                            nodeDetails.title
                          )}
                          className="px-2 py-1 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded text-[10px] flex items-center gap-1 transition-all"
                        >
                          {copiedNodeContent === nodeDetails.title ? (
                            <>
                              <Check className="w-3 h-3 text-green-400" />
                              <span>Copied!</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3 h-3" />
                              <span>Copy Parameters</span>
                            </>
                          )}
                        </button>
                      </div>

                      {nodeDetails.code && (
                        <div>
                          <div className="text-slate-500 mb-1">// Standard ES6 Logic Execution</div>
                          <pre className="text-[10px] text-emerald-400 bg-slate-900/40 p-2 rounded max-h-40 overflow-y-auto whitespace-pre-wrap">
                            {nodeDetails.code}
                          </pre>
                        </div>
                      )}

                      {nodeDetails.prompt && (
                        <div>
                          <div className="text-slate-500 mb-1"># Target AI Recruiter Prompt Template</div>
                          <pre className="text-[10px] text-cyan-400 bg-slate-900/40 p-2 rounded max-h-40 overflow-y-auto whitespace-pre-wrap">
                            {nodeDetails.prompt}
                          </pre>
                        </div>
                      )}

                      {nodeDetails.config && (
                        <div>
                          <div className="text-slate-500 mb-1">// Parameter JSON schema</div>
                          <pre className="text-[10px] text-pink-400 bg-slate-900/40 p-2 rounded max-h-40 overflow-y-auto whitespace-pre-wrap">
                            {JSON.stringify(nodeDetails.config, null, 2)}
                          </pre>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: LIVE PLAYGROUND (REAL TIME GEMINI MATCHING PIPELINE) */}
          {activeTab === "playground" && (
            <div className="flex-1 p-8 space-y-8" id="tab_playground">
              
              {/* Header explanation banner */}
              <div className="bg-gradient-to-r from-indigo-900 to-slate-900 rounded-2xl p-6 text-white shadow-lg border border-slate-800">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-indigo-500/20 text-indigo-300 rounded-xl">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <div>
                    <h2 className="text-base font-bold">Interactive Workflow Simulation Playground</h2>
                    <p className="text-xs text-indigo-200 mt-1 leading-relaxed">
                      Experience the exact OpenAI logic configured in n8n live. Modify Saikiran's Candidate Profile (which mocks your Google Sheet 1), then select a preloaded job opportunity or paste your own custom job posting to execute a live analysis run via the Gemini API proxy.
                    </p>
                  </div>
                </div>
              </div>

              {/* Two Column Layout: Editor (Left) & Results (Right) */}
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-8" id="playground_grid">
                
                {/* COLUMN 1: Profile & Job Editor (Left 7cols) */}
                <div className="xl:col-span-7 space-y-6">
                  
                  {/* Pane 1: Candidate Profile Editor */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                    <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                      <User className="w-5 h-5 text-indigo-600" />
                      <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider">Candidate Profile Sync Manager</h3>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Candidate Name</label>
                        <input 
                          type="text"
                          value={profile.name}
                          onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Experience Baseline</label>
                        <input 
                          type="text"
                          value={profile.experience}
                          onChange={(e) => setProfile({ ...profile, experience: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Expected Salary</label>
                        <input 
                          type="text"
                          value={profile.expectedSalary}
                          onChange={(e) => setProfile({ ...profile, expectedSalary: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target Industries</label>
                        <input 
                          type="text"
                          value={profile.preferredIndustry}
                          onChange={(e) => setProfile({ ...profile, preferredIndustry: e.target.value })}
                          className="w-full px-3 py-2 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-lg focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </div>
                    </div>

                    {/* Skill Tags editing block */}
                    <div className="mb-4">
                      <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1.5">Candidate Skills Inventory</label>
                      <div className="flex flex-wrap gap-1.5 p-3.5 bg-slate-50 rounded-xl border border-slate-200/70 max-h-36 overflow-y-auto mb-2">
                        {profile.skills.map((skill, index) => (
                          <span key={index} className="px-2 py-1 bg-white text-slate-700 text-[10px] font-medium rounded border border-slate-200 flex items-center gap-1 hover:border-red-400 hover:text-red-600 transition-colors cursor-pointer group" onClick={() => handleRemoveSkill(skill)}>
                            <span>{skill}</span>
                            <span className="text-[8px] text-slate-400 group-hover:text-red-500">×</span>
                          </span>
                        ))}
                      </div>
                      <form onSubmit={handleAddSkill} className="flex gap-2">
                        <input 
                          type="text"
                          placeholder="Add skill (e.g. RabbitMQ, Redis)..."
                          value={newSkill}
                          onChange={(e) => setNewSkill(e.target.value)}
                          className="flex-1 px-3 py-1.5 border border-slate-200 text-xs rounded-lg focus:outline-none"
                        />
                        <button type="submit" className="px-3 bg-slate-800 hover:bg-slate-700 text-white text-xs font-bold rounded-lg flex items-center gap-1">
                          <Plus className="w-3.5 h-3.5" />
                          <span>Add</span>
                        </button>
                      </form>
                    </div>

                    {/* Locations & Preferred roles tags */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target Locations</label>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {profile.preferredLocations.map((loc, i) => (
                            <span key={i} className="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[9px] rounded flex items-center gap-1 cursor-pointer hover:bg-red-50" onClick={() => handleRemoveLocation(loc)}>
                              <span>{loc}</span>
                              <span className="text-[7px]">×</span>
                            </span>
                          ))}
                        </div>
                        <form onSubmit={handleAddLocation} className="flex gap-1.5">
                          <input 
                            type="text"
                            placeholder="Add location..."
                            value={newLocation}
                            onChange={(e) => setNewLocation(e.target.value)}
                            className="flex-1 px-2 py-1 border border-slate-200 text-[11px] rounded focus:outline-none"
                          />
                          <button type="submit" className="px-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] rounded">Add</button>
                        </form>
                      </div>

                      <div>
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider mb-1">Target Roles</label>
                        <div className="flex flex-wrap gap-1 mb-2">
                          {profile.preferredRoles.map((role, i) => (
                            <span key={i} className="px-1.5 py-0.5 bg-slate-100 text-slate-700 text-[9px] rounded flex items-center gap-1 cursor-pointer hover:bg-red-50" onClick={() => handleRemoveRole(role)}>
                              <span>{role}</span>
                              <span className="text-[7px]">×</span>
                            </span>
                          ))}
                        </div>
                        <form onSubmit={handleAddRole} className="flex gap-1.5">
                          <input 
                            type="text"
                            placeholder="Add role title..."
                            value={newRole}
                            onChange={(e) => setNewRole(e.target.value)}
                            className="flex-1 px-2 py-1 border border-slate-200 text-[11px] rounded focus:outline-none"
                          />
                          <button type="submit" className="px-2 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] rounded">Add</button>
                        </form>
                      </div>
                    </div>

                  </div>

                  {/* Pane 2: Job Description Selector & Custom Pasting */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                    <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                      <div className="flex items-center gap-2">
                        <Briefcase className="w-5 h-5 text-indigo-600" />
                        <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider">Job Feed Input Mode</h3>
                      </div>
                    </div>

                    {/* Mode Selector Tabs */}
                    <div className="flex bg-slate-100 p-1 rounded-xl mb-4">
                      <button
                        type="button"
                        onClick={() => setIsCustomMode(false)}
                        className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
                          !isCustomMode 
                            ? "bg-white text-indigo-600 shadow-sm" 
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        📡 Browse Preloaded API Jobs
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsCustomMode(true)}
                        className={`flex-1 py-2 text-center text-xs font-bold rounded-lg transition-all ${
                          isCustomMode 
                            ? "bg-white text-indigo-600 shadow-sm" 
                            : "text-slate-500 hover:text-slate-800"
                        }`}
                      >
                        ✍️ Manual Custom Job Paste
                      </button>
                    </div>

                    {!isCustomMode ? (
                      /* Preloaded Sample Jobs Buttons */
                      <div className="space-y-3">
                        <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select one of the daily API feed matches to run:</label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                          {sampleJobs.map((job, idx) => (
                            <button
                              key={job.id}
                              onClick={() => {
                                setSelectedSampleJob(idx);
                              }}
                              className={`p-3 text-left rounded-xl border transition-all text-xs flex flex-col justify-between h-20 ${
                                selectedSampleJob === idx 
                                  ? "border-indigo-600 bg-indigo-50/50 shadow-sm ring-1 ring-indigo-500" 
                                  : "border-slate-200 hover:border-slate-300"
                              }`}
                            >
                              <span className="font-bold text-slate-800 truncate block w-full">{job.title}</span>
                              <div className="flex justify-between items-center w-full text-[10px] text-slate-500 mt-1">
                                <span className="font-medium truncate">{job.company}</span>
                                <span className="px-1.5 bg-slate-100 text-slate-600 rounded font-semibold">{job.location}</span>
                              </div>
                            </button>
                          ))}
                        </div>
                        <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-[10px] text-slate-500 mt-2">
                          💡 <strong>Active:</strong> Currently testing <strong>{sampleJobs[selectedSampleJob].title}</strong> at <strong>{sampleJobs[selectedSampleJob].company}</strong>.
                        </div>
                      </div>
                    ) : (
                      /* Custom Job Paste Section */
                      <div className="space-y-3">
                        <div className="flex items-center justify-between">
                          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Provide the custom role criteria below:</label>
                          {(customJobDescription || customJobTitle || customJobCompany) && (
                            <button 
                              onClick={() => {
                                setCustomJobDescription("");
                                setCustomJobTitle("");
                                setCustomJobCompany("");
                              }}
                              className="text-[10px] text-red-500 font-bold hover:underline"
                            >
                              Clear Fields
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          <input 
                            type="text"
                            placeholder="Role Title (e.g. Senior Backend Engineer)"
                            value={customJobTitle}
                            onChange={(e) => setCustomJobTitle(e.target.value)}
                            className="px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none"
                          />
                          <input 
                            type="text"
                            placeholder="Company (e.g. Google APAC)"
                            value={customJobCompany}
                            onChange={(e) => setCustomJobCompany(e.target.value)}
                            className="px-3 py-2 border border-slate-200 rounded-lg text-xs focus:outline-none"
                          />
                        </div>

                        <textarea
                          rows={5}
                          placeholder="Paste full raw job description text here to test fit matching logic..."
                          value={customJobDescription}
                          onChange={(e) => setCustomJobDescription(e.target.value)}
                          className="w-full p-3 bg-slate-50 border border-slate-200 text-slate-800 text-xs rounded-xl focus:outline-none focus:bg-white transition-all font-mono"
                        />
                      </div>
                    )}

                    <div className="mt-6 flex justify-end">
                      <button 
                        onClick={() => handleRunScoring(isCustomMode)}
                        disabled={isScoring}
                        className="px-6 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-400 text-white font-bold text-xs rounded-xl shadow-md hover:shadow-lg transition-all flex items-center gap-2"
                      >
                        {isScoring ? (
                          <>
                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                            <span>Analyzing Job Alignment...</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-4 h-4" />
                            <span>Run AI Workflow Match Engine</span>
                          </>
                        )}
                      </button>
                    </div>

                  </div>

                </div>

                {/* COLUMN 2: Workflow Assessment Outputs (Right 5cols) */}
                <div className="xl:col-span-5 space-y-6">
                  
                  {/* Assessment Result Block */}
                  <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm h-full flex flex-col justify-between min-h-[400px]">
                    
                    <div>
                      <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                        <Brain className="w-5 h-5 text-indigo-600" />
                        <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider">Automated Fit Score Card</h3>
                      </div>

                      {playgroundError && (
                        <div className="bg-red-50 text-red-800 p-4 rounded-xl border border-red-200 text-xs flex gap-2">
                          <AlertCircle className="w-4 h-4 flex-shrink-0 text-red-600" />
                          <div>
                            <span className="font-bold block mb-1">Execution Failure</span>
                            {playgroundError}
                          </div>
                        </div>
                      )}

                      {!playgroundError && !isScoring && !scoreResult && (
                        <div className="text-center py-12 text-slate-400 flex flex-col items-center justify-center gap-2">
                          <Briefcase className="w-12 h-12 text-slate-300" />
                          <p className="text-xs">Click "Run AI Workflow Match Engine" to view matching assessment details.</p>
                        </div>
                      )}

                      {isScoring && (
                        <div className="py-16 text-center flex flex-col items-center justify-center gap-4">
                          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin"></div>
                          <div className="text-slate-500 text-xs animate-pulse">
                            Parsing description, checking location vectors, compiling list of skills...
                          </div>
                        </div>
                      )}

                      {!isScoring && scoreResult && (
                        <div className="space-y-5">
                          {/* Radial fit score badge */}
                          <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-2xl border border-slate-200/60">
                            <div className="relative w-20 h-20 flex-shrink-0">
                              <svg className="w-full h-full" viewBox="0 0 36 36">
                                <path
                                  className="text-slate-200"
                                  strokeWidth="3.5"
                                  stroke="currentColor"
                                  fill="none"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                                <path
                                  className={`${
                                    scoreResult.fit_score >= 80 
                                      ? "text-emerald-500" 
                                      : scoreResult.fit_score >= 70 
                                      ? "text-indigo-500" 
                                      : "text-amber-500"
                                  }`}
                                  strokeDasharray={`${scoreResult.fit_score}, 100`}
                                  strokeWidth="3.5"
                                  strokeLinecap="round"
                                  stroke="currentColor"
                                  fill="none"
                                  d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                />
                              </svg>
                              <div className="absolute inset-0 flex flex-col items-center justify-center">
                                <span className="text-lg font-extrabold text-slate-800">{scoreResult.fit_score}</span>
                                <span className="text-[8px] text-slate-400 font-bold uppercase tracking-wider">Score</span>
                              </div>
                            </div>

                            <div className="min-w-0">
                              <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Assessment Status</h4>
                              <div className="flex items-center gap-2 mt-1">
                                {scoreResult.should_apply ? (
                                  <span className="px-2.5 py-1 bg-green-100 text-green-700 text-[10px] font-bold rounded-md flex items-center gap-1 border border-green-200">
                                    <CheckCircle className="w-3 h-3" />
                                    RECOMMENDED FOR APPLY
                                  </span>
                                ) : (
                                  <span className="px-2.5 py-1 bg-amber-100 text-amber-700 text-[10px] font-bold rounded-md flex items-center gap-1 border border-amber-200">
                                    <AlertCircle className="w-3 h-3" />
                                    BELOW APPLY THRESHOLD (&lt;70)
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] text-slate-400 mt-1 italic">
                                Result logs directly synchronized with Google Sheet Row 2.
                              </p>
                            </div>
                          </div>

                          {/* Resilient Execution Notice */}
                          {scoreResult.isFallback ? (
                            <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-[11px] text-amber-800 flex items-start gap-2.5">
                              <span className="text-sm">🛡️</span>
                              <div>
                                <span className="font-bold">Resilient Local Execution:</span>
                                <p className="mt-0.5 text-amber-700 leading-relaxed">
                                  Cloud AI models are currently experiencing high demand (503 Service Unavailable). The workspace automatically activated its resilient on-device semantic parsing engine to calculate an accurate Java match assessment.
                                </p>
                              </div>
                            </div>
                          ) : scoreResult.modelUsed ? (
                            <div className="bg-indigo-50/50 border border-indigo-100/80 rounded-xl p-3 text-[11px] text-indigo-800 flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <span className="text-xs">⚡</span>
                                <span className="font-bold">High-Demand Resilient Routing:</span>
                              </div>
                              <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[9px] font-mono font-extrabold rounded-md">
                                {scoreResult.modelUsed}
                              </span>
                            </div>
                          ) : null}

                          {/* Reason */}
                          <div>
                            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">OpenAI Reasoning Analysis</h5>
                            <p className="text-xs text-slate-600 leading-relaxed bg-indigo-50/20 p-3.5 rounded-xl border border-indigo-100">
                              {scoreResult.reason}
                            </p>
                          </div>

                          {/* Missing Skills Warning */}
                          <div>
                            <h5 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1.5">Identified Missing Skills Gaps</h5>
                            {scoreResult.missing_skills.length > 0 ? (
                              <div className="flex flex-wrap gap-1">
                                {scoreResult.missing_skills.map((skill, index) => (
                                  <span key={index} className="px-2 py-1 bg-rose-50 text-rose-700 text-[10px] font-semibold rounded border border-rose-100">
                                    ⚠️ {skill}
                                  </span>
                                ))}
                              </div>
                            ) : (
                              <div className="text-xs text-emerald-700 font-medium bg-emerald-50 p-2 rounded-lg flex items-center gap-1.5">
                                <CheckCircle className="w-3.5 h-3.5" />
                                <span>Perfect skills fit! Zero technology gaps detected.</span>
                              </div>
                            )}
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Email preview mock container */}
                    {scoreResult && !isScoring && (
                      <div className="border border-slate-200 rounded-xl overflow-hidden mt-6 bg-slate-50">
                        <div className="bg-slate-200 px-3 py-1.5 text-[9px] font-bold text-slate-600 flex justify-between items-center">
                          <span>GMAIL ALIGNMENT DIGEST SENT</span>
                          <span className="text-[8px] font-mono">routhusaikiran123@gmail.com</span>
                        </div>
                        <div className="p-3 text-[10px] text-slate-600">
                          <div className="font-bold text-slate-800">Subject: Today's Top Java Developer Matches</div>
                          <div className="text-slate-500 mt-1">Hello Rowthu Saikiran, we found an excellent Java Spring Boot match at <strong>{customJobCompany || sampleJobs[selectedSampleJob].company}</strong> with a Fit Score of <strong>{scoreResult.fit_score}%</strong>.</div>
                        </div>
                      </div>
                    )}

                  </div>

                </div>

              </div>

            </div>
          )}

          {/* TAB 3: COMPLETE EXPORT WORKFLOW JSON */}
          {activeTab === "json" && (
            <div className="flex-1 p-8 space-y-6" id="tab_json">
              
              <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm max-w-4xl mx-auto">
                <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
                  <div className="flex items-center gap-2">
                    <Code className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider">Download Importable n8n Workflow JSON</h3>
                      <p className="text-xs text-slate-400">Copy this valid payload, save as .json, and import directly in n8n UI via "Import from File".</p>
                    </div>
                  </div>

                  <button 
                    onClick={handleCopyWorkflow}
                    className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold rounded-lg shadow transition-all flex items-center gap-2"
                  >
                    {copiedWorkflow ? (
                      <>
                        <Check className="w-4 h-4" />
                        <span>Workflow Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4" />
                        <span>Copy Complete JSON</span>
                      </>
                    )}
                  </button>
                </div>

                <div className="bg-slate-950 rounded-xl p-4 font-mono text-[11px] text-indigo-300 relative">
                  <div className="absolute top-2 right-2 text-[9px] bg-indigo-900 text-indigo-100 px-2 py-0.5 rounded uppercase font-bold">
                    n8n compliant v1
                  </div>
                  <pre className="max-h-[500px] overflow-y-auto whitespace-pre-wrap text-slate-300 scrollbar-thin">
                    {JSON.stringify(n8nWorkflowJson, null, 2)}
                  </pre>
                </div>

                {/* Import Instructions Checklist */}
                <div className="mt-6 bg-indigo-50 border border-indigo-100 rounded-xl p-5">
                  <h4 className="text-xs font-extrabold text-indigo-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <CheckCircle className="w-4 h-4" />
                    How to Import in your n8n Environment
                  </h4>
                  <ol className="text-xs text-slate-600 space-y-2 list-decimal list-inside leading-relaxed">
                    <li>Copy the JSON above by clicking the **"Copy Complete JSON"** button.</li>
                    <li>Open your local or cloud-hosted **n8n Instance**.</li>
                    <li>Create a new blank workflow.</li>
                    <li>Press <kbd className="px-1.5 py-0.5 bg-white border rounded text-[10px] font-bold">Ctrl + V</kbd> (or <kbd className="px-1.5 py-0.5 bg-white border rounded text-[10px] font-bold">Cmd + V</kbd> on macOS) directly in the canvas background, or click the top-right menu and choose **"Import from File"** to upload the copied text.</li>
                    <li>Re-bind your **Google Sheets Credentials** and **OpenAI API Key** following the setups in the instructions tab.</li>
                  </ol>
                </div>
              </div>

            </div>
          )}

          {/* TAB 4: SETUP & GOOGLE SHEETS SCHEMAS CONFIGURATION */}
          {activeTab === "setup" && (
            <div className="flex-1 p-8 space-y-6" id="tab_setup">
              <div className="max-w-4xl mx-auto space-y-6">
                
                {/* Intro */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                    <Settings className="w-5 h-5 text-indigo-600" />
                    <div>
                      <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider">n8n Credentials & Environment Variables Setup</h3>
                      <p className="text-xs text-slate-400">Step-by-step documentation for integrating external channels safely in your n8n deployment.</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                      <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Database className="w-4 h-4 text-emerald-600" />
                        Google Sheets ID Configuration
                      </h4>
                      <p className="text-xs text-slate-600 leading-normal mb-3">
                        Find the Spreadsheet ID from your Google Sheets URL (the long string between `/d/` and `/edit`). Put this ID in your **n8n Google Sheets Nodes**.
                      </p>
                      <div className="bg-slate-200/60 px-3 py-1.5 rounded text-[10px] text-slate-700 font-mono select-all">
                        https://docs.google.com/spreadsheets/d/<span className="bg-indigo-200 px-1 font-bold">YOUR_SHEET_ID_HERE</span>/edit
                      </div>
                    </div>

                    <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/60">
                      <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                        <Brain className="w-4 h-4 text-purple-600" />
                        OpenAI Credentials
                      </h4>
                      <p className="text-xs text-slate-600 leading-normal mb-3">
                        Register your OpenAI API Key inside n8n credential manager under "OpenAI API Credentials".
                      </p>
                      <div className="bg-slate-200/60 px-3 py-1.5 rounded text-[10px] text-slate-700 font-mono select-all">
                        n8n Credential Name: <span className="font-bold">openAiApi</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Spreadsheet Tables Detail Schemas */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                    <Database className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider">Spreadsheet Schema Blueprint</h3>
                  </div>

                  <p className="text-xs text-slate-600 mb-4 leading-relaxed">
                    Create exactly one Google Sheets document with two sheets (tabs) configured as follows. Ensure column titles match exactly.
                  </p>

                  <div className="space-y-6">
                    {/* Sheet 1 */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 flex justify-between items-center">
                        <span>Sheet 1: Candidate Profile</span>
                        <span className="text-[10px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded">Input Parameters</span>
                      </div>
                      <table className="w-full text-left text-xs">
                        <thead>
                          <tr className="bg-slate-50 border-b border-slate-200">
                            <th className="p-3 font-bold text-slate-600">Column A</th>
                            <th className="p-3 font-bold text-slate-600">Column B</th>
                            <th className="p-3 font-bold text-slate-600">Column C</th>
                            <th className="p-3 font-bold text-slate-600">Column D</th>
                            <th className="p-3 font-bold text-slate-600">Column E</th>
                            <th className="p-3 font-bold text-slate-600">Column F</th>
                          </tr>
                        </thead>
                        <tbody className="text-slate-600">
                          <tr className="border-b border-slate-100">
                            <td className="p-3 font-mono font-bold text-indigo-600">Name</td>
                            <td className="p-3 font-mono font-bold text-indigo-600">Experience</td>
                            <td className="p-3 font-mono font-bold text-indigo-600">Skills</td>
                            <td className="p-3 font-mono font-bold text-indigo-600">Preferred Location</td>
                            <td className="p-3 font-mono font-bold text-indigo-600">Preferred Industry</td>
                            <td className="p-3 font-mono font-bold text-indigo-600">Expected Salary</td>
                          </tr>
                          <tr>
                            <td className="p-3 text-[11px] text-slate-500">Rowthu Saikiran</td>
                            <td className="p-3 text-[11px] text-slate-500">3 years Java Backend</td>
                            <td className="p-3 text-[11px] text-slate-500">Java, Spring Boot, Spring Security, Microservices...</td>
                            <td className="p-3 text-[11px] text-slate-500">Malaysia, Singapore, Remote</td>
                            <td className="p-3 text-[11px] text-slate-500">Fintech, Enterprise Tech</td>
                            <td className="p-3 text-[11px] text-slate-500">RM 7,000+</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Sheet 2 */}
                    <div className="border border-slate-200 rounded-xl overflow-hidden">
                      <div className="bg-slate-100 px-4 py-2 text-xs font-bold text-slate-700 flex justify-between items-center">
                        <span>Sheet 2: Matched Jobs</span>
                        <span className="text-[10px] bg-green-50 text-green-700 px-2 py-0.5 rounded font-bold">Output Logs</span>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs min-w-[800px]">
                          <thead>
                            <tr className="bg-slate-50 border-b border-slate-200">
                              <th className="p-3 font-bold text-slate-600">Column A</th>
                              <th className="p-3 font-bold text-slate-600">Column B</th>
                              <th className="p-3 font-bold text-slate-600">Column C</th>
                              <th className="p-3 font-bold text-slate-600">Column D</th>
                              <th className="p-3 font-bold text-slate-600">Column E</th>
                              <th className="p-3 font-bold text-slate-600">Column F</th>
                              <th className="p-3 font-bold text-slate-600">Column G</th>
                              <th className="p-3 font-bold text-slate-600">Column H</th>
                              <th className="p-3 font-bold text-slate-600">Column I</th>
                            </tr>
                          </thead>
                          <tbody className="text-slate-600">
                            <tr className="border-b border-slate-100">
                              <td className="p-3 font-mono font-bold text-green-700">Date</td>
                              <td className="p-3 font-mono font-bold text-green-700">Company</td>
                              <td className="p-3 font-mono font-bold text-green-700">Job Title</td>
                              <td className="p-3 font-mono font-bold text-green-700">Location</td>
                              <td className="p-3 font-mono font-bold text-green-700">Salary</td>
                              <td className="p-3 font-mono font-bold text-green-700">Fit Score</td>
                              <td className="p-3 font-mono font-bold text-green-700">Reason</td>
                              <td className="p-3 font-mono font-bold text-green-700">Missing Skills</td>
                              <td className="p-3 font-mono font-bold text-green-700">Application Link</td>
                            </tr>
                            <tr>
                              <td className="p-3 text-[11px] text-slate-500">2026/06/29</td>
                              <td className="p-3 text-[11px] text-slate-500">Fintech Solutions</td>
                              <td className="p-3 text-[11px] text-slate-500">Java Developer</td>
                              <td className="p-3 text-[11px] text-slate-500">Singapore</td>
                              <td className="p-3 text-[11px] text-slate-500">RM 15,000</td>
                              <td className="p-3 text-[11px] text-slate-500 font-bold">95</td>
                              <td className="p-3 text-[11px] text-slate-500">Matches 3 years Spring Boot and Kafka perfectly...</td>
                              <td className="p-3 text-[11px] text-slate-500">Kubernetes</td>
                              <td className="p-3 text-[11px] text-slate-500 font-medium text-indigo-600 hover:underline">Apply Link</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Error & Rate limiting best practices */}
                <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <div className="flex items-center gap-2 mb-4 pb-3 border-b border-slate-100">
                    <AlertCircle className="w-5 h-5 text-indigo-600" />
                    <h3 className="font-bold text-sm text-slate-800 uppercase tracking-wider">Error Mitigation & Rate Limiting</h3>
                  </div>

                  <div className="space-y-4 text-xs text-slate-600 leading-relaxed">
                    <p>
                      <strong>1. OpenAI Request Throttle:</strong> Free public API limits can restrict request frequencies. n8n allows adding a **"Wait" node** after the Deduplicate block if processing multiple jobs in a single batch. Setting a 2-second delay prevents triggering OpenAI API limit errors.
                    </p>
                    <p>
                      <strong>2. Gmail Auth Expiry:</strong> Gmail Credentials in n8n can expire if you use personal OAuth. Ensure you utilize **Google Service Accounts** or standard **App Passwords** within the SMTP option to keep notifications fully bulletproof.
                    </p>
                  </div>
                </div>

              </div>
            </div>
          )}

        </div>
      </main>
    </div>
  );
}
